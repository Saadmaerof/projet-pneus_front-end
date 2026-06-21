import React, { useState } from "react";
import "./Navbar.css";
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useContext } from "react";
import { TotalItemsContext } from "../App";
import { AuthClient } from "../App";
import Sidebar from "./Sidebar";

export default function Navbar({ WheelIcon }) {
  const { auth, setAuth } = useContext(AuthClient);
  const { totalItems, setTotalItems } = useContext(TotalItemsContext);
  const location = useLocation();

  // État pour afficher/masquer le menu catégories
  const [isOpen, setIsOpen] = useState(false);
  // État pour afficher/masquer la sidebar (menu principal)
  const [isopenSide, setIsopenSide] = useState(false);

  return (
    <>
      <nav className="navbar" role="navigation" aria-label="Navigation principale">
        {/* GAUCHE */}
        <div className="navbar-left">
          <a className="logo" href="#" aria-label="BNCH — Pneus et Jantes">
            <div className="logo-mark">
              <WheelIcon />
            </div>
            <div className="logo-text">
              <div className="logo-name">
                BN<span>C</span>H
              </div>
              <div className="logo-tagline">Pneus & Services</div>
            </div>
          </a>

          <div className="nav-divider" aria-hidden="true" />

          {/* Conteneur du menu déroulant catégories */}
          <div style={{ position: "relative", display: "inline-block" }}>
            <button
              className="nav-link"
              aria-haspopup="true"
              aria-expanded={isOpen}
              onClick={() => setIsOpen(!isOpen)}
            >
              <i className="ti ti-category-2" aria-hidden="true" />
              Catégories
              <i className="ti ti-chevron-down" aria-hidden="true" style={{ fontSize: 11, opacity: 0.4 }} />
            </button>

            {isOpen && (
              <ul className="categories-dropdown" style={{
                position: "absolute",
                top: "100%",
                left: 0,
                backgroundColor: "#fff",
                boxShadow: "0px 8px 16px rgba(0,0,0,0.1)",
                borderRadius: "4px",
                padding: "8px 0",
                margin: "4px 0 0 0",
                listStyle: "none",
                zIndex: 1000,
                minWidth: "220px"
              }}>
                <li><a href="/#1" style={{ display: "block", padding: "8px 16px", color: "#333", textDecoration: "none" }} onClick={() => setIsOpen(false)}>Tourisme</a></li>
                <li><a href="/#2" style={{ display: "block", padding: "8px 16px", color: "#333", textDecoration: "none" }} onClick={() => setIsOpen(false)}>Sport Utility Vehicle/4x4</a></li>
                <li><a href="/#3" style={{ display: "block", padding: "8px 16px", color: "#333", textDecoration: "none" }} onClick={() => setIsOpen(false)}>Utilitaire léger</a></li>
                <li><a href="/#4" style={{ display: "block", padding: "8px 16px", color: "#333", textDecoration: "none" }} onClick={() => setIsOpen(false)}>Poids lourds</a></li>
                <li><a href="/#5" style={{ display: "block", padding: "8px 16px", color: "#333", textDecoration: "none" }} onClick={() => setIsOpen(false)}>Moto/scooter</a></li>
                <li><a href="/#6" style={{ display: "block", padding: "8px 16px", color: "#333", textDecoration: "none" }} onClick={() => setIsOpen(false)}>Agricole</a></li>
              </ul>
            )}
          </div>

          <Link to="/rendezvous">
            <button className="nav-link rdv-btn" aria-label="Prendre rendez-vous">
              <i className="ti ti-calendar-event" aria-hidden="true" />
              Rendez-vous
            </button>
          </Link>
        </div>

        {/* DROITE */}
        <div className="navbar-right">
          <Link to={auth ? "/account/profil" : "/account/login"} state={{ backgroundLocation: location }}>
            <button className="icon-btn" aria-label="Connexion">
              <i className="ti ti-user" aria-hidden="true" />
            </button>
          </Link>

          <Link to="/panier">
            <button className="icon-btn" aria-label="Panier — 3 articles">
              <i className="ti ti-shopping-cart" aria-hidden="true" />
              <span className="cart-badge" aria-hidden="true">{totalItems}</span>
            </button>
          </Link>

          <button
            className="icon-btn"
            aria-label="Menu principal"
            onClick={() => setIsopenSide(!isopenSide)}
          >
            <i className="ti ti-menu-2" aria-hidden="true" />
          </button>
        </div>
      </nav>

      {/* Sidebar droite (menu principal + historique) */}
      <Sidebar isOpen={isopenSide} onClose={() => setIsopenSide(false)} />

      <Outlet />
    </>
  );
}
