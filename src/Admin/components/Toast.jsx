import React, { useEffect } from 'react';

export default function Toast({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 2500);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div style={{
      position: 'fixed', bottom: '16px', right: '16px',
      background: '#111', color: '#fff', padding: '8px 14px',
      borderRadius: '6px', fontSize: '11px', zIndex: 200,
      boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
    }}>
      {message}
    </div>
  );
}