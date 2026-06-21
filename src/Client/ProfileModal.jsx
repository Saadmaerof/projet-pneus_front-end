import React, { useContext, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "./LoginModal.css";
import { AuthClient, Client } from "../App"; 

export default function ProfileModal() {
  const navigate = useNavigate();
  const location = useLocation();

  const { auth, setAuth } = useContext(AuthClient);
  const { client, setClient } = useContext(Client);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleClose = () => {
    if (location.state?.backgroundLocation) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      setError(null);

      await axios.delete("http://127.0.0.1:8000/api/user/logout", {
        headers: {
          Authorization: `Bearer ${auth || localStorage.getItem("clientToken")}`,
        },
      });
    } catch (err) {
      console.error("Erreur lors de la déconnexion côté serveur:", err);
    } finally {
      localStorage.removeItem("clientToken");
      setAuth(null);
      setClient(null);
      setLoading(false);
      navigate("/"); 
    }
  };

  return (
    <div className="login-overlay" onClick={handleClose}>
      <div className="login-box instagram-style-box" onClick={(e) => e.stopPropagation()}>
        
        {/* Bouton Fermer */}
        <button className="close-btn" onClick={handleClose} aria-label="Fermer la fenêtre">&times;</button>

        {/* En-tête fixe */}
        <div className="login-header">
          <div className="profile-icon-circle">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="44" height="44" fill="#2563eb">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          </div>
          <h1 className="profile-display-name">
            {client?.prenom || ""} {client?.nom || ""}
          </h1>
          <p className="login-subtext">Mon Compte Personnel</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        {/* CONTENEUR DE SCROLL FLUIDE */}
        <div className="instagram-scroll-body">
          <div className="profile-data-container">
            
            {/* Champ Email */}
            <div className="profile-data-item">
              <label>Adresse e-mail</label>
              <div className="input-container-wrapper">
                <div className="data-value-box">
                  <span className="data-icon">✉</span>
                  <p>{client?.email || "Non renseignée"}</p>
                </div>
              </div>
            </div>

            {/* Champ Téléphone */}
            <div className="profile-data-item">
              <label>Numéro de téléphone</label>
              <div className="input-container-wrapper">
                <div className="data-value-box">
                  <span className="data-icon">📞</span>
                  <p>{client?.client?.telephone || "Non renseigné"}</p>
                </div>
              </div>
            </div>

            {/* Champ Adresse */}
            <div className="profile-data-item">
              <label>Adresse postale</label>
              <div className="input-container-wrapper">
                <div className="data-value-box">
                  <span className="data-icon">📍</span>
                  <p>{client?.client?.adresse || "Non renseignée"}</p>
                </div>
              </div>
            </div>

          </div>

          {/* Boutons d'actions */}
          <div className="profile-actions" style={{ marginTop: "24px" }}>
            <button className="submit-btn-blue" onClick={() => navigate("/account/edit")} disabled={loading}>
              MODIFIER MES INFORMATIONS
            </button>
            
            <button type="button" className="logout-btn-text" onClick={handleLogout} disabled={loading}>
              {loading ? "Déconnexion en cours..." : "Se déconnecter"}
            </button>
          </div>
        </div>

        {/* Pied de page fixe */}
        <div className="login-footer-links">
          <hr className="footer-divider" />
          <div className="legal-links">
            <a href="#terms">Conditions d'utilisation</a>
            <a href="#privacy">Confidentialité</a>
          </div>
        </div>

      </div>
    </div>
  );
}