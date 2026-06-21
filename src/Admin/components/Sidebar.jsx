import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Overlay (fond semi-transparent) : apparaît uniquement quand la sidebar est ouverte */}
      <div 
        className={`admin-sidebar-overlay ${isOpen ? 'show' : ''}`} 
        onClick={onClose}
      />

      {/* Barre de navigation latérale */}
      <nav className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span className="sidebar-meta-title">MENU</span>
        </div>
        
        <div className="sidebar-menu-list">
          {/* 1. Accueil */}
          <NavLink 
            to="/admin" 
            end 
            className={({ isActive }) => `admin-sitem ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            Accueil
          </NavLink>

          {/* 2. Catégories (Placé ici en deuxième position) */}
          <NavLink 
            to="/admin/categories" 
            className={({ isActive }) => `admin-sitem ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" rx="2" ry="2"></rect>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
              <circle cx="5.5" cy="18.5" r="2.5"></circle>
              <circle cx="18.5" cy="18.5" r="2.5"></circle>
            </svg>
            Catégories
          </NavLink>

          {/* 3. Pneus (Placé ici en troisième position) */}
          <NavLink 
            to="/admin/pneus/pneus" 
            className={({ isActive }) => `admin-sitem ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="6"></circle>
              <circle cx="12" cy="12" r="2"></circle>
            </svg>
            Pneus
          </NavLink>

          {/* 4. Rendez-vous */}
          <NavLink 
            to="/admin/rendezvous" 
            className={({ isActive }) => `admin-sitem ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            Rendez-vous
          </NavLink>

          {/* 5. Commandes */}
          <NavLink 
            to="/admin/commandes" 
            className={({ isActive }) => `admin-sitem ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            Commandes
          </NavLink>

          {/* 6. Utilisateurs */}
          <NavLink 
            to="/admin/utilisateurs" 
            className={({ isActive }) => `admin-sitem ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            Utilisateurs
          </NavLink>
        </div>
      </nav>
    </>
  );
}