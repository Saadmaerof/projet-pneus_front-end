import React, { useState } from "react";
import "./BnchHero.css";
// 1. Importation du hook de navigation de React Router
import { useNavigate } from "react-router-dom";

const BnchHero = ({ WheelIcon }) => {
  // 2. Initialisation de la fonction de navigation
  const navigate = useNavigate();

  // State unique pour suivre les sélections
  const [formData, setFormData] = useState({
    Véhicule_id: "",
    Saison: "",
    Marque: "",
    Largeur: "",
    Hauteur: "",
    Diametre: "",
  });

  // Fonction pour mettre à jour l'état lors d'un changement
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Gestionnaire de soumission du formulaire
  const handleSubmit = (e) => {
    // 3. CRUCIAL : Bloque le rechargement natif de la page pour préserver le panier
    e.preventDefault(); 

    const valeurs = Object.values(formData);
    const toutEstVide = valeurs.every((valeur) => valeur === "");

    if (toutEstVide) {
      alert("Veuillez sélectionner au moins un critère de recherche avant de lancer la recherche.");
      return;
    }

    // 4. Construction dynamique des Query Params pour l'URL
    const queryParams = new URLSearchParams();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== "") {
        queryParams.append(key, value);
      }
    });

    // 5. Redirection fluide dans React (sans recharger l'application)
    navigate(`/pneus/?${queryParams.toString()}`);
  };

  return (
    <section className="bnch-hero">
      {/* Content */}
      <div className="bnch-hero__content">
        <h1 className="bnch-hero__title">
          La performance,<br />
          au bon prix.
        </h1>
        <p className="bnch-hero__desc">
          Découvrez notre gamme complète de pneus pour tous types de véhicules. Montage rapide, équilibrage précis, réparation, conseils d’experts.
        </p>

        {/* 6. Le formulaire n'a plus besoin de method="get" ni d'action, onSubmit gère tout */}
        <form onSubmit={handleSubmit}>
          <div className="bnch-hero__selects">
            
            <select 
              name="Véhicule_id" 
              className="bnch-hero__sel" 
              aria-label="Véhicule_id"
              value={formData.Véhicule_id}
              onChange={handleChange}
            >
              <option value="">Véhicule</option>
              <option value="1">Tourisme</option>
              <option value="2">Sport Utility Vehicle/4x4</option>
              <option value="3">Utilitaire léger</option>
              <option value="4">Poids lourds</option>
              <option value="5">Moto/scooter</option>
              <option value="6">Agricole</option>
            </select>

            <select 
              name="Saison" 
              className="bnch-hero__sel" 
              aria-label="Saison"
              value={formData.Saison}
              onChange={handleChange}
            >
              <option value="">Saison</option>
              <option value="Été">Été</option>
              <option value="Hiver">Hiver</option>
              <option value="4 saisons">4 saisons</option>
            </select>

            <select 
              name="Marque" 
              className="bnch-hero__sel" 
              aria-label="Marque"
              value={formData.Marque}
              onChange={handleChange}
            >
              <option value="">Marque</option>
              <option value="Toyo">Toyo</option>
              <option value="Firestone">Firestone</option>
              <option value="Pirelli">Pirelli</option>
              <option value="Hankook">Hankook</option>
              <option value="Dunlop">Dunlop</option>
              <option value="Goodyear">Goodyear</option>
              <option value="Michelin">Michelin</option>
            </select>

            <div style={{ display: "flex" }}>
              <select 
                name="Largeur" 
                className="bnch-hero__sel" 
                aria-label="Largeur"
                value={formData.Largeur}
                onChange={handleChange}
              >
                <option value="">Largeur</option>
                <option value="175">175</option>
                <option value="185">185</option>
                <option value="195">195</option>
                <option value="205">205</option>
                <option value="225">225</option>
                <option value="235">235</option>
              </select>

              <select 
                name="Hauteur" 
                className="bnch-hero__sel" 
                aria-label="Hauteur"
                value={formData.Hauteur}
                onChange={handleChange}
              >
                <option value="">Hauteur</option>
                <option value="70">70</option>
                <option value="65">65</option>
                <option value="60">60</option>
                <option value="55">55</option>
                <option value="50">50</option>
                <option value="45">45</option>
              </select>

              <select 
                name="Diametre" 
                className="bnch-hero__sel" 
                aria-label="Diametre"
                value={formData.Diametre}
                onChange={handleChange}
              >
                <option value="">Diametre</option>
                <option value="14">R14</option>
                <option value="15">R15</option>
                <option value="16">R16</option>
                <option value="17">R17</option>
                <option value="18">R18</option>
                <option value="19">R19</option>
              </select>
            </div>

            <button type="submit" className="bnch-hero__btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              RECHERCHER
            </button>
            
          </div>
        </form>
      </div>

      {/* Big wheel watermark */}
      <div className="bnch-hero__watermark" aria-hidden="true">
        <WheelIcon size={350} opacity={0.2} />
      </div>
    </section>
  );
};

export default BnchHero;