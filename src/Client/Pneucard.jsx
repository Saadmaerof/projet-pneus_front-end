import { useState } from "react";
import { useContext } from "react";
import "./Pneucard.css";


const SAISON_CONFIG = {
  Hiver:       { label: "Hiver",       icon: "❄", className: "badge--hiver" },
  Été:         { label: "Été",         icon: "☀", className: "badge--ete"   },
  "4 saisons": { label: "4 saisons",   icon: "☈", className: "badge--quatre"},
};

const BASE_URL = "http://127.0.0.1:8000"; // adapte selon ton backend

function removeAppPublic(url) {
  return url.replace('/app/public', '');
}

export default function Pneucard({ pneu,onAddToCart}) {

   

  const [qty, setQty]     = useState(1);
  const [added, setAdded] = useState(false);

  const saison       = SAISON_CONFIG[pneu.saison] ?? { label: pneu.saison, icon: "◈", className: "badge--quatre" };
  const isOutOfStock = pneu.quantite === 0;
  const isLowStock   = pneu.quantite > 0 && pneu.quantite <= 10;
  const imageUrl     = `${BASE_URL}/storage/${pneu.image}`;


  const handleAdd = () => {
    if (isOutOfStock || added) return;
    onAddToCart?.({ pneu, qty });
    setAdded(true);
    setTimeout(() => { setAdded(false); setQty(1); }, 1200);
  };



  return (
    <div className={`pneu-card${isOutOfStock ? " pneu-card--out" : ""}`}>

      {/* ── Image ── */}
      <div className="pneu-card__img-wrap">
        <span className={`pneu-badge pneu-badge--saison ${saison.className}`}>
          <span aria-hidden="true">{saison.icon}</span> {saison.label}
        </span>

        <span className={`pneu-badge pneu-badge--stock ${
          isOutOfStock ? "pneu-badge--empty" : isLowStock ? "pneu-badge--low" : "pneu-badge--ok"
        }`}>
          {isOutOfStock ? "Rupture" : isLowStock ? `${pneu.quantite} restants` : `${pneu.quantite} en stock`}
        </span>

        <img
          src={imageUrl}
          alt={`${pneu.marque} ${pneu.modele}`}
          className="pneu-card__img"
        />
      </div>

      {/* ── Body ── */}
      <div className="pneu-card__body">
        <p className="pneu-card__brand">{pneu.marque}</p>
        <p className="pneu-card__model">{pneu.modele}</p>
        <span className="pneu-card__dim">{pneu.largeur}/{pneu.hauteur} R{pneu.diametre_pouces}</span>

        <div className="pneu-card__specs">
          <div className="spec-chip">
            <span className="spec-chip__label">Charge</span>
            <span className="spec-chip__val">{pneu.indice_charge}</span>
          </div>
          <div className="spec-chip">
            <span className="spec-chip__label">Vitesse</span>
            <span className="spec-chip__val">{pneu.indice_vitesse}</span>
          </div>
          <div className="spec-chip">
            <span className="spec-chip__label">Diam.</span>
            <span className="spec-chip__val">R{pneu.diametre_pouces}</span>
          </div>
        </div>

        <p className="pneu-card__desc">{pneu.description}</p>

        <div className="pneu-card__bottom">
          <div className="pneu-card__price-block">
            <span className="pneu-card__price">{pneu.prix.toLocaleString("fr-MA")}</span>
            <span className="pneu-card__currency"> MAD</span>
          </div>

          {!isOutOfStock && (
            <div className="pneu-card__qty">
              <button className="qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Diminuer" disabled={qty <= 1}>−</button>
              <span className="qty-num">{qty}</span>
              <button className="qty-btn" onClick={() => setQty(q => Math.min(pneu.quantite, q + 1))} aria-label="Augmenter" disabled={qty >= pneu.quantite}>+</button>
            </div>
          )}
        </div>

        <button
          className={`pneu-card__btn${added ? " pneu-card__btn--added" : ""}${isOutOfStock ? " pneu-card__btn--disabled" : ""}`}
          onClick={handleAdd}
          disabled={isOutOfStock}
        >
          {isOutOfStock ? "Indisponible" : added ? "✓ Ajouté au panier" : "🛒 Ajouter au panier"}
        </button>
      </div>
    </div>
  );
}