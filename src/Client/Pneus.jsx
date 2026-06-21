import React, { useState, useEffect } from 'react';
import Listpneus from './Listpneus';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import './Pneus.css'; 

export default function Pneus() {
  const x = useParams();
 
  const [pneus, setPneus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchPneus = async () => {
      setLoading(true); // Relance le loading si l'ID change
      try {
        const res = await axios.get(`http://127.0.0.1:8000/api/${x.id}/pneus`, {
          signal: controller.signal
        });
        // Si votre API Laravel utilise Resource ou API standard, adaptez res.data.data ou res.data
        setPneus(res.data.data || res.data); 
      } catch (err) {
        if (!axios.isCancel(err)) {
          setError(err.message || "Une erreur est survenue lors de la récupération des pneus.");
        }
      } finally {
        // Pour éviter d'enlever le loading si la requête a été annulée par le controller
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPneus();

    return () => controller.abort();
  }, [x.id]); // Ajout de x.id ici pour recharger si l'utilisateur change de catégorie

  // ── ÉTAT DE CHARGEMENT : Grille de 4 Skeletons ──
  if (loading) {
    return (
      <div className="pneu-grid-skeleton">
        {[1, 2, 3, 4,5,6,7,8].map((n) => (
          <div className="pneu-card-sk" key={n}>
            <div className="pneu-card-sk__img shimmer"></div>
            <div className="pneu-card-sk__body">
              <div className="line-sk brand-sk shimmer"></div>
              <div className="line-sk model-sk shimmer"></div>
              <div className="line-sk dim-sk shimmer"></div>
              <div className="specs-sk-container">
                <div className="spec-sk shimmer"></div>
                <div className="spec-sk shimmer"></div>
                <div className="spec-sk shimmer"></div>
              </div>
              <div className="line-sk desc-sk shimmer"></div>
              <div className="bottom-sk">
                <div className="price-sk shimmer"></div>
                <div className="btn-sk shimmer"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ── ÉTAT D'ERREUR PRÉSENTABLE ──
  if (error) {
    return (
      <div className="pneus-error-container">
        <div className="pneus-error-icon">❌</div>
        <h3 className="pneus-error-title">Impossible de charger les pneus</h3>
        <p className="pneus-error-message">{error}</p>
        <button className="pneus-retry-btn" onClick={() => window.location.reload()}>
          Réessayer
        </button>
      </div>
    );
  }

  // ── RENDER PRINCIPAL ──
  return (
    <Listpneus pneus={pneus}/>
  );
}