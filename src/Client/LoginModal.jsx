import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./LoginModal.css";
import { AuthClient, Client } from "../App";
import { Link,useLocation } from 'react-router-dom';

export default function LoginModal() {
    const location = useLocation();
    const originalBackground = location.state?.backgroundLocation || location;
  const { setAuth } = useContext(AuthClient);
  const { setClient } = useContext(Client);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false); // État pour afficher/masquer le mot de passe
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
    try {
      setLoading(true);
      const res = await axios.post("http://127.0.0.1:8000/api/user/login", formData);
      
      // Vérification du rôle utilisateur
      if (res.data.user && res.data.user.role !== 'client') {
        throw new Error("NotAClient"); 
      }

      // Processus de connexion si c'est bien un client
      if (res.data.token) {
        localStorage.setItem("clientToken", res.data.token);
        setAuth(res.data.token);
      }
      if (res.data.user) {
        setClient(res.data.user);
      }
      
      navigate("/"); 
    } catch (err) {
      if (err.message === "NotAClient") {
        setError("Accès refusé. Cet espace est réservé aux comptes clients.");
      } else {
        setError("Adresse e-mail ou mot de passe incorrect.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-overlay" onClick={handleClose}>
      <div className="login-box" onClick={(e) => e.stopPropagation()}>
        
        {/* Bouton Fermer */}
        <button className="close-btn" onClick={handleClose} aria-label="Fermer la fenêtre">&times;</button>

        {/* En-tête de la Modale */}
        <div className="login-header">
          <h1>Connexion</h1>
          <p className="login-subtext">Accédez à votre espace utilisateur BNCH</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          
          {/* Champ Email */}
          <div className="input-block">
            <label>Adresse e-mail</label>
            <div className="input-container-wrapper">
              <div className="input-field-box">
                <span className="field-icon">✉</span>
                <input 
                  type="email" 
                  name="email" 
                  placeholder="exemple@gmail.com" 
                  value={formData.email} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>
          </div>

          {/* Champ Mot de passe */}
          <div className="input-block">
            <label>Mot de passe</label>
            <div className="input-container-wrapper">
              <div className="input-field-box">
                <span className="field-icon">🔒</span>
                <input 
                  type={showPassword ? "text" : "password"} 
                  name="password" 
                  placeholder="Votre mot de passe" 
                  value={formData.password} 
                  onChange={handleChange} 
                  required 
                />
                <button 
                  type="button" 
                  className="show-password-btn" 
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Masquer" : "Afficher"}
                </button>
              </div>
            </div>
          </div>

          <button type="submit" className="submit-btn-blue" disabled={loading}>
            {loading ? "Connexion en cours..." : "SE CONNECTER"}
          </button>
        </form>

        {/* Pied de page et redirections */}
        <div className="login-footer-links">
          <div style={{ marginBottom: "14px" }}>
            <a href="#lost" className="signup-link" style={{ fontSize: "14px", fontWeight: "500" }}>
              Mot de passe oublié ?
            </a>
          </div>
          
       <p className="switch-account-text">
  Vous n'avez pas de compte ?{" "}
  <Link 
    to="/account/register" 
   state={{ backgroundLocation: originalBackground }}
    className="signup-link"
  >
    S'inscrire
  </Link>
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