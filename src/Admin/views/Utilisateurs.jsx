import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAdminUi } from '../AdminDashboard';

export default function Utilisateurs() {
  const { showToast } = useAdminUi();
  
  // Onglet actif : 'clients' ou 'techniciens'
  const [activeTab, setActiveTab] = useState('clients');
  
  const [clients, setClients] = useState([]);
  const [techniciens, setTechniciens] = useState([]);
  
  // 📋 Liste fixe des services pour les Checkboxes
  const listeServicesDisponibles = [
    { id: 1, nom: "Montage" },
    { id: 2, nom: "Équilibrage" },
    { id: 3, nom: "Réparation" }
  ];

  // États pour la gestion du Modal d'ajout
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    password_confirmation: '',
    servicesSelectionnes: [] // Contiendra un tableau d'IDs [1, 2...] issus des checkboxes
  });

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    const [cRes, tRes] = await Promise.all([
      api.get('/client/index').catch(() => ({ data: { data: [] } })),
      api.get('/techniciens').catch(() => ({ data: { data: [] } }))
    ]);
    setClients(cRes.data.data || []);
    setTechniciens(tRes.data.data || []);
  };

  const handleAction = async (endpoint, data, successMsg) => {
    try { 
      await api.put(endpoint, data); 
      showToast(successMsg); 
      loadUsers(); 
    } catch { 
      showToast('Erreur lors de la mise à jour'); 
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Gère le cochage / décochage des services
  const handleCheckboxChange = (serviceId) => {
    setFormData(prev => {
      const { servicesSelectionnes } = prev;
      if (servicesSelectionnes.includes(serviceId)) {
        // Si déjà coché, on l'enlève
        return { ...prev, servicesSelectionnes: servicesSelectionnes.filter(id => id !== serviceId) };
      } else {
        // Sinon, on l'ajoute
        return { ...prev, servicesSelectionnes: [...servicesSelectionnes, serviceId] };
      }
    });
  };

  // Soumission du formulaire au contrôleur Laravel
  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.password_confirmation) {
      showToast("Les mots de passe ne correspondent pas");
      return;
    }

    // Reconstruction du tableau d'objets pour coller à la validation 'lignes.*.service_id'
    const lignesPayload = formData.servicesSelectionnes.map(id => ({
      service_id: parseInt(id, 10)
    }));

    if (lignesPayload.length === 0) {
      showToast("Veuillez cocher au moins un service pour ce technicien");
      return;
    }

    const payload = {
      nom: formData.nom,
      prenom: formData.prenom,
      email: formData.email,
      password: formData.password,
      password_confirmation: formData.password_confirmation,
      lignes: lignesPayload
    };

    try {
      await api.post('/admin/ajouterTechnicien', payload);
      showToast("Compte Technicien créé avec succès");
      setIsModalOpen(false);
      
      // Réinitialisation du formulaire
      setFormData({
        nom: '',
        prenom: '',
        email: '',
        password: '',
        password_confirmation: '',
        servicesSelectionnes: []
      });
      loadUsers();
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Erreur lors de la création du compte";
      showToast(errorMsg);
    }
  };

  return (
    <div className="users-page-wrapper">
      
      {/* 🧭 NAVIGATION PAR ONGLETS */}
      <div className="tabs-navigation">
        <button 
          className={`tab-btn ${activeTab === 'clients' ? 'active' : ''}`}
          onClick={() => setActiveTab('clients')}
        >
          👥 Fichier Clients ({clients.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'techniciens' ? 'active' : ''}`}
          onClick={() => setActiveTab('techniciens')}
        >
          🛠️ Techniciens du garage ({techniciens.length})
        </button>
      </div>

      <div className="users-container">
        
        {/* 👥 CONTENU : TABLEAU CLIENTS */}
        {activeTab === 'clients' && (
          <div className="admin-card animation-fade-in">
            <div className="card-header-actions">
              <div className="admin-ct">👥 Liste des comptes clients</div>
            </div>
            <div className="table-responsive-wrapper">
              <table className="admin-tbl">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Statut</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map(c => {
                    const isActif = c.statut === 'actif';
                    return (
                      <tr key={c.client_id}>
                        <td>
                          <strong>{c.nom_complet}</strong><br/>
                          <small style={{ color: '#64748b' }}>{c.email}</small>
                        </td>
                        <td>
                          <span className={`admin-badge ${isActif ? 'admin-b-valide' : 'admin-b-annule'}`}>
                            {c.statut}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="admin-btn-secondary" 
                            onClick={() => handleAction(
                              `/client/${c.client_id}/changer-statut`, 
                              { statut: isActif ? 'bloqué' : 'actif' }, 
                              'Statut client modifié'
                            )}
                          >
                            {isActif ? 'Bloquer' : 'Débloquer'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {clients.length === 0 && (
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
                        Aucun client trouvé.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 🛠️ CONTENU : TABLEAU TECHNICIENS */}
        {activeTab === 'techniciens' && (
          <div className="admin-card animation-fade-in">
            <div className="card-header-actions">
              <div className="admin-ct">🛠️ Équipe technique en atelier</div>
              <button className="btn-add-technicien" onClick={() => setIsModalOpen(true)}>
                ➕ Ajouter un technicien
              </button>
            </div>
            <div className="table-responsive-wrapper">
              <table className="admin-tbl">
                <thead>
                  <tr>
                    <th>Technicien</th>
                    <th>Statut</th>
                    <th>Disponibilité</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {techniciens.map(t => {
                    const isDisponible = t.disponibilite === 'Disponible';
                    const isCompteActif = t.statut_compte === 'actif';

                    return (
                      <tr key={t.id}>
                        <td>
                          <strong>{t.nom_complet}</strong> <small style={{ color: '#64748b' }}>({t.num_technicien})</small><br/>
                          <small style={{ color: '#64748b' }}>{t.email}</small>
                        </td>
                        <td>
                          <span className={`admin-badge ${isCompteActif ? 'admin-b-valide' : 'admin-b-annule'}`}>
                            {t.statut_compte || 'actif'}
                          </span>
                        </td>
                        <td>
                          <span className={`admin-badge ${isDisponible ? 'admin-b-termine' : 'admin-b-annule'}`}>
                            {isDisponible ? 'Disponible' : 'Indisponible'}
                          </span>
                        </td>
                        <td>
                          <div className="actions-cell-group">
                            <button 
                              className="admin-btn-e" 
                              onClick={() => handleAction(
                                `/techniciens/${t.id}/changer-disponibilite`, 
                                { disponibilite: isDisponible ? 0 : 1 }, 
                                'Disponibilité modifiée'
                              )}
                            >
                              {isDisponible ? 'Indispo' : 'Dispo'}
                            </button>
                            
                            <button 
                              className="admin-btn-d" 
                              onClick={() => handleAction(
                                `/techniciens/${t.id}/changer-statut`, 
                                { statut: isCompteActif ? 'bloque' : 'actif' }, 
                                'Statut d’équipe mis à jour'
                              )}
                            >
                              {isCompteActif ? 'Bloquer' : 'Débloquer'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {techniciens.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
                        Aucun technicien trouvé.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* 📥 MODAL : AJOUTER UN NOUVEAU TECHNICIEN */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3>Créer un Compte Technicien</h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleFormSubmit}>
              <div className="modal-body">
                <div className="form-row-grid">
                  <div className="form-group">
                    <label>Nom</label>
                    <input type="text" name="nom" value={formData.nom} onChange={handleInputChange} required placeholder="ex: Tahiri" />
                  </div>
                  <div className="form-group">
                    <label>Prénom</label>
                    <input type="text" name="prenom" value={formData.prenom} onChange={handleInputChange} required placeholder="ex: Ali" />
                  </div>
                </div>

                <div className="form-group">
                  <label>Adresse Email</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} required placeholder="a.tahiri@mail.ma" />
                </div>

                <div className="form-row-grid">
                  <div className="form-group">
                    <label>Mot de passe</label>
                    <input type="password" name="password" value={formData.password} onChange={handleInputChange} required minLength={6} placeholder="******" />
                  </div>
                  <div className="form-group">
                    <label>Confirmation</label>
                    <input type="password" name="password_confirmation" value={formData.password_confirmation} onChange={handleInputChange} required minLength={6} placeholder="******" />
                  </div>
                </div>

                {/* ☑️ SECTION COMPLÈTE DES CHECKBOXES SOUHAITÉE */}
                <div className="services-checkbox-section">
                  <label className="section-title">Compétences / Services assignés</label>
                  <div className="checkboxes-grid">
                    {listeServicesDisponibles.map(srv => {
                      const isChecked = formData.servicesSelectionnes.includes(srv.id);
                      return (
                        <label key={srv.id} className={`checkbox-card-wrapper ${isChecked ? 'checked' : ''}`}>
                          <input 
                            type="checkbox" 
                            checked={isChecked} 
                            onChange={() => handleCheckboxChange(srv.id)}
                          />
                          <span className="checkbox-custom-design"></span>
                          <span className="checkbox-label-text">{srv.nom}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={() => setIsModalOpen(false)}>Annuler</button>
                <button type="submit" className="btn-add-technicien">Enregistrer le technicien</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}