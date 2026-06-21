import React, { useState, createContext, useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Topbar from './components/Topbar';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import ConfirmModal from './components/ConfirmModal';
import Home from './views/Home';
import Pneus from './views/Pneus';
import Categories from './views/Categories';
import RendezVous from './views/RendezVous';
import Commandes from './views/Commandes';
import Utilisateurs from './views/Utilisateurs';
import './AdminDashboard.css';

const AdminUiContext = createContext();
export const useAdminUi = () => useContext(AdminUiContext);

export default function AdminDashboard() {
  // Initialisé à false pour un comportement mobile-first propre
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [confirm, setConfirm] = useState({ show: false, msg: '', cb: null });

  const showToast = (msg) => setToastMsg(msg);
  const triggerConfirm = (msg, cb) => setConfirm({ show: true, msg, cb });

  return (
    <AdminUiContext.Provider value={{ showToast, triggerConfirm }}>
      <div className="admin-dashboard-root">
        {/* Topbar contrôle l'ouverture/fermeture via le bouton burger */}
        <Topbar onToggleMenu={() => setSidebarOpen(!sidebarOpen)} />
        
        <div className="admin-body">
          {/* On passe les props pour piloter le tiroir coulissant et son overlay */}
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          
          <main className="admin-content">
            <Routes>
              <Route index element={<Home />} />
              <Route path="pneus/pneus" element={<Pneus />} />
              <Route path="categories" element={<Categories />} />
              <Route path="rendezvous" element={<RendezVous />} />
              <Route path="commandes" element={<Commandes />} />
              <Route path="utilisateurs" element={<Utilisateurs />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </main>
        </div>
        
        {/* Toasts de notification globaux */}
        {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg('')} />}
        
        {/* Modale de confirmation de suppression / action critique */}
        <ConfirmModal 
          show={confirm.show} 
          message={confirm.msg} 
          onCancel={() => setConfirm({ show: false, msg: '', cb: null })}
          onConfirm={() => { confirm.cb(); setConfirm({ show: false, msg: '', cb: null }); }}
        />
      </div>
    </AdminUiContext.Provider>
  );
}