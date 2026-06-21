import React, { useState, useEffect, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { AuthClient, WheelIconContext } from "../App";
import "./Sidebar.css";

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { auth } = useContext(AuthClient);
  const WheelIcon = useContext(WheelIconContext);
  const [commandes, setCommandes] = useState([]);

  // Charge un aperçu (3 dernières commandes) seulement si connecté et sidebar ouverte
  useEffect(() => {
    if (!isOpen || !auth) return;

    const token = auth || localStorage.getItem("clientToken");
    if (!token) return;

    axios.get("http://127.0.0.1:8000/api/historiquecommandes", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
    .then((response) => {
      setCommandes(Array.isArray(response.data) ? response.data.slice(0, 3) : []);
    })
    .catch((err) => {
      console.error("Erreur chargement aperçu commandes dans la Sidebar:", err);
    });
  }, [isOpen, auth]);

  // Redirection immédiate lors de la sélection d'une catégorie de pneus
  const handleCategorieChange = (e) => {
    const id = e.target.value;
    if (!id) return;
    
    onClose(); 
    navigate(`/${id}/pneus`);
    
    // Réinitialise le sélecteur sur sa valeur par défaut
    e.target.value = "";
  };

  // Uniformisation des statuts textuels (anti-accents)
  const nettoyerTexte = (texte) => {
    return (texte || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  };

  const statutColor = (statut) => {
    switch (nettoyerTexte(statut)) {
      case "livree":
        return "statut-success";
      case "validee":
        return "statut-info"; 
      case "en attente":
        return "statut-info"; 
      case "annulee":
        return "statut-danger";
      default:
        return "statut-info";
    }
  };

  const handleVoirTout = () => {
    onClose();
    navigate("/historiquecommandes");
  };

  const handleConnexion = () => {
    onClose();
    navigate("/account/login", { state: { backgroundLocation: location } });
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`} aria-hidden={!isOpen}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-mark">
              <WheelIcon />
            </div>
            <div className="sidebar-logo-text">
              <div className="sidebar-logo-name">
                BN<span>C</span>H
              </div>
              <div className="sidebar-logo-tagline">Pneus & Services</div>
            </div>
          </div>
          <button className="icon-btn" aria-label="Fermer le menu" onClick={onClose}>
            <i className="ti ti-x" aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav">
          <Link to="/" className="sidebar-link" onClick={onClose}>
            <i className="ti ti-home" aria-hidden="true" />
            Accueil
          </Link>

          {/* Sélecteur de catégories dynamique */}
          <div className="sidebar-select-container">
            <i className="ti ti-category-2 select-icon" aria-hidden="true" />
            <select 
              className="sidebar-select-link" 
              defaultValue="" 
              onChange={handleCategorieChange}
            >
              <option value="" disabled>Catégories</option>
              <option value="1">Pneus tourisme</option>
              <option value="2">Pneus SUV/4x4</option>
              <option value="3">Pneus utilitaire léger</option>
              <option value="4">Pneus Poids lourds</option>
              <option value="5">Pneus Moto/scooter</option>
              <option value="6">Pneus agricole</option>
            </select>
          </div>

          <Link to="/rendezvous" className="sidebar-link" onClick={onClose}>
            <i className="ti ti-calendar-event" aria-hidden="true" />
            Prendre rendez-vous
          </Link>
          <Link to="/centres" className="sidebar-link" onClick={onClose}>
            <i className="ti ti-map-pin" aria-hidden="true" />
            Nos centres
          </Link>
          <Link to="/contact" className="sidebar-link" onClick={onClose}>
            <i className="ti ti-headset" aria-hidden="true" />
            Contact
          </Link>
        </nav>

        <div className="sidebar-history">
          <p className="sidebar-section-title">
            <i className="ti ti-history" aria-hidden="true" />
            Historique des commandes
          </p>

          {!auth ? (
            <div className="history-login-prompt">
              <p>Connectez-vous pour voir l'historique de vos commandes</p>
              <button className="sidebar-cta" onClick={handleConnexion}>
                Se connecter
              </button>
            </div>
          ) : (
            <>
              <div className="history-list">
                {commandes.length === 0 && (
                  <p className="history-empty">Aucune commande récente</p>
                )}

                {commandes.map((cmd) => (
                  <div className="history-item" key={cmd.id}>
                    <div className="history-item-top">
                      <span className="history-num">Commande {cmd.num_cmd}</span>
                      <span className={`history-badge ${statutColor(cmd.statut)}`}>
                        {cmd.statut}
                      </span>
                    </div>
                    <p className="history-detail">
                      {cmd.lignes_commande?.[0]
                        ? `${cmd.lignes_commande[0].quantite}x ${cmd.lignes_commande[0].pneu}`
                        : ""}
                      {cmd.lignes_commande?.length > 1
                        ? ` +${cmd.lignes_commande.length - 1} autre(s)`
                        : ""}
                      {" · "}
                      {cmd.date}
                    </p>
                  </div>
                ))}
              </div>

              <button className="sidebar-cta" onClick={handleVoirTout}>
                Voir tout l'historique
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  );
}