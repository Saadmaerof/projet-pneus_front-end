import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAdminUi } from '../AdminDashboard';

const initialFormState = {
  id: null,
  marque: '',
  modele: '',
  larg: '',
  haut: '',
  diam: '',
  saison: 'ete',
  indice_charge: '',
  indice_vitesse: '',
  prix: '',
  qte: '',
  image: null, 
  imagePreview: '', 
  categorie_id: '',
  description: ''
};

const CATEGORIES = [
  { id: "1", name: "Tourisme" },
  { id: "2", name: "SUV / 4x4" },
  { id: "3", name: "Utilitaire léger" },
  { id: "4", name: "Poids lourds" },
  { id: "5", name: "Moto / Scooter" },
  { id: "6", name: "Agricole" }
];

export default function Pneus() {
  const { showToast, triggerConfirm } = useAdminUi();
  const [pneus, setPneus] = useState([]);
  const [selected, setSelected] = useState(null);
  
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingRow, setLoadingRow] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialFormState);

  useEffect(() => { 
    loadPneus(); 
  }, [selectedCategoryFilter]);

  const loadPneus = async () => {
    try {
      setLoading(true);
      const params = selectedCategoryFilter ? { vehicule_id: selectedCategoryFilter } : {};
      const res = await api.get('/admin/pneus', { params }); 
      setPneus(res.data.data || []); 
    } catch { 
      showToast("Erreur lors de la récupération des données."); 
    } finally {
      setLoading(false);
    }
  };

  const handleRowClick = async (id) => {
    try {
      setLoadingRow(id);
      const res = await api.get(`/pneus/${id}`);
      setSelected(res.data.data || res.data);
    } catch {
      showToast("Erreur lors du chargement des détails.");
    } finally {
      setLoadingRow(null);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(prev => ({ 
          ...prev, 
          image: file, 
          imagePreview: reader.result 
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // --- NOUVELLE FONCTION DE VÉRIFICATION ---
  const isFormUnchanged = () => {
    // Si c'est un ajout (pas de form.id), on compare au formulaire initial vide
    if (!form.id) {
      return (
        form.marque === '' &&
        form.modele === '' &&
        form.larg === '' &&
        form.haut === '' &&
        form.diam === '' &&
        form.saison === 'ete' &&
        form.indice_charge === '' &&
        form.indice_vitesse === '' &&
        form.prix === '' &&
        form.qte === '' &&
        form.image === null &&
        form.categorie_id === '' &&
        form.description === ''
      );
    }

    // Si c'est une modification, on compare avec l'objet "selected" actuellement chargé
    if (selected) {
      // Recréer la logique de correspondance de la saison pour comparer des pommes avec des pommes
      const saisonBrute = (selected.saison || '').toLowerCase().trim();
      let saisonSelectedForm = 'ete';
      if (saisonBrute.includes('hiver')) saisonSelectedForm = 'hiver';
      if (saisonBrute.includes('4') || saisonBrute.includes('all')) saisonSelectedForm = '4saisons';

      const qteSelected = selected.quantite !== undefined ? selected.quantite : (selected.quantite_stock || '');

      return (
        form.marque === (selected.marque || '') &&
        form.modele === (selected.modele || '') &&
        String(form.larg) === String(selected.largeur || '') &&
        String(form.haut) === String(selected.hauteur || '') &&
        String(form.diam) === String(selected.diametre_pouces || '') &&
        form.saison === saisonSelectedForm &&
        String(form.indice_charge) === String(selected.indice_charge || '') &&
        form.indice_vitesse === (selected.indice_vitesse || '') &&
        String(form.prix) === String(selected.prix || '') &&
        String(form.qte) === String(qteSelected) &&
        form.categorie_id === (selected.categorie_id ? String(selected.categorie_id) : '') &&
        form.description === (selected.description || '') &&
        form.image === null // Si une nouvelle image (File) est présente, le formulaire a changé
      );
    }

    return false;
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const saisonMapping = {
      'ete': 'Été',
      'hiver': 'Hiver',
      '4saisons': '4 Saisons'
    };

    const formData = new FormData();
    formData.append('marque', form.marque);
    formData.append('modele', form.modele);
    formData.append('largeur', parseInt(form.larg, 10) || 0);
    formData.append('hauteur', parseInt(form.haut, 10) || 0);
    formData.append('diametre_pouces', parseInt(form.diam, 10) || 0);
    formData.append('saison', saisonMapping[form.saison] || 'Été');
    formData.append('indice_charge', parseInt(form.indice_charge, 10) || 0);
    formData.append('indice_vitesse', form.indice_vitesse);
    formData.append('prix', parseFloat(form.prix) || 0);
    formData.append('description', form.description || '');
    formData.append('quantite', form.qte ? parseInt(form.qte, 10) : 0);
    
    if (form.categorie_id) {
      formData.append('vehicule_id', parseInt(form.categorie_id, 10));
    }

    if (form.image && form.image instanceof File) {
      formData.append('image', form.image);
    }

    try {
      if (form.id) {
        formData.append('_method', 'post'); 
        await api.post(`/pneus/${form.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showToast('Pneu modifié avec succès');
      } else {
        await api.post('/store/pneus', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showToast('Pneu ajouté au catalogue');
      }
      setShowModal(false);
      setSelected(null);
      loadPneus();
    } catch (error) {
      showToast('Erreur de validation. Vérifiez les champs.');
    }
  };

  const handleDelete = (id, e) => {
    if (e) e.stopPropagation(); 
    triggerConfirm("Voulez-vous supprimer définitivement ce pneu ?", async () => {
      try {
        await api.delete(`/pneus/${id}`);
        setSelected(null);
        showToast('Pneu supprimé');
        loadPneus();
      } catch { 
        showToast('Erreur de suppression'); 
      }
    });
  };

  const openAddModal = () => {
    setForm(initialFormState);
    setShowModal(true);
  };

  const openEditModal = (pneu, e) => {
    if (e) e.stopPropagation(); 

    const saisonBrute = (pneu.saison || '').toLowerCase().trim();
    let saisonForm = 'ete';
    if (saisonBrute.includes('hiver')) saisonForm = 'hiver';
    if (saisonBrute.includes('4') || saisonBrute.includes('all')) saisonForm = '4saisons';

    setForm({
      id: pneu.id || null,
      marque: pneu.marque || '',
      modele: pneu.modele || '',
      larg: pneu.largeur || '',
      haut: pneu.hauteur || '',
      diam: pneu.diametre_pouces || '',
      saison: saisonForm,
      indice_charge: pneu.indice_charge || '',
      indice_vitesse: pneu.indice_vitesse || '',
      prix: pneu.prix || '',
      qte: pneu.quantite !== undefined ? pneu.quantite : (pneu.quantite_stock || ''),
      image: null, 
      imagePreview: pneu.image || '', 
      categorie_id: pneu.categorie_id ? String(pneu.categorie_id) : '',
      description: pneu.description || ''
    });
    
    setShowModal(true);
  };

  const getSaisonBadge = (saison) => {
    let classe = 'admin-b-en_cours'; 
    if (saison === 'Hiver') classe = 'admin-b-valide'; 
    if (saison === '4 Saisons' || saison === 'All Season') classe = 'admin-b-en_attente'; 
    if (saison === 'Été') classe = 'admin-b-termine'; 
    
    return (
      <span className={`admin-badge ${classe}`} style={{ minWidth: '95px', textAlign: 'center' }}>
        {saison}
      </span>
    );
  };

  if (loading && pneus.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: '12px' }}>
        <div style={{ width: '28px', height: '28px', border: '2.5px solid var(--color-purple-light)', borderTopColor: 'var(--color-purple-dark)', borderRadius: '50%', animation: 'pneuSpin 0.8s linear infinite' }} />
        <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: '500' }}>Chargement du catalogue...</span>
        <style>{`@keyframes pneuSpin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="panel-card">
      {selected ? (
        /* Vue 1 : Fiche de Détails */
        <div className="category-details-view">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <button className="admin-btn-secondary" onClick={() => setSelected(null)}>
              ← Retour au catalogue
            </button>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="pneus-action-btn-large" onClick={(e) => openEditModal(selected, e)}>
                Modifier
              </button>
              <button className="pneus-action-btn-large delete" onClick={(e) => handleDelete(selected.id, e)}>
                Supprimer
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--color-text-primary)' }}>{selected.titre || `${selected.marque} · ${selected.modele}`}</h2>
            <div style={{ marginTop: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
              {getSaisonBadge(selected.saison)}
              <span style={{ background: 'var(--color-background-secondary)', color: 'var(--color-text-secondary)', padding: '4px 12px', borderRadius: '10px', fontSize: '11px', fontWeight: '500', border: '1px solid var(--color-border-tertiary)' }}>
                {selected.categorie || 'Tourisme'}
              </span>
            </div>
          </div>

          <div className="pneus-details-grid">
            <div className="details-image-container" style={{ margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '200px', background: 'var(--color-background-secondary)', borderRadius: '8px' }}>
              {selected.image ? (
                <img src={selected.image} alt="Pneu" style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }} />
              ) : (
                <>
                  <span style={{ fontSize: '32px', marginBottom: '8px' }}>🛞</span>
                  <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Aucune image</span>
                </>
              )}
            </div>

            <div className="pneus-specs-subgrid">
              <div className="details-description-box">
                <span className="label">Dimensions</span>
                <p className="text" style={{ fontSize: '15px', fontWeight: '600' }}>{selected.dimensions}</p>
              </div>
              
              <div className="details-description-box">
                <span className="label">Indices Charge / Vitesse</span>
                <p className="text" style={{ fontSize: '15px', fontWeight: '600' }}>
                  {selected.indice_charge || selected.charge_vitesse?.split('/')[0]}/{selected.indice_vitesse || selected.charge_vitesse?.split('/')[1]}
                </p>
              </div>

              <div className="details-description-box">
                <span className="label">Prix Unitaire</span>
                <p className="text" style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-purple-dark)' }}>{selected.prix} MAD</p>
              </div>

              <div className="details-description-box">
                <span className="label">Stock Disponible</span>
                <p className="text" style={{ fontSize: '15px', fontWeight: '600', color: (selected.quantite !== undefined ? selected.quantite : selected.quantite_stock) > 0 ? '#437d16' : '#a83232' }}>
                  {selected.quantite !== undefined ? selected.quantite : selected.quantite_stock} unités
                </p>
              </div>

              <div className="details-description-box" style={{ gridColumn: '1 / -1' }}>
                <span className="label">Nombre de ventes</span>
                <p className="text" style={{ fontSize: '15px', fontWeight: '600' }}>
                  {selected.nombre_ventes || 0} articles vendus
                </p>
              </div>

              <div className="details-description-box" style={{ gridColumn: '1 / -1' }}>
                <span className="label">Description & Spécificités</span>
                <p className="text" style={{ color: 'var(--color-text-secondary)' }}>{selected.description || 'Aucune description disponible pour ce modèle.'}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Vue 2 : Tableau Général */
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div className="panel-header" style={{ margin: 0 }}>
              <h3>🛞 Catalogue des Pneumatiques</h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <select 
                value={selectedCategoryFilter} 
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                className="pneus-filter-select"
              >
                <option value="">Toutes les catégories</option>
                {CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              <button className="admin-btn-add" onClick={openAddModal}>
                + Ajouter
              </button>
            </div>
          </div>

          <table className="admin-tbl">
            <thead>
              <tr>
                <th>Marque/Modèle</th>
                <th>Dimensions</th>
                <th>Saison</th>
                <th>Ch/Vit.</th>
                <th>Prix(MAD)</th>
                <th>Qté</th>
                <th>Catégorie</th>
                <th style={{ textAlign: 'right', paddingRight: '20px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pneus.map(p => (
                <tr 
                  key={p.id} 
                  className="admin-clickable-row" 
                  onClick={() => handleRowClick(p.id)}
                  style={{ opacity: loadingRow === p.id ? 0.6 : 1 }}
                >
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <strong style={{ color: 'var(--color-text-primary)', fontSize: '14px' }}>{p.marque}</strong>
                      <span style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>{p.modele}</span>
                    </div>
                  </td>
                  <td style={{ fontWeight: '500' }}>{p.dimensions}</td>
                  <td>{getSaisonBadge(p.saison)}</td>
                  <td>{p.charge_vitesse}</td>
                  <td style={{ fontWeight: '600', color: 'var(--color-purple-dark)' }}>{p.prix}</td>
                  <td>
                    <span style={{ fontWeight: '600', color: p.quantite > 0 ? 'var(--color-text-primary)' : '#a83232' }}>
                      {p.quantite}
                    </span>
                  </td>
                  <td><span className="pneus-cat-badge">{p.categorie || 'Tourisme'}</span></td>
                  
                  <td style={{ textAlign: 'right', paddingRight: '20px' }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                      <button className="pneus-square-action-btn" onClick={(e) => openEditModal(p, e)} title="Modifier">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4Z"></path></svg>
                      </button>
                      <button className="pneus-square-action-btn" onClick={(e) => handleDelete(p.id, e)} title="Supprimer">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {pneus.length === 0 && (
                <tr>
                  <td colSpan="8" className="empty-list">Aucun pneumatique trouvé.</td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}

      {/* Modale d'ajout / modification */}
      <div className={`admin-modal-overlay ${showModal ? 'show' : ''}`}>
        <div className="admin-modal-content" style={{ maxWidth: '580px', width: '90%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', padding: 0, borderRadius: '14px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--color-border-tertiary)', background: '#ffffff' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--color-text-primary)', margin: 0 }}>
              {form.id ? 'Modifier le pneu' : 'Ajouter un pneu'}
            </h3>
            <button type="button" className="pneus-close-modal-btn" onClick={() => setShowModal(false)}>✕</button>
          </div>
          
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto', padding: '24px' }}>
            
            {/* Zone d'upload / Aperçu d'image */}
            <div className="pneus-upload-dashed-zone" style={{ height: '140px', border: '2px dashed #ccc', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', overflow: 'hidden', background: '#fafafa' }} onClick={() => document.getElementById('pneu-image-file').click()}>
              <input type="file" id="pneu-image-file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
              {form.imagePreview ? (
                <img src={form.imagePreview} alt="Aperçu" style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary)' }}>
                  <span style={{ fontSize: '24px' }}>🛞</span>
                  <span style={{ fontSize: '13px', fontWeight: '500' }}>Cliquez pour ajouter/modifier une image</span>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
              <div className="admin-fg">
                <span className="admin-fl">Marque</span>
                <input type="text" required value={form.marque} onChange={e => setForm({...form, marque: e.target.value})} />
              </div>
              <div className="admin-fg">
                <span className="admin-fl">Modèle</span>
                <input type="text" required value={form.modele} onChange={e => setForm({...form, modele: e.target.value})} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginTop: '16px' }}>
              <div className="admin-fg">
                <span className="admin-fl">Largeur (mm)</span>
                <input type="number" required value={form.larg} onChange={e => setForm({...form, larg: e.target.value})} />
              </div>
              <div className="admin-fg">
                <span className="admin-fl">Hauteur (%)</span>
                <input type="number" required value={form.haut} onChange={e => setForm({...form, haut: e.target.value})} />
              </div>
              <div className="admin-fg">
                <span className="admin-fl">Diamètre (po)</span>
                <input type="number" required value={form.diam} onChange={e => setForm({...form, diam: e.target.value})} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
              <div className="admin-fg">
                <span className="admin-fl">Indice charge</span>
                <input type="text" required value={form.indice_charge} onChange={e => setForm({...form, indice_charge: e.target.value})} />
              </div>
              <div className="admin-fg">
                <span className="admin-fl">Indice vitesse</span>
                <input type="text" required value={form.indice_vitesse} onChange={e => setForm({...form, indice_vitesse: e.target.value})} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
              <div className="admin-fg">
                <span className="admin-fl">Prix (MAD)</span>
                <input type="number" step="0.01" required value={form.prix} onChange={e => setForm({...form, prix: e.target.value})} />
              </div>
              <div className="admin-fg">
                <span className="admin-fl">Quantité</span>
                <input type="number" value={form.qte} onChange={e => setForm({...form, qte: e.target.value})} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
              <div className="admin-fg">
                <span className="admin-fl">Saison</span>
                <select required value={form.saison} onChange={e => setForm({...form, saison: e.target.value})}>
                  <option value="ete">☀️ Été</option>
                  <option value="hiver">❄️ Hiver</option>
                  <option value="4saisons">🍂 4 Saisons</option>
                </select>
              </div>
              <div className="admin-fg">
                <span className="admin-fl">Catégorie véhicule</span>
                <select required value={form.categorie_id} onChange={e => setForm({...form, categorie_id: e.target.value})}>
                  <option value="">-- Choisir --</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="admin-fg" style={{ marginTop: '16px' }}>
              <span className="admin-fl">Description</span>
              <textarea rows="3" value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ resize: 'vertical' }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', borderTop: '1px solid var(--color-border-tertiary)', paddingTop: '16px' }}>
              <button type="button" className="admin-btn-secondary" style={{ borderRadius: '8px', padding: '10px 24px' }} onClick={() => setShowModal(false)}>Annuler</button>
              
              {/* MODIFICATION ICI : Ajout du disabled et du style dynamique */}
              <button 
                type="submit" 
                disabled={isFormUnchanged()}
                className="admin-btn-confirm" 
                style={{ 
                  background: 'var(--color-purple-dark)', 
                  color: '#fff', 
                  borderColor: 'var(--color-purple-dark)', 
                  borderRadius: '8px', 
                  padding: '10px 24px',
                  opacity: isFormUnchanged() ? 0.5 : 1,
                  cursor: isFormUnchanged() ? 'not-allowed' : 'pointer'
                }}
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}