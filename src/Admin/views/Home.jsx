import React, { useEffect, useState } from 'react';
import { useContext } from 'react';
import api from '../api/axios';
import { AuthUser, User } from "../../App";

export default function Home() {
  const { authUser, setAuthUser } = useContext(AuthUser);
  const [stats, setStats] = useState({ 
    client: { total: 0, actifs: 0 }, 
    technicien: { total: 0, disponible: 0 }, 
    commande: { total: 0, en_attente: 0 }, 
    rendezvous: { total: 0, en_attente: 0 } 
  });
  const [recentRdv, setRecentRdv] = useState([]);
  const [recentCmd, setRecentCmd] = useState([]);
  const token = authUser;
  
  // État de chargement global pour les données du dashboard
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        // Appels parallèles vers vos endpoints de statistiques et de listes récents
        const [sCli, sTech, sCmd, sRdv, rRdv, rCmd] = await Promise.all([
          api.get('/stats/client').catch(() => ({ data: { data: { total: 0, actifs: 0 } } })),
          api.get('/stats/technicien').catch(() => ({ data: { data: { total: 0, disponible: 0 } } })),
          api.get('/stats/commande').catch(() => ({ data: { data: { total: 0, en_attente: 0 } } })),
          api.get('/stats/rendezvous').catch(() => ({ data: { data: { total: 0, en_attente: 0 } } })),
          api.get('/recents/rendezvous').catch(() => ({ data: { data: [] } })),
          api.get('/recents/commande').catch(() => ({ data: { data: [] } }))
        ]);

        // Mapping des structures renvoyées par Laravel stats()
        setStats({ 
          client: { 
            total: sCli.data?.data?.total ?? 0, 
            actifs: sCli.data?.data?.actifs ?? 0 
          }, 
          technicien: { 
            total: sTech.data?.data?.total ?? 0, 
            disponible: sTech.data?.data?.disponible ?? 0 
          }, 
          commande: { 
            total: sCmd.data?.data?.total ?? 0, 
            en_attente: sCmd.data?.data?.en_attente ?? 0 
          }, 
          rendezvous: { 
            total: sRdv.data?.data?.total ?? 0, 
            en_attente: sRdv.data?.data?.en_attente ?? 0 
          } 
        });

        // Mapping de la fonction rendezVousRecents()
        if (rRdv.data && Array.isArray(rRdv.data.data)) {
          setRecentRdv(rRdv.data.data);
        }

        // Mapping de la fonction dernieresCommandes()
        if (rCmd.data && Array.isArray(rCmd.data.data)) {
          setRecentCmd(rCmd.data.data);
        }
      
      } catch (err) { 
        console.error(err); 
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  // Formateur dynamique des badges pour correspondre au CSS Global
  const getBadgeClass = (status) => {
    if (!status) return 'admin-b-en_cours';
    const s = status.toLowerCase().trim();
    if (s === 'terminé' || s === 'termine' || s === 'livré' || s === 'livre') return 'admin-b-termine';
    if (s === 'validé' || s === 'valide') return 'admin-b-valide';
    if (s === 'en attente' || s === 'en_attente') return 'admin-b-en_attente';
    if (s === 'annulé' || s === 'annule') return 'admin-b-annule';
    return 'admin-b-en_cours';
  };

  const getBadgeLabel = (status) => {
    if (!status) return 'Inconnu';
    const s = status.toLowerCase().trim();
    if (s === 'en_attente' || s === 'en attente') return 'En attente';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Rendu de l'écran de chargement fluide et épuré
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
        <span style={{ fontSize: '13.5px', color: '#666666', fontWeight: '500' }}>Chargement du tableau de bord...</span>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ padding: '8px' }}>
      {/* Section des statistiques globales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        
        {/* Card Clients */}
        <div className="admin-card stats-card">
          <span className="stats-title">Clients</span>
          <h2 className="stats-number">{stats.client.total}</h2>
          <span className="stats-sub sub-green">{stats.client.actifs} actifs</span>
        </div>

        {/* Card Techniciens */}
        <div className="admin-card stats-card">
          <span className="stats-title">Techniciens</span>
          <h2 className="stats-number">{stats.technicien.total}</h2>
          <span className="stats-sub sub-black">{stats.technicien.disponible} disponible(s)</span>
        </div>

        {/* Card Commandes */}
        <div className="admin-card stats-card">
          <span className="stats-title">Commandes</span>
          <h2 className="stats-number">{stats.commande.total}</h2>
          <span className="stats-sub sub-green">{stats.commande.en_attente} en attente</span>
        </div>

        {/* Card Rendez-vous */}
        <div className="admin-card stats-card">
          <span className="stats-title">Rendez-vous</span>
          <h2 className="stats-number">{stats.rendezvous.total}</h2>
          <span className="stats-sub sub-green">{stats.rendezvous.en_attente} en attente</span>
        </div>
      </div>

      {/* Section Listes Dernières Commandes & Rendez-vous récents */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* Dernières Commandes */}
        <div className="admin-card panel-card">
          <div className="panel-header">
            <span style={{ fontSize: '16px' }}>🛍️</span>
            <h3>Dernières commandes</h3>
          </div>
          <div className="list-container">
            {recentCmd.length > 0 ? (
              recentCmd.map((c, i) => (
                <div key={i} className="list-item">
                  <div className="item-details">
                    <span className="item-main-title">{c.num_cmd} · {c.nom_client}</span>
                    <span className="item-sub-title">
                      {c.date} {c.montant ? `· ${c.montant} MAD` : ''}
                    </span>
                  </div>
                  <span className={`admin-badge ${getBadgeClass(c.statut)}`}>
                    {getBadgeLabel(c.statut)}
                  </span>
                </div>
              ))
            ) : (
              <div className="empty-list">Aucune commande disponible</div>
            )}
          </div>
        </div>

        {/* Rendez-vous Récents */}
        <div className="admin-card panel-card">
          <div className="panel-header">
            <span style={{ fontSize: '16px' }}>📅</span>
            <h3>Rendez-vous récents</h3>
          </div>
          <div className="list-container">
            {recentRdv.length > 0 ? (
              recentRdv.map((r, i) => (
                <div key={i} className="list-item">
                  <div className="item-details">
                    {/* Ajout de la mention RDV suivie du numéro de rendez-vous si disponible */}
                    <span className="item-main-title">
                      {r.num_rdv ? `${r.num_rdv} · ` : 'RDV · '}{r.nom_client}
                    </span>
                    <span className="item-sub-title">{r.date_heure}</span>
                  </div>
                  <span className={`admin-badge ${getBadgeClass(r.statut)}`}>
                    {getBadgeLabel(r.statut)}
                  </span>
                </div>
              ))
            ) : (
              <div className="empty-list">Aucun rendez-vous disponible</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}