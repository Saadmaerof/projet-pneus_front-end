import React, { useState, useEffect } from 'react';
import Listpneus from './Listpneus';
import Pneucard from './Pneucard';
import './Pneus.css'; 
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';

export default function Pneusbayfiltre() {
  const [searchParams] = useSearchParams();

  const [pneus, setPneus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchPneus = async () => {
      try {
        setLoading(true);
        
        const res = await axios.get(`http://127.0.0.1:8000/api/pneustrierby`, {
          signal: controller.signal,
          params: {
            vehicule_id: searchParams.get("Véhicule_id") || "", 
            saison: searchParams.get("Saison") || "",          
            marque: searchParams.get("Marque") || "",          
            largeur: searchParams.get("Largeur") || "",        
            hauteur: searchParams.get("Hauteur") || "",         
            diametre_pouces: searchParams.get("Diametre") || ""  
          }
        });
          setPneus(res.data.data);     

      } catch (err) {
        if (!axios.isCancel(err)) {
          setError(err.message || "Une erreur est survenue lors de la récupération des pneus.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPneus();

    return () => controller.abort();
    
  }, [searchParams]); 

  // 1. Gestion du chargement
  if (loading || pneus.length === 0)  {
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
  
  // 2. Gestion de l'erreur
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

  // 3. Cas où la liste de pneus est vide [] ✅ Corrigé avec !loading
  if (!loading && pneus.length === 0) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        margin: '20px auto',
        maxWidth: '500px',
        backgroundColor: '#f8f9fa',
        border: '1px solid #e9ecef',
        borderRadius: '8px',
        textAlign: 'center',
        boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
      }}>
        <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#6c757d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '15px' }}>
          <circle cx="12" cy="12" r="10"/>
          <line x1="8" y1="12" x2="16" y2="12"/>
        </svg>
        <h3 style={{ color: '#343a40', margin: '0 0 10px 0', fontSize: '1.3rem' }}>
          Le catalogue est vide
        </h3>
        <p style={{ color: '#6c757d', margin: 0, fontSize: '0.95rem' }}>
          Aucun pneu ne correspond à vos critères de recherche. Essayez de modifier vos filtres.
        </p>
      </div>
    );
  }
 
  // 4. Si la liste contient des pneus, on l'affiche
  return (
     <Listpneus pneus={pneus}/>
  );
}