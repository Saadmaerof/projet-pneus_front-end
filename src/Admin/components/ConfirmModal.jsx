import React from 'react';

export default function ConfirmModal({ show, message, onConfirm, onCancel }) {
  return (
    <div className={`admin-modal-overlay ${show ? 'show' : ''}`}>
      <div className="admin-modal-content" style={{ maxWidth: '320px', textAlign: 'center' }}>
        <p style={{ fontSize: '12px', marginBottom: '14px' }}>{message}</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
          <button className="admin-btn-secondary" onClick={onCancel}>Annuler</button>
          <button className="admin-btn-d" onClick={onConfirm}>Confirmer</button>
        </div>
      </div>
    </div>
  );
}