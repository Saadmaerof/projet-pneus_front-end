import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAdminUi } from '../AdminDashboard';

export default function RendezVous() {
  const { showToast } = useAdminUi();
  
  // États pour le carnet principal et ses filtres globaux
  const [rdvs, setRdvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [filterTechGlobal, setFilterTechGlobal] = useState('');

  // États pour la fiche détails d'un rendez-vous
  const [selected, setSelected] = useState(null);

  // États pour la modale d'assignation des techniciens
  const [techs, setTechs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [activeLineId, setActiveLineId] = useState(null);
  
  // Filtre de recherche interne à la modale (Nom ou N° Tech)
  const [searchTechModal, setSearchTechModal] = useState('');

  // Charger la liste globale au montage et lors du changement des filtres du carnet
  useEffect(() => {
    loadRdvs();
  }, [filterDate, filterStatut, filterTechGlobal]);

  const loadRdvs = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterDate) params.date = filterDate;
      if (filterStatut) params.statut = filterStatut;
      if (filterTechGlobal) params.technicien_nom = filterTechGlobal;

      const res = await api.get('/rendezvous', { params });
      setRdvs(res.data.data || []);
    } catch (err) {
      showToast('Erreur lors de la récupération des rendez-vous.');
    } finally {
      setLoading(false);
    }
  };

  // Vider tous les filtres globaux en un seul clic
  const handleResetFilters = () => {
    setFilterDate('');
    setFilterStatut('');
    setFilterTechGlobal('');
  };

  const handleOpenRdv = async (id) => {
    try {
      const res = await api.get(`/rendezvous/${id}`);
      setSelected(res.data.data || res.data);
    } catch (err) {
      showToast('Erreur lors du chargement des détails du dossier.');
    }
  };

  const handleFetchTechs = async (serviceId, lineId) => {
    try {
      setActiveLineId(lineId);
      setSearchTechModal(''); // Réinitialise la recherche à l'ouverture
      const res = await api.get(`/techniciens/${serviceId}`);
      setTechs(res.data.data || []);
      setShowModal(true);
    } catch (err) {
      showToast('Erreur lors de la récupération des techniciens qualifiés.');
    }
  };

  const handleAffectTech = async (techId) => {
    try {
      await api.post(`/ligne-rendezvous/${activeLineId}/affecter-technicien`, {
        technicien_id: techId,
        statut: 'validé'
      });
      showToast('Technicien assigné et prestation validée.');
      setShowModal(false);
      refreshCurrentDossier();
    } catch (err) {
      showToast("Erreur lors de l'assignation du technicien.");
    }
  };

  const handleCancelLine = async (lineId) => {
    if (window.confirm("Êtes-vous sûr de vouloir annuler cette prestation ?")) {
      try {
        await api.post(`/ligne-rendezvous/${lineId}/affecter-technicien`, {
          technicien_id: null,
          statut: 'annulé'
        });
        showToast('Prestation annulée avec succès.');
        refreshCurrentDossier();
      } catch (err) {
        const errMsg = err.response?.data?.message || "Erreur lors de l'annulation.";
        showToast(errMsg);
      }
    }
  };

  const refreshCurrentDossier = () => {
    if (selected) {
      handleOpenRdv(selected.id);
    }
  };

  const getStatutBadgeClass = (statut) => {
    if (!statut) return 'admin-b-en_attente';
    const s = statut.toLowerCase();
    if (s.includes('terminé') || s.includes('termine')) return 'admin-b-termine';
    if (s.includes('en cours')) return 'admin-b-en_cours';
    if (s.includes('validé') || s.includes('valide')) return 'admin-b-valide';
    if (s.includes('annulé') || s.includes('annule')) return 'admin-b-annule';
    return 'admin-b-en_attente';
  };

  // Filtrage intelligent des techniciens dans la modale (par Nom ou par N° Tech)
  const filteredTechsInModal = techs.filter((t) => {
    const searchString = searchTechModal.toLowerCase().trim();
    if (!searchString) return true;
    
    const matchesName = t.nom_complet?.toLowerCase().includes(searchString);
    const matchesNum = t.num_technicien?.toLowerCase().includes(searchString);
    
    return matchesName || matchesNum;
  });
  console.log(selected);

  return (
    <div className="panel-card">
      {selected ? (
        /* ====================================================================
            VUE DÉTAILLÉE : FICHE COMPLÈTE DU DOSSIER
           ==================================================================== */
        <div className="category-details-view">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <button className="admin-btn-secondary" onClick={() => { setSelected(null); loadRdvs(); }}>
              ← Retour au carnet
            </button>
            <span className={`admin-badge ${getStatutBadgeClass(selected.statut_rdv)}`} style={{ fontSize: '13px', padding: '6px 14px' }}>
              {selected.statut_rdv}
            </span>
          </div>

          <div style={{ marginBottom: '22px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
              Dossier {selected.num_rdv}
            </h2>
          </div>

          <div className="pneus-details-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="pneus-specs-subgrid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div className="details-description-box">
                <span className="label">Bénéficiaire / Client</span>
                <p className="text" style={{ fontSize: '14px', fontWeight: '600' }}>{selected.client || '—'}</p>
              </div>
              <div className="details-description-box">
                <span className="label">Planification RDV</span>
                <p className="text" style={{ fontSize: '14px', fontWeight: '600' }}>{selected.date_heure || '—'}</p>
              </div>
              <div className="details-description-box">
                <span className="label">Catégorie Véhicule</span>
                <p className="text" style={{ fontSize: '14px', fontWeight: '600' }}><span className="pneus-cat-badge">{selected.categorie_vehicule || '—'}</span></p>
              </div>
              <div className="details-description-box">
                <span className="label">Commande Associée</span>
                <p className="text" style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-purple-dark)' }}>{selected.num_cmd || '—'}</p>
              </div>
              <div className="details-description-box" style={{ gridColumn: 'span 2' }}>
                <span className="label">Coût Global Estimé</span>
                <p className="text" style={{ fontSize: '15px', fontWeight: '700', color: '#437d16' }}>{selected.tarif_total}</p>
              </div>
              <div className="details-description-box" style={{ gridColumn: '1 / -1' }}>
                <span className="label">Observations & Symptômes signalés</span>
                <p className="text" style={{ color: 'var(--color-text-secondary)' }}>{selected.description || "Aucune observation particulière mentionnée."}</p>
              </div>
            </div>
          </div>

          <h4 style={{ marginTop: '28px', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Prestations techniques requises & Assignations :
          </h4>
          
          <table className="admin-tbl">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>N°</th>
                <th>Prestation</th>
                <th>Durée</th>
                <th>Tarif</th>
                <th>Opérateur assigné</th>
                <th>Statut ligne</th>
                <th style={{ textAlign: 'right', paddingRight: '20px', width: '220px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {selected.lignes_rendezvous?.map((l) => {
                const currentStatut = l.statut?.toLowerCase() || '';
                const isEnAttente = currentStatut.includes('en attente');
                const canCancel = ['en attente', 'validé', 'valide', 'en cours'].some(s => currentStatut.includes(s));

                return (
                  <tr key={l.id}>
                    <td><strong>#{l.numero}</strong></td>
                    <td style={{ fontWeight: '500' }}>{l.service}</td>
                    <td><span style={{ color: 'var(--color-text-secondary)' }}>{l.duree}</span></td>
                    <td style={{ fontWeight: '600' }}>{l.tarif}</td>
                    <td>
                      {l.technicien && l.technicien !== 'pas encore affecté' ? (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <strong style={{ color: 'var(--color-text-primary)' }}>{l.technicien}</strong>
                          {l.num_technicien && (
                            <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontFamily: 'monospace', fontWeight: '600' }}>
                              {l.num_technicien}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: '#d97706', fontSize: '13px', fontWeight: '500' }}>⚠️ Non assigné</span>
                      )}
                    </td>
                    <td>
                      <span className={`admin-badge ${getStatutBadgeClass(l.statut)}`}>
                        {l.statut}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', paddingRight: '20px' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        
                        {isEnAttente && (
                          <button 
                            className="pneus-action-btn-large" 
                            style={{ height: '30px', fontSize: '12px', padding: '0 10px' }}
                            onClick={() => handleFetchTechs(l.service_id, l.id)} 
                          >
                            Assigner
                          </button>
                        )}

                        {canCancel && (
                          <button 
                            className="pneus-action-btn-large delete" 
                            style={{ height: '30px', fontSize: '12px', padding: '0 10px' }}
                            onClick={() => handleCancelLine(l.id)} 
                          >
                            Annuler
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* ====================================================================
            VUE CARNET COMPLÈTE : LISTE GLOBALE DES DOSSIERS
           ==================================================================== */
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
            <div className="panel-header" style={{ margin: 0 }}>
              <h3>📅 Carnet des Rendez-vous</h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <input 
                type="date" 
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="pneus-filter-select"
                style={{ padding: '6px 10px', width: '140px' }}
              />

              <select 
                value={filterStatut}
                onChange={(e) => setFilterStatut(e.target.value)}
                className="pneus-filter-select"
              >
                <option value="">Tous les statuts</option>
                <option value="en attente">En attente</option>
                <option value="validé">Validé</option>
                <option value="en cours">En cours</option>
                <option value="terminé">Terminé</option>
                <option value="annulé">Annulé</option>
              </select>

              <input 
                type="text"
                placeholder="Nom du technicien..."
                value={filterTechGlobal}
                onChange={(e) => setFilterTechGlobal(e.target.value)}
                className="pneus-filter-select"
                style={{ width: '180px' }}
              />

              {/* BOUTON DE RÉINITIALISATION IDENTIQUE À CELUI DE COMMANDES.JSX */}
              <button 
                className="admin-btn-secondary" 
                style={{ padding: '6px 12px', fontSize: '13px', height: '36px' }}
                onClick={handleResetFilters}
              >
                🔄 Réinitialiser
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
              <div style={{ width: '24px', height: '24px', border: '2px solid #ccc', borderTopColor: 'var(--color-purple-dark)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
            </div>
          ) : (
            <table className="admin-tbl">
              <thead>
                <tr>
                  <th>N° Dossier</th>
                  <th>Nom Complet Client</th>
                  <th>Date & Heure Planifiée</th>
                  <th>Catégorie Véhicule</th>
                  <th>Commande Liée</th>
                  <th>Coût Total</th>
                  <th>État Dossier</th>
                </tr>
              </thead>
              <tbody>
                {rdvs.map((r) => (
                  <tr key={r.id} className="admin-clickable-row" onClick={() => handleOpenRdv(r.id)}>
                    <td><strong  style={{ color: 'var(--color-purple-dark)' }}>{r.num_rdv}</strong></td>
                    <td style={{ fontWeight: '500' }}>{r.client || 'Client inconnu'}</td>
                    <td>{r.date_heure}</td>
                    <td><span className="pneus-cat-badge">{r.categorie || '—'}</span></td>
                    <td style={{ color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>{r.num_cmd}</td>
                    <td style={{ fontWeight: '600', color: 'var(--color-purple-dark)' }}>{r.tarif_total}</td>
                    <td>
                      <span className={`admin-badge ${getStatutBadgeClass(r.statut)}`}>
                        {r.statut}
                      </span>
                    </td>
                  </tr>
                ))}
                {rdvs.length === 0 && (
                  <tr>
                    <td colSpan="7" className="empty-list" style={{ textAlign: 'center', padding: '24px' }}>
                      Aucun dossier trouvé dans le carnet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </>
      )}

      {/* ====================================================================
          MODALE D'ASSIGNATION AVEC FILTRE INTÉGRÉ (NOM OU N° TECH)
         ==================================================================== */
      <div className={`admin-modal-overlay ${showModal ? 'show' : ''}`}>
        <div className="admin-modal-content" style={{ maxWidth: '440px', padding: 0, overflow: 'hidden', borderRadius: '12px' }}>
          
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border-tertiary)', background: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', margin: 0, color: 'var(--color-text-primary)' }}>
                Sélection de l'opérateur technique
              </h3>
              <button type="button" className="pneus-close-modal-btn" style={{ width: '28px', height: '28px' }} onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <input 
              type="text"
              placeholder="🔍 Chercher par Nom ou N° Tech (ex: TECH-001)..."
              value={searchTechModal}
              onChange={(e) => setSearchTechModal(e.target.value)}
              className="pneus-filter-select"
              style={{ width: '100%', boxSizing: 'border-box', height: '36px', padding: '6px 12px', fontSize: '13px' }}
            />
          </div>

          <div style={{ padding: '20px', maxHeight: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', background: '#fcfcfc' }}>
            {filteredTechsInModal.map((t) => (
              <div key={t.technicien_id} style={{ display: 'flex', justifyContent: 'space-between', background: '#ffffff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #eee', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>{t.nom_complet}</span>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontFamily: 'monospace', fontWeight: '600' }}>
                    {t.num_technicien}
                  </span>
                </div>
                <button className="admin-btn-add" style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '6px' }} onClick={() => handleAffectTech(t.technicien_id)}>
                  Choisir
                </button>
              </div>
            ))}
            
            {filteredTechsInModal.length === 0 && (
              <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--color-text-secondary)', margin: '12px 0', fontStyle: 'italic' }}>
                Aucun technicien ne correspond à cette recherche.
              </p>
            )}
          </div>

          <div style={{ padding: '12px 20px', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'flex-end', background: '#fafafa' }}>
            <button className="admin-btn-secondary" style={{ padding: '6px 16px', fontSize: '12px' }} onClick={() => setShowModal(false)}>
              Fermer
            </button>
          </div>
        </div>
      </div>}
      
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}