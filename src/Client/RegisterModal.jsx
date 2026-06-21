import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./LoginModal.css";
import { AuthClient, Client } from "../App";
import { Link, useLocation, Outlet } from 'react-router-dom';

export default function RegisterModal() {
    const location = useLocation();
    const originalBackground = location.state?.backgroundLocation || location;
  const { setAuth } = useContext(AuthClient);
  const { setClient } = useContext(Client);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    adresse: "",
    telephone: "",
    password: "",
    password_confirmation: ""
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleClose = () => {
    navigate("/");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.password_confirmation) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post("http://127.0.0.1:8000/api/client/register", formData);
      
      if (res.data.token) {
        localStorage.setItem("clientToken", res.data.token);
        setAuth(res.data.token);
      }
      if (res.data.user) {
        setClient(res.data.user);
      }
        
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-overlay" onClick={handleClose}>
      <div className="login-box instagram-style-box" onClick={(e) => e.stopPropagation()}>
        
        {/* Bouton Fermer */}
        <button className="close-btn" onClick={handleClose} aria-label="Fermer la fenêtre">&times;</button>

        {/* En-tête de la Modale */}
        <div className="login-header">
          <h1>Créer un compte</h1>
          <p className="login-subtext">Veuillez renseigner vos informations d'inscription</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        {/* CONTENEUR DE SCROLL UNIQUE */}
        <div className="instagram-scroll-body">
          <form onSubmit={handleSubmit} className="login-form">
            
            <div className="input-block">
              <label>Prénom</label>
              <div className="input-container-wrapper">
                <div className="input-field-box">
                  <input type="text" name="prenom" placeholder="Ex: Jean" value={formData.prenom} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <div className="input-block">
              <label>Nom de famille</label>
              <div className="input-container-wrapper">
                <div className="input-field-box">
                  <input type="text" name="nom" placeholder="Ex: Dupont" value={formData.nom} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <div className="input-block">
              <label>Adresse e-mail</label>
              <div className="input-container-wrapper">
                <div className="input-field-box">
                  <span className="field-icon">✉</span>
                  <input type="email" name="email" placeholder="exemple@gmail.com" value={formData.email} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <div className="input-block">
              <label>Adresse</label>
              <div className="input-container-wrapper">
                <div className="input-field-box">
                  <input type="text" name="adresse" placeholder="Votre adresse complète" value={formData.adresse} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <div className="input-block">
              <label>Numéro de téléphone</label>
              <div className="input-container-wrapper">
                <div className="input-field-box">
                  <span className="field-icon">📞</span>
                  <input type="tel" name="telephone" placeholder="06 00 00 00 00" value={formData.telephone} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <div className="input-block">
              <label>Mot de passe</label>
              <div className="input-container-wrapper">
                <div className="input-field-box">
                  <span className="field-icon">🔒</span>
                  <input type={showPassword ? "text" : "password"} name="password" placeholder="Sécurisé et robuste" value={formData.password} onChange={handleChange} required />
                  <button type="button" className="show-password-btn" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? "Masquer" : "Afficher"}
                  </button>
                </div>
              </div>
            </div>

            <div className="input-block">
              <label>Confirmez votre mot de passe</label>
              <div className="input-container-wrapper">
                <div className="input-field-box">
                  <span className="field-icon">🔒</span>
                  <input type={showConfirmPassword ? "text" : "password"} name="password_confirmation" placeholder="Répétez le mot de passe" value={formData.password_confirmation} onChange={handleChange} required />
                  <button type="button" className="show-password-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? "Masquer" : "Afficher"}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" className="submit-btn-blue" disabled={loading}>
              {loading ? "Inscription en cours..." : "S'INSCRIRE"}
            </button>
          </form>
        </div>

        {/* Pied de page de la Modale */}
        <div className="login-footer-links">
          <p className="switch-account-text">
            Vous avez déjà un compte ? <Link to="/account/login"   state={{ backgroundLocation: originalBackground }} className="signup-link">Se connecter</Link>
          </p>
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