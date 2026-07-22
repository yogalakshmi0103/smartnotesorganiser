import React from 'react';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

const icons = {
  success: <CheckCircle size={18} style={{ color: 'var(--accent-emerald)' }} />,
  warning: <AlertTriangle size={18} style={{ color: 'var(--accent-amber)' }} />,
  error: <XCircle size={18} style={{ color: 'var(--accent-rose)' }} />,
};

const borderColors = {
  success: 'var(--accent-emerald)',
  warning: 'var(--accent-amber)',
  error: 'var(--accent-rose)',
};

export default function Toast({ message, type = 'success' }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '12px 20px',
      background: 'var(--bg-secondary)',
      borderLeft: `4px solid ${borderColors[type]}`,
      borderRadius: '8px',
      boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
      color: 'var(--text-main)',
      fontWeight: 500, fontSize: '0.9rem',
      animation: 'slideInRight 0.3s cubic-bezier(0.68,-0.55,0.265,1.55)',
      minWidth: '280px',
    }}>
      {icons[type]}
      <span>{message}</span>
    </div>
  );
}
