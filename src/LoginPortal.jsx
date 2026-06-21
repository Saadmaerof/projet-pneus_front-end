import React, { useContext, useState } from 'react';
import './LoginPortal.css';
import { WheelIconContext, AuthUser, User } from './App'; 
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function LoginPortal() {
  const navigate = useNavigate();
  const WheelIcon = useContext(WheelIconContext);
 const { authUser, setAuthUser } = useContext(AuthUser);
  const { user, setUser  } = useContext(User);

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false); // Pour le bouton Afficher/Masquer

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/api/user/login", formData);
      const { user, token } = res.data;

      // 1. Si l'utilisateur est un simple client, on lui refuse l'accès au portail pro
      if (user && user.role === 'client') {
        throw new Error("ACCESS_DENIED_CLIENT");
      }

      // 2. Gestion de l'Admin
      if (user && user.role === 'Admin') {
        if (token) {
          localStorage.setItem("adminToken", token);
          setAuthUser(token);
        }
        setUser(user);
        navigate("/admin");
        return; // On arrête l'exécution ici
      }

      // 3. Gestion du Technicien
      if (user && user.role === 'Technicien') {
        if (token) {
          localStorage.setItem("technicienToken", token);
          setAuthUser(token);
        }
        setUser(user);
        navigate("/technicien");
        console.log("Technicien connecté:", token);
        console.log("User dans TechnicienDashboard après connexion:", user);
      
        return;
      }

      // Si le rôle n'est pas reconnu
      throw new Error("UNKNOWN_ROLE");

    } catch (err) {
      // Gestion des messages d'erreur personnalisés
     if (err.response && err.response.status === 401 || err.message === "ACCESS_DENIED_CLIENT") {
        setError("Email ou mot de passe incorrect.");
      } else {
        setError("Une erreur est survenue lors de la connexion.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="portal-container">
      {/* Zone de gauche : Titres et Formulaire */}
      <div className="left-column">
        <header className="portal-header">
          <h1>Connexion</h1>
          <h2>Portail Professionnel</h2>
          <p>
            Veuillez vous authentifier pour accéder à votre interface de service sécurisée. 
            Ce portail est ouvert aux techniciens d'opérations et aux administrateurs système pour une gestion efficace.
          </p>
        </header>

        <div className="login-card">
          {/* Affichage de l'erreur si elle existe */}
          {error && <div className="error-message" style={{ color: 'red', marginBottom: '15px' }}>{error}</div>}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <span className="input-icon">✉</span>
              <input 
                type="email" // Changé de text à email pour une meilleure validation HTML5
                placeholder="Identifiant / Email" 
                name="email" 
                value={formData.email} 
                required 
                onChange={handleChange}  
              />
            </div>

            <div className="input-group">
              <span className="input-icon">🔒</span>
              <input 
                type={showPassword ? "text" : "password"} // Type dynamique
                placeholder="Mot de passe" 
                name="password" 
                value={formData.password} 
                required 
                onChange={handleChange} 
              />
              <span 
                className="password-toggle" 
                onClick={() => setShowPassword(!showPassword)}
                style={{ cursor: 'pointer' }}
              >
                {showPassword ? "Masquer" : "Afficher"}
              </span>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              <span className="btn-icon">🔒</span> {loading ? "CONNEXION..." : "SE CONNECTER"}
            </button>
          </form>
        </div>
      </div>

      {/* Zone de droite : Intégration du composant issu du contexte */}
      <div className="right-column">
        <div className="logo-wrapper">
          {WheelIcon && <WheelIcon size={350} />}
        </div>
      </div>
    </div>
  );
}