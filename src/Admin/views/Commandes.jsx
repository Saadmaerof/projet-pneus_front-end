import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAdminUi } from '../AdminDashboard';

export default function Commandes() {
  const { showToast } = useAdminUi();
  
  // États pour la liste principale et ses filtres de recherche (Maquette)
  const [cmds, setCmds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [searchClient, setSearchClient] = useState('');

  // État pour la fiche d'un bon de commande sélectionné
  const [selected, setSelected] = useState(null);

  // Recharger les commandes à chaque modification des filtres
  useEffect(() => {
    loadCommandes();
  }, [filterDate, filterStatut, searchClient]);

  const loadCommandes = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterDate) params.date = filterDate;
      if (filterStatut) params.statut = filterStatut;
      if (searchClient) params.client = searchClient;

      // Correspond à l'URL définie : Route::get('/commande/index', ...)
      const res = await api.get('/commande/index', { params });
      setCmds(res.data.data || []);
    } catch (err) {
      showToast('Erreur lors de la récupération des bons de commande.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCommande = async (id) => {
    try {
      // Correspond à l'URL définie : Route::get('/commande/{id}', ...)
      const res = await api.get(`/commande/${id}`);
      // L'API Laravel encapsule la réponse personnalisée dans l'objet 'data'
      setSelected(res.data.data || res.data);
    } catch (err) {
      showToast('Impossible de charger les détails de cette commande.');
    }
  };

  const handleUpdateStatus = async (id, targetStatus) => {
    try {

      await api.put('/commande/updatestatut', { 
        id: id, 
        statut: targetStatus 
      });
      
      showToast('Le statut de la commande a été mis à jour avec succès.');
      // Rafraîchir instantanément la vue détaillée
      handleOpenCommande(id);
    } catch (err) {
      const msg = err.response?.data?.message || 'Échec de la mise à jour du statut.';
      showToast(msg);
    }
  };

  const handleResetFilters = () => {
    setFilterDate('');
    setFilterStatut('');
    setSearchClient('');
  };

  // Gestion dynamique des styles de badges d'état (Fidèle aux couleurs des maquettes)
  const getStatutBadgeClass = (statut) => {
    if (!statut) return 'admin-b-en_attente';
    const s = statut.toLowerCase();
    if (s.includes('livré') || s.includes('livre')) return 'admin-b-termine'; // Vert clair
    if (s.includes('validé') || s.includes('valide')) return 'admin-b-valide';  // Mauve / Bleu violet
    if (s.includes('annulé') || s.includes('annule')) return 'admin-b-annule';  // Rouge clair
    return 'admin-b-en_attente'; // Orange / Marron clair
  };

  return (
    <div className="panel-card">
      {selected ? (
        /* ====================================================================
            VUE DÉTAILLÉE : CONSULTATION ET ACTIONS SUR LE BON DE COMMANDE
           ==================================================================== */
        <div className="category-details-view">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <button className="admin-btn-secondary" onClick={() => { setSelected(null); loadCommandes(); }}>
              ← Retour aux commandes
            </button>
            
            {/* Zone d'actions de changement de statut (Boutons alignés en haut à droite sur les maquettes) */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span className={`admin-badge ${getStatutBadgeClass(selected.statut_commande)}`} style={{ fontSize: '13px', padding: '6px 14px' }}>
                {selected.statut_commande}
              </span>
              
              {selected.statut_commande?.toLowerCase() !== 'livrée' && (
                <div style={{ display: 'flex', gap: '6px' }}>
                  {selected.statut_commande?.toLowerCase() === 'en attente' && (
                    <button 
                      className="admin-btn-add" 
                      style={{ padding: '6px 14px', fontSize: '12px', background: '#ffffff', color: '#4f46e5', border: '1px solid #e0e7ff' }}
                      onClick={() => handleUpdateStatus(selected.id, 'validée')}
                    >
                      → Valider
                    </button>
                  )}
                  {selected.statut_commande?.toLowerCase() === 'validée' && (
                    <button 
                      className="admin-btn-add" 
                      style={{ padding: '6px 14px', fontSize: '12px', background: '#ffffff', color: '#16a34a', border: '1px solid #dcfce7' }}
                      onClick={() => handleUpdateStatus(selected.id, 'livrée')}
                    >
                      → Livrer
                    </button>
                  )}
                  {selected.statut_commande?.toLowerCase() !== 'annulée' && (
                    <button 
                      className="pneus-action-btn-large delete" 
                      style={{ height: '32px', fontSize: '12px', padding: '0 12px' }}
                      onClick={() => handleUpdateStatus(selected.id, 'annulée')}
                    >
                      ✕ Annuler
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div style={{ marginBottom: '22px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
              Commande {selected.num_cmd}
            </h2>
          </div>

          {/* Grille d'information du Bon de Commande */}
          <div className="pneus-details-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="pneus-specs-subgrid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div className="details-description-box">
                <span className="label">Acheteur / Client</span>
                <p className="text" style={{ fontSize: '14px', fontWeight: '600' }}>{selected.client || '—'}</p>
              </div>
              <div className="details-description-box">
                <span className="label">Date de commande</span>
                <p className="text" style={{ fontSize: '14px', fontWeight: '600' }}>{selected.date_commande || '—'}</p>
              </div>
              <div className="details-description-box">
                <span className="label">Rendez-vous associé</span>
                <p className="text" style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-purple-dark)' }}>
                  {selected.rendezvous_associe || '—'}
                </p>
              </div>
            </div>
          </div>

          <h4 style={{ marginTop: '28px', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Articles inclus dans la commande :
          </h4>
          
          <table className="admin-tbl">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>#</th>
                <th>Pneu</th>
                <th>Dimensions</th>
                <th style={{ textAlign: 'center' }}>Qté</th>
                <th>Prix unitaire</th>
                <th style={{ textAlign: 'right', paddingRight: '20px' }}>Sous-total</th>
              </tr>
            </thead>
            <tbody>
              {selected.lignes_commande?.map((l) => (
                <tr key={l.numero}>
                  <td><strong>{l.numero}</strong></td>
                  <td style={{ fontWeight: '500' }}>{l.pneu}</td>
                  <td><span style={{ color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>{l.dimensions}</span></td>
                  <td style={{ textAlign: 'center', fontWeight: '600' }}>{l.quantite}</td>
                  <td>{l.prix_unitaire}</td>
                  <td style={{ textAlign: 'right', paddingRight: '20px', fontWeight: '600', color: 'var(--color-purple-dark)' }}>
                    {l.sous_total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Bloc récapitulatif financier en pied de page (Maquette) */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px', paddingRight: '20px' }}>
            <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
              Montant total : <span style={{ color: 'var(--color-purple-dark)', marginLeft: '10px', fontSize: '18px' }}>{selected.montant_total}</span>
            </div>
          </div>
        </div>
      ) : (
        /* ====================================================================
            VUE INDEX : RECHERCHE, FILTRAGE ET CARNET DE TOUTES LES COMMANDES
           ==================================================================== */
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
            <div className="panel-header" style={{ margin: 0 }}>
              <h3>🛍️ Gestion des Bons de Commande</h3>
            </div>

            {/* Barre d'outils de filtrage multicritères (Fidèle aux images d'interface fournies) */}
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
                <option value="validée">Validée</option>
                <option value="livrée">Livrée</option>
                <option value="annulée">Annulée</option>
              </select>

              <input 
                type="text"
                placeholder="Rechercher un client..."
                value={searchClient}
                onChange={(e) => setSearchClient(e.target.value)}
                className="pneus-filter-select"
                style={{ width: '200px' }}
              />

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
                  <th>N° cmd</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th>Montant</th>
                  <th>N° RDV</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {cmds.map((c) => (
                  <tr key={c.id} className="admin-clickable-row" onClick={() => handleOpenCommande(c.id)}>
                    <td><strong style={{ color: 'var(--color-purple-dark)' }}>{c.num_cmd}</strong></td>
                    <td style={{ fontWeight: '500' }}>{c.client || 'Client anonyme'}</td>
                    <td>{c.date}</td>
                    <td style={{ fontWeight: '600' }}>{c.montant}</td>
                    <td style={{ color: c.num_rdv !== '—' ? '#16a34a' : 'var(--color-text-secondary)', fontWeight: c.num_rdv !== '—' ? '600' : '400' }}>
                      {c.num_rdv}
                    </td>
                    <td>
                      <span className={`admin-badge ${getStatutBadgeClass(c.statut)}`}>
                        {c.statut}
                      </span>
                    </td>
                  </tr>
                ))}
                
                {cmds.length === 0 && (
                  <tr>
                    <td colSpan="6" className="empty-list" style={{ textAlign: 'center', padding: '30px', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
                      Aucun bon de commande ne correspond à vos critères de recherche.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </>
      )}
      
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}