import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="bnch-footer">
      <div className="footer-container">
        
        {/* Colonne 1 : Marque, Description et Réseaux Sociaux */}
        <div className="footer-col footer-col--brand">
          <div className="footer-logo">
            <span className="footer-logo-dot">☉</span>
            <span className="footer-logo-text">BNCH</span>
          </div>
          <p className="footer-brand-desc">
            Pneus et services pour tous types de véhicules : vente, montage, équilibrage, réparation et entretien.
          </p>
          <div className="footer-socials">
            <a href="#facebook" aria-label="Facebook" className="social-icon">
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.8z"/></svg>
            </a>
            <a href="#instagram" aria-label="Instagram" className="social-icon">
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
            </a>
            <a href="#whatsapp" aria-label="WhatsApp" className="social-icon">
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.713-1.455L0 24zm6.79-3.952c1.6.95 3.14 1.451 4.793 1.453 5.405 0 9.805-4.381 9.808-9.76a9.664 9.664 0 00-2.828-6.905A9.725 9.725 0 0012.008 2.04c-5.408 0-9.81 4.382-9.813 9.761-.002 1.81.499 3.579 1.448 5.11L2.671 21.33l4.176-1.282z"/></svg>
            </a>
          </div>
        </div>

        {/* Colonne 2 : Catégories */}
        <div className="footer-col">
          <h4 className="footer-title">Catégories</h4>
          <ul className="footer-links">
            <li><Link to="/categorie/tourisme">Tourisme</Link></li>
            <li><Link to="/categorie/suv-4x4">SUV / 4x4</Link></li>
            <li><Link to="/categorie/utilitaire">Utilitaire léger</Link></li>
            <li><Link to="/categorie/poids-lourds">Poids lourds</Link></li>
            <li><Link to="/categorie/moto">Moto / scooter</Link></li>
            <li><Link to="/categorie/agricole">Agricole</Link></li>
          </ul>
        </div>

        {/* Colonne 3 : Services */}
        <div className="footer-col">
          <h4 className="footer-title">Services</h4>
          <ul className="footer-links">
            <li><a href="#montage">Montage & équilibrage</a></li>
            <li><a href="#reparation">Réparation & entretien</a></li>
            <li><a href="#permutation">Permutation saisonnière</a></li>
            <li><a href="#alignement">Alignement</a></li>
            <li><a href="#conseil">Conseil expert</a></li>
          </ul>
        </div>

        {/* Colonne 4 : Entreprise */}
        <div className="footer-col">
          <h4 className="footer-title">Entreprise</h4>
          <ul className="footer-links">
            <li><Link to="/a-propos">À propos</Link></li>
            <li><Link to="/centres">Nos centres</Link></li>
            <li><Link to="/rendez-vous">Prendre rendez-vous</Link></li>
            <li><Link to="/marques">Marques disponibles</Link></li>
            <li><Link to="/mentions-legales">Mentions légales</Link></li>
          </ul>
        </div>

        {/* Colonne 5 : Contacts */}
        <div className="footer-col">
          <h4 className="footer-title">Contact</h4>
          <ul className="footer-contact-list">
            <li>
              <span className="contact-icon">📍</span>
              <span>123 Rue de l'Industrie, Settat</span>
            </li>
            <li>
              <span className="contact-icon">📞</span>
              <span>0X XX XX XX XX</span>
            </li>
            <li>
              <span className="contact-icon">✉️</span>
              <a href="mailto:contact@bnch.ma">contact@bnch.ma</a>
            </li>
            <li>
              <span className="contact-icon">🕒</span>
              <span>Lun-Sam 8h-18h</span>
            </li>
          </ul>
        </div>

      </div>

      {/* Barre de Copyright Basse */}
      <div className="footer-bottom">
        <div className="footer-bottom-container">
          <span className="copyright-text">© 2026 BNCH. Tous droits réservés.</span>
          <div className="footer-legal-links">
            <Link to="/confidentialite">Confidentialité</Link>
            <Link to="/cgv">CGV</Link>
            <Link to="/mentions-legales">Mentions légales</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}