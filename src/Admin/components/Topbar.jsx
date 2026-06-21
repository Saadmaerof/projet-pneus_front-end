import React from 'react';
import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthUser, User } from "../../App";
import api from '../api/axios';

export default function Topbar({ onToggleMenu }) {

  const { authUser, setAuthUser } = useContext(AuthUser);
  const { user } = useContext(User);
  const navigate = useNavigate();

  const [profilOpen, setProfilOpen] = useState(false);

  // Nom complet et initiale calculés depuis le user
  const monNom = user?.nom_complet
    || `${user?.prenom || ""} ${user?.nom || ""}`.trim();
    
  const monInitiale = monNom.charAt(0).toUpperCase();
  const monRole = user?.role ;

 const handleLogout = async () => {
  try {
    // 1. Appel API de déconnexion via Axios (le token est injecté automatiquement par l'intercepteur)
    await api.post('/user/logout'); 
    
  } catch (err) {
    console.error("Erreur lors de la déconnexion côté serveur:", err);
  } finally {
    // 2. Nettoyage local (s'exécute TOUJOURS, même si l'API Laravel est injoignable)
    localStorage.removeItem("adminToken"); // Nettoie la bonne clé du localStorage
    setAuthUser(null);                     // Réinitialise l'état global de l'utilisateur
    setProfilOpen(false);                  // Ferme le menu déroulant du profil
    navigate("/connexion");                // Redirige vers la page de connexion
  }
};

  return (
    <header className="admin-topbar">
      {/* Côté gauche : Menu burger et Titre */}
      <div className="topbar-left">
        <button className="topbar-btn-menu" onClick={onToggleMenu}>
          {/* Icône SVG épurée pour le burger menu */}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="12" x2="20" y2="12"></line>
            <line x1="4" y1="6" x2="20" y2="6"></line>
            <line x1="4" y1="18" x2="20" y2="18"></line>
          </svg>
        </button>
        <h1 className="topbar-title">Administration</h1>
      </div>

      {/* Côté droit : Notifications et Profil */}
      <div className="topbar-right">
        {/* Bouton Cloche avec sa pastille de notification */}
        <button className="topbar-btn-notif">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span className="notif-badge"></span>
        </button>

        {/* Profil cliquable */}
        <button className="topbar-profile-btn" onClick={() => setProfilOpen(true)}>
          <div className="topbar-avatar">{monInitiale}</div>
          <div className="topbar-profile-info">
            <span className="topbar-profile-name">{monNom}</span>
            <span className="topbar-profile-role">{monRole}</span>
          </div>
          <svg className="topbar-profile-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
      </div>

      {/* Modal de profil */}
      {profilOpen && (
        <div className="topbar-modal-overlay" onClick={() => setProfilOpen(false)}>
          <div className="topbar-profil-modal" onClick={(e) => e.stopPropagation()}>

            <div className="topbar-profil-header">
              <div className="topbar-profil-avatar">{monInitiale}</div>
              <div>
                <div className="topbar-profil-nom">{monNom}</div>
                <div className="topbar-profil-role">{monRole}</div>
              </div>
              <button className="topbar-profil-close" onClick={() => setProfilOpen(false)}>✕</button>
            </div>

            <div className="topbar-profil-body">
              <div className="topbar-profil-row">
                <span className="topbar-profil-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </span>
                <div>
                  <div className="topbar-profil-label">Nom complet</div>
                  <div className="topbar-profil-val">{monNom}</div>
                </div>
              </div>

              <div className="topbar-profil-row">
                <span className="topbar-profil-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                  </svg>
                </span>
                <div>
                  <div className="topbar-profil-label">Email</div>
                  <div className="topbar-profil-val">{user?.email || "—"}</div>
                </div>
              </div>

              <div className="topbar-profil-row">
                <span className="topbar-profil-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
                  </svg>
                </span>
                <div>
                  <div className="topbar-profil-label">Rôle</div>
                  <div className="topbar-profil-val">{monRole}</div>
                </div>
              </div>
            </div>

            <div className="topbar-profil-footer">
              <button className="topbar-logout-btn" onClick={handleLogout}>
                Se déconnecter
              </button>
            </div>

          </div>
        </div>
      )}
    </header>
  );
}
