import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthClient } from "../App"; // Vérifie bien ce chemin vers ton App.js
import "./HistoriqueCommandes.css";

export default function HistoriqueCommandes() {
  const [commandes, setCommandes] = useState([]);
  const [filtre, setFiltre] = useState("Toutes");
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);

  // Récupération du contexte d'authentification
  const { auth } = useContext(AuthClient);

  useEffect(() => {
    // 1. Double sécurité pour le token : contexte d'abord, puis localStorage en secours
    const token = auth  || localStorage.getItem("clientToken");

    if (!token) {
      setErreur("Vous devez être connecté pour voir votre historique.");
      setLoading(false);
      return;
    }

    setLoading(true);

    axios.get("http://127.0.0.1:8000/api/historiquecommandes", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
    .then((response) => {
      setCommandes(Array.isArray(response.data) ? response.data : []);
      setErreur(null);
      setLoading(false);
    })
    .catch((err) => {
      if (err.response) {
        if (err.response.status === 401) {
          setErreur("Session expirée. Veuillez vous reconnecter.");
        } else {
          setErreur(`Erreur serveur (${err.response.status}) : Impossible de charger les données.`);
        }
      } else if (err.request) {
        setErreur("Le serveur est injoignable. Vérifiez votre connexion.");
      } else {
        setErreur("Erreur lors du chargement : " + err.message);
      }
      setLoading(false);
    });
  }, [auth]); // Se relance automatiquement si l'état global auth change

  // Fonction utilitaire pour nettoyer les chaînes (supprime accents et minuscules)
  const nettoyerTexte = (texte) => {
    return (texte || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  };

  // Gestion dynamique des classes CSS pour les badges de statut
  const statutClass = (statut) => {
    switch (nettoyerTexte(statut)) {
      case "livree":
        return "badge-success";
      case "validee":
        return "badge-primary";
      case "en attente":
        return "badge-warning";
      case "annulee":
        return "badge-danger";
      default:
        return "badge-info";
    }
  };

  // Filtrage intelligent des commandes (gère "En attente", "Validée", "Livrée", "Annulée")
  const commandesFiltrees = commandes.filter((cmd) => {
    if (filtre === "Toutes") return true;
    return nettoyerTexte(cmd.statut) === nettoyerTexte(filtre);
  });

  // Calcul des statistiques globales
  const total = commandes.length;
  
  const livrees = commandes.filter(
    (c) => nettoyerTexte(c.statut) === "livree"
  ).length;

  const montantTotal = commandes.reduce((sum, c) => {
    // Supprime "MAD" et les espaces pour pouvoir faire le calcul numérique
    const val = parseFloat((c.montant_total || "0").toString().replace(/[^\d.]/g, ""));
    return sum + (isNaN(val) ? 0 : val);
  }, 0);

  // Rendu des états de chargement et d'erreur
  if (loading) {
    return <div className="historique-page"><p>Chargement de votre historique…</p></div>;
  }

  if (erreur) {
    return <div className="historique-page"><p className="erreur">{erreur}</p></div>;
  }

  return (
    <div className="historique-page">
      <div className="historique-header">
        <h1>Historique des commandes</h1>
        {/* Le sélecteur avec tes vrais statuts */}
        <select value={filtre} onChange={(e) => setFiltre(e.target.value)}>
          <option value="Toutes">Toutes</option>
          <option value="En attente">En attente</option>
          <option value="Validée">Validées</option>
          <option value="Livrée">Livrées</option>
          <option value="Annulée">Annulées</option>
        </select>
      </div>

      {/* Section Statistiques */}
      <div className="historique-stats">
        <div className="stat-card">
          <p className="stat-label">Total commandes</p>
          <p className="stat-value">{total}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Livrées</p>
          <p className="stat-value">{livrees}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Montant total</p>
          <p className="stat-value">{montantTotal.toLocaleString("fr-FR")} MAD</p>
        </div>
      </div>

      {/* Liste des commandes filtrées */}
      <div className="historique-list">
        {commandesFiltrees.length === 0 && (
          <p className="historique-empty">Aucune commande à afficher pour ce filtre.</p>
        )}

        {commandesFiltrees.map((cmd) => (
          <div className="commande-card" key={cmd.id}>
            <div className="commande-top">
              <div className="commande-icon-info">
                <div className="commande-icon">
                  <i className="ti ti-circle-dot" aria-hidden="true" />
                </div>
                <div>
                  <p className="commande-num">Commande {cmd.num_cmd}</p>
                  <p className="commande-date">{cmd.date}</p>
                </div>
              </div>
              <span className={`badge ${statutClass(cmd.statut)}`}>{cmd.statut}</span>
            </div>

            {/* Lignes de détails de la commande */}
            <div className="commande-lignes">
              {cmd.lignes_commande?.map((ligne) => (
                <div className="ligne-item" key={ligne.numero}>
                  <span>{ligne.quantite}x {ligne.pneu} {ligne.dimensions}</span>
                  <span>{ligne.sous_total}</span>
                </div>
              ))}
              <div className="ligne-total">
                <span>Total</span>
                <span>{cmd.montant_total}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}