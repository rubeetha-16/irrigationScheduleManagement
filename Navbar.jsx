import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Bell, ShieldCheck, Leaf } from 'lucide-react';

export const Navbar = ({ title }) => {
  const { user } = useContext(AuthContext);

  return (
    <header className="top-navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ padding: '6px', background: 'var(--color-card-mint)', borderRadius: '8px', color: 'var(--color-primary)' }}>
          <Leaf size={20} />
        </div>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-text-dark)' }}>{title}</h1>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Irrigation Schedule & Water Management</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--color-card-mint)', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', color: 'var(--color-primary-hover)', fontWeight: 600 }}>
          <ShieldCheck size={14} />
          <span>MongoDB Atlas Connected</span>
        </div>
        <div style={{ position: 'relative', cursor: 'pointer', padding: '8px', borderRadius: '50%', background: 'var(--color-bg-subtle)' }}>
          <Bell size={18} color="var(--color-text-medium)" />
          <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', background: 'var(--color-primary)', borderRadius: '50%' }}></span>
        </div>
        <div style={{ borderLeft: '1px solid var(--color-border)', height: '24px', margin: '0 4px' }}></div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-dark)' }}>{user?.farmName || 'Green Farm'}</div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{user?.email}</div>
        </div>
      </div>
    </header>
  );
};
