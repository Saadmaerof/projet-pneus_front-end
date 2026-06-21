import { PanierContext, AuthClient } from "../App";
import { useContext, useState } from "react";
import axios from "axios";
import "./Pagepanier.css";
import { useNavigate } from "react-router-dom";
  import { Link, useLocation } from 'react-router-dom';
import {TotalItemsContext} from "../App";

export default function Pagepanier() {
  const { totalItems,setTotalItems} = useContext(TotalItemsContext);
    const location = useLocation();
  const navigate = useNavigate();
  const { cart, setCart } = useContext(PanierContext);
  const { auth } = useContext(AuthClient);
  const [showConfirm, setShowConfirm] = useState(false);

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev.map((item) =>
        item.pneu.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item
      )
    );
  };
  
  const BASE_URL = 'http://127.0.0.1:8000';

  function removeAppPublic(url) {
    return url.replace('/app/public', '');
  }

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.pneu.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setShowConfirm(false);
  };

  const subtotal = cart.reduce((sum, { pneu, qty }) => sum + pneu.prix * qty, 0);
  const totalQty = cart.reduce((sum, { qty }) => sum + qty, 0);

  const fmt = (n) =>
    n.toLocaleString("fr-MA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const dimension = (p) =>
    `${p.largeur}/${p.hauteur} R${p.diametre_pouces}`;

  // 1. Premier clic : Vérification si le panier est vide
  const verifierPanier = () => {
    if (cart.length === 0) {
      alert("Votre panier est vide !");
      setShowConfirm(false);
      return;
    }
    setShowConfirm(true);
  };

  // 2. Deuxième clic : Vérification de l'authentification et envoi de la commande
  const validerEtEnvoyer = async () => {
    const token = auth || localStorage.getItem("clientToken");

 if (!token) {
  alert("Vous devez être connecté pour passer une commande.");
  navigate("/account/login", { state: { backgroundLocation: location } });
  return;
}

    const payload = {
      lignes: cart.map((item) => ({
        pneu_id: item.pneu.id,
        quantite: item.qty,
      })),
    };

    try {
      const response = await axios.post(`${BASE_URL}/api/commande/store`, payload, {
        headers: { 
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.status === 200 || response.status === 201) {
        alert("Commande passée avec succès !");
        clearCart();
        setTotalItems(0);
      }
    } catch (error) {
      console.error("Erreur API:", error.response?.data || error.message);
      alert("Une erreur est survenue lors de la commande.");
    }
  };
  const handleContinue = () => {
  setShowConfirm(false);
  navigate(-1);
};

  return (
    <>
      <div className="panier-page">

        {/* ── Header ── */}
        <div className="panier-header">
          <div className="panier-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <span>Mon panier</span>
            <span className="panier-badge">{totalQty} article{totalQty !== 1 ? "s" : ""}</span>
          </div>
          <button className="btn-vider" onClick={clearCart}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
            Vider
          </button>
        </div>

        <div className="panier-body">

          {/* ── Liste des articles ── */}
          <div className="panier-items">
            {cart.length === 0 ? (
              <p className="panier-empty">Votre panier est vide.</p>
            ) : (
              cart.map(({ pneu, qty }) => (
                <div className="cart-item" key={pneu.id}>

                  {/* Image */}
                  <div className="item-img">
                    <img
                      src={`${BASE_URL}/${removeAppPublic(pneu.image)}`}
                      alt={`${pneu.marque} ${pneu.modele}`}
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  </div>

                  {/* Infos */}
                  <div className="item-info">
                    <p className="item-marque">{pneu.marque}</p>
                    <p className="item-modele">{pneu.modele}</p>
                    <p className="item-dim">{dimension(pneu)}</p>
                    <div className="item-meta">
                      {pneu.saison && (
                        <span className="item-badge item-badge--saison">
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                            <line x1="12" y1="2" x2="12" y2="22"/>
                            <line x1="2" y1="12" x2="22" y2="12"/>
                            <line x1="5" y1="5" x2="19" y2="19"/>
                            <line x1="19" y1="5" x2="5" y2="19"/>
                          </svg>
                          {pneu.saison}
                        </span>
                      )}
                      {pneu.indice_charge && (
                        <span className="item-badge item-badge--indice">
                          {pneu.indice_charge}{pneu.indice_vitesse}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantité */}
                  <div className="item-qty">
                    <button className="qty-btn" onClick={() => updateQty(pneu.id, -1)} aria-label="Diminuer">−</button>
                    <span className="qty-val">{qty}</span>
                    <button className="qty-btn" onClick={() => updateQty(pneu.id, 1)} aria-label="Augmenter">+</button>
                  </div>

                  {/* Prix */}
                  <div className="item-prix">
                    <p className="prix-total">{fmt(pneu.prix * qty)}</p>
                    <p className="prix-unit">{fmt(pneu.prix)} MAD/u</p>
                  </div>

                  {/* Supprimer */}
                  <button className="btn-remove" onClick={() => removeItem(pneu.id)} aria-label="Supprimer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>

          {/* ── Résumé ── */}
          <div className="panier-resume">
            <p className="resume-title">Résumé de la commande</p>

            <div className="resume-ligne">
              <span className="resume-label">Sous-total</span>
              <span className="resume-val">{fmt(subtotal)} MAD</span>
            </div>

            <div className="resume-total">
              <span>Total</span>
              <span>{fmt(subtotal)} MAD</span>
            </div>

            <div className="resume-actions">
              {!showConfirm ? (
                <button className="btn-commander" onClick={verifierPanier}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                  Passer la commande
                </button>
              ) : (
                <button className="btn-commander" style={{ backgroundColor: "#28a745" }} onClick={validerEtEnvoyer}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Confirmer la commande
                </button>
              )}

              <button className="btn-continuer" onClick={handleContinue}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="19" y1="12" x2="5" y2="12"/>
                  <polyline points="12 19 5 12 12 5"/>
                </svg>
                Continuer mes achats
              </button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}