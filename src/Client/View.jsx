import { useEffect, useState } from 'react';
import './View.css';
import { Link } from 'react-router-dom';

const BASE_URL = 'http://127.0.0.1:8000';

function View() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${BASE_URL}/api/categories/`)
      .then(res => {
        if (!res.ok) throw new Error('Impossible de récupérer les catégories pour le moment.');
        return res.json();
      })
      .then(data => {
        setCategories(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // ── ÉTAT DE CHARGEMENT (Skeletons animés) ──
  if (loading) {
    return (
      <div className="back">
        {[1, 2, 3].map((n) => (
          <div className="card card--skeleton" key={n}>
            <div className="card-image-wrapper skeleton-anim"></div>
            <div className="card-body">
              <div className="skeleton-line skeleton-badge skeleton-anim"></div>
              <div className="skeleton-line skeleton-text skeleton-anim"></div>
              <div className="skeleton-line skeleton-text skeleton-anim" style={{ width: '80%' }}></div>
              <div className="skeleton-btn skeleton-anim"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ── ÉTAT D'ERREUR PRÉSENTABLE ──
  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">⚠️</div>
        <h3 className="error-title">Oups ! Une erreur est survenue</h3>
        <p className="error-message">{error}</p>
        <button className="error-retry-btn" onClick={() => window.location.reload()}>
          Réessayer
        </button>
      </div>
    );
  }

  // ── RENDER PRINCIPAL ──
  return (
    <div className="back">
      {categories.map(cat => (
        <div 
          id={cat.id} 
          className="category-row-wrapper" 
          key={cat.id}
        >
          <div className="card">
            {/* Image */}
            <div className="card-image-wrapper">
              <img
                src={`${BASE_URL}/storage/${cat.image}`}
                alt={cat.vehicule}
                className="card-image"
              />
            </div>

            {/* Contenu de la carte */}
            <div className="card-body">
              <div className="card-main-content">
                <span className="card-badge">{cat.vehicule}</span>
                <p className="card-description">{cat.description}</p>
              </div>

              {/* Footer avec bouton intégré à la carte */}
              <div className="card-footer">
                <Link to={`/${cat.id}/pneus`}>
                  <button className="card-btn">
                    Voir les pneus →
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default View;