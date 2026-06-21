import React, { useState, useEffect } from 'react';
import api from '../api/axios'; // Assurez-vous que votre instance axios pointe bien vers l'URL de votre API

export default function Categories() {
  // États de données principales
  const [cats, setCats] = useState([]);
  const [selectedCat, setSelectedCat] = useState(null); // Gère la vue "Détails"

  // État de chargement initial
  const [loading, setLoading] = useState(true);

  // États des fenêtres contextuelles
  const [showFormModal, setShowFormModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [catToDelete, setCatToDelete] = useState(null);

  // États des champs de formulaire
  const [form, setForm] = useState({ id: null, vehicule: '', description: '' });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const BACKEND_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      // On ne déclenche le loader complet que si on n'a pas encore de données
      if (cats.length === 0) setLoading(true);
      
      const res = await api.get('/categories');
      setCats(res.data || []);
      
      // Mettre à jour la catégorie sélectionnée en temps réel si elle est ouverte
      if (selectedCat) {
        const freshData = res.data.find(c => c.id === selectedCat.id);
        setSelectedCat(freshData || null);
      }
    } catch (err) {
      console.error('Erreur de récupération des données:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const openAddModal = () => {
    setForm({ id: null, vehicule: '', description: '' });
    setImageFile(null);
    setImagePreview('');
    setShowFormModal(true);
  };

  const openEditModal = (c, e) => {
    if (e) e.stopPropagation(); // Évite l'ouverture automatique de la fiche détails
    setForm({ id: c.id, vehicule: c.vehicule, description: c.description || '' });
    setImageFile(null);
    setImagePreview(c.image ? `${BACKEND_URL}/storage/${c.image}` : '');
    setShowFormModal(true);
  };

  const triggerDeletePrompt = (c, e) => {
    if (e) e.stopPropagation(); // Évite l'ouverture automatique de la fiche détails
    setCatToDelete(c);
    setShowConfirmModal(true);
  };

  const executeDelete = async () => {
    if (!catToDelete) return;
    try {
      await api.delete(`/categories/${catToDelete.id}`);
      if (selectedCat?.id === catToDelete.id) {
        setSelectedCat(null); // Referme la vue détails si l'élément ouvert a été détruit
      }
      setShowConfirmModal(false);
      setCatToDelete(null);
      loadCategories();
    } catch (err) {
      console.error('Erreur lors de la suppression:', err);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('vehicule', form.vehicule);
    formData.append('description', form.description);
    if (imageFile) formData.append('image', imageFile);

    try {
      if (form.id) {
        // Utilisation du verbe POST avec la méthode simulée de Laravel pour accepter le flux binaire d'images
        formData.append('_method', 'post'); 
        await api.post(`/categories/${form.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/categories', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setShowFormModal(false);
      loadCategories();
    } catch (err) {
      console.error("Erreur d'enregistrement:", err);
    }
  };

  // Écran de chargement fluide
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '12px' }}>
        <div style={{
          width: '32px',
          height: '32px',
          border: '3px solid #eeedfe',
          borderTopColor: '#3c3489',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <span style={{ fontSize: '13.5px', color: '#666666', fontWeight: '500' }}>Chargement des catégories...</span>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="panel-card">
      
      {/* ====================================================================
          VUE 1 : DESCRIPTIF ET DÉTAILS D'UNE CATÉGORIE SEULE (Fiche Show)
         ==================================================================== */}
      {selectedCat ? (
        <div className="category-details-view">
          <button 
            className="admin-btn-secondary" 
            style={{ marginBottom: '20px' }}
            onClick={() => setSelectedCat(null)}
          >
            ← Retour à la liste
          </button>

          <div className="panel-header" style={{ justifyContent: 'space-between', marginBottom: '20px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px' }}>
              <span style={{ color: '#d97706' }}>🚗</span> {selectedCat.vehicule}
            </h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="admin-btn-add" onClick={(e) => openEditModal(selectedCat, e)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4Z"></path></svg>
                Modifier
              </button>
              <button className="admin-btn-secondary" style={{ color: '#c92a2a', borderColor: '#fca5a5' }} onClick={(e) => triggerDeletePrompt(selectedCat, e)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                Supprimer
              </button>
            </div>
          </div>

          <div className="details-image-container">
            {selectedCat.image ? (
              <img src={`${BACKEND_URL}/storage/${selectedCat.image}`} alt={selectedCat.vehicule} />
            ) : (
              <span style={{ fontSize: '48px' }}>🚗</span>
            )}
          </div>

          <div className="details-description-box">
            <span className="label">Description</span>
            <p className="text">{selectedCat.description || 'Aucune description fournie.'}</p>
          </div>
        </div>
      ) : (
        
        /* ====================================================================
            VUE 2 : CRÉATION DU TABLEAU DE LISTING PRINCIPAL
           ==================================================================== */
        <>
          <div className="panel-header" style={{ justifyContent: 'space-between', marginBottom: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: '#d97706' }}>🚗</span> Catégories véhicule
              </h3>
              <span style={{ fontSize: '12px', color: '#666' }}>ⓘ Cliquez sur une ligne pour voir les détails</span>
            </div>
            <button className="admin-btn-add" onClick={openAddModal}>
              + Ajouter
            </button>
          </div>

          <table className="admin-tbl">
            <thead>
              <tr>
                <th>Véhicule</th>
                <th>Description</th>
                <th style={{ textAlign: 'right', paddingRight: '20px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cats.map(c => (
                <tr key={c.id} className="admin-clickable-row" onClick={() => setSelectedCat(c)}>
                  <td style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: '600', color: '#111' }}>
                    {c.image ? (
                      <img src={`${BACKEND_URL}/storage/${c.image}`} alt={c.vehicule} style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
                    ) : (
                      <span style={{ fontSize: '18px' }}>🚗</span>
                    )}
                    {c.vehicule}
                  </td>
                  <td style={{ color: '#555' }}>{c.description}</td>
                  <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      <button className="admin-btn-e" onClick={(e) => openEditModal(c, e)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4Z"></path></svg>
                      </button>
                      <button className="admin-btn-d" onClick={(e) => triggerDeletePrompt(c, e)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {cats.length === 0 && (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '24px', color: '#888' }}>Aucune catégorie disponible.</td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}

      {/* ====================================================================
          FENÊTRE MODALE MODULAIRE : FORMULAIRE CRÉATION / ÉDITION
         ==================================================================== */}
      <div className={`admin-modal-overlay ${showFormModal ? 'show' : ''}`}>
        <form className="admin-modal-content" onSubmit={handleSaveCategory}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600' }}>
              {form.id ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
            </h3>
            <button type="button" className="admin-btn-secondary" style={{ padding: '4px 8px', minWidth: 'auto', height: 'auto' }} onClick={() => setShowFormModal(false)}>×</button>
          </div>

          <div className="admin-fg" style={{ marginBottom: '16px' }}>
            <label htmlFor="file-upload" style={{ width: '100%' }}>
              <div className="upload-dashed-box">
                {imagePreview ? (
                  <img src={imagePreview} alt="Aperçu" style={{ height: '48px', objectFit: 'contain' }} />
                ) : (
                  <span style={{ fontSize: '24px' }}>🚗</span>
                )}
                <span style={{ fontSize: '13px', color: '#555', fontWeight: '500' }}>Cliquez pour ajouter une image</span>
              </div>
            </label>
            <input id="file-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
          </div>

          <div className="admin-fg" style={{ marginBottom: '14px' }}>
            <span className="admin-fl">Véhicule</span>
            <input type="text" required placeholder="ex: SUV / 4×4" value={form.vehicule} onChange={e => setForm({ ...form, vehicule: e.target.value })} />
          </div>

          <div className="admin-fg" style={{ marginBottom: '24px' }}>
            <span className="admin-fl">Description</span>
            <textarea placeholder="Description..." style={{ minHeight: '60px' }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="admin-btn-secondary" onClick={() => setShowFormModal(false)}>Annuler</button>
            <button type="submit" className="admin-btn-add">Enregistrer</button>
          </div>
        </form>
      </div>

      {/* ====================================================================
          FENÊTRE DE DIALOGUE SÉCURISÉE : CONFIRMATION DE SUPPRESSION
         ==================================================================== */}
      <div className={`admin-modal-overlay ${showConfirmModal ? 'show' : ''}`}>
        <div className="admin-modal-content" style={{ textAlign: 'center', maxWidth: '400px' }}>
          <p style={{ fontSize: '15px', fontWeight: '500', marginTop: '10px', color: '#111111' }}>
            Supprimer cette catégorie ?
          </p>
          
          <div className="admin-modal-actions">
            <button type="button" className="admin-btn-secondary" onClick={() => { setShowConfirmModal(false); setCatToDelete(null); }}>
              Annuler
            </button>
            <button type="button" className="admin-btn-confirm" onClick={executeDelete}>
              Confirmer
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}