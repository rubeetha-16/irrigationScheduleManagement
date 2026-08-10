import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  MapPin,
  Sprout,
  CalendarDays,
  Calendar,
  History,
  Droplets,
  FileBarChart,
  User,
  LogOut,
  ShieldAlert,
} from 'lucide-react';

export const Sidebar = () => {
  const { logout, user } = useContext(AuthContext);
  const isAdmin = user?.role === 'admin';

  const farmerNavItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'My Lands', path: '/lands', icon: MapPin },
    { label: 'My Crops', path: '/crops', icon: Sprout },
    { label: 'My Schedules', path: '/schedules', icon: CalendarDays },
    { label: 'Calendar', path: '/calendar', icon: Calendar },
    { label: 'Irrigation History', path: '/history', icon: History },
    { label: 'Water Usage', path: '/analytics', icon: Droplets },
    { label: 'Reports', path: '/reports', icon: FileBarChart },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  const adminNavItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Farmers Directory', path: '/admin/farmers', icon: Users },
    { label: 'System Lands', path: '/lands', icon: MapPin },
    { label: 'Crops Catalog', path: '/crops', icon: Sprout },
    { label: 'Irrigation Schedules', path: '/schedules', icon: CalendarDays },
    { label: 'System Calendar', path: '/calendar', icon: Calendar },
    { label: 'Irrigation History', path: '/history', icon: History },
    { label: 'Water Analytics', path: '/analytics', icon: Droplets },
    { label: 'System Reports', path: '/reports', icon: FileBarChart },
    { label: 'Admin Profile', path: '/profile', icon: User },
  ];

  const navItems = isAdmin ? adminNavItems : farmerNavItems;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Droplets size={22} />
        </div>
        <div>
          <div className="sidebar-logo-text">HydroSchedule</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: '4px',
                background: isAdmin ? '#FEE2E2' : 'var(--color-card-mint)',
                color: isAdmin ? '#DC2626' : 'var(--color-primary-hover)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              {isAdmin ? 'Admin Portal' : 'Farmer Portal'}
            </span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              end={item.path === '/'}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', marginBottom: '8px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: isAdmin ? '#FEF2F2' : 'var(--color-card-mint)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isAdmin ? '#DC2626' : 'var(--color-primary)',
              fontWeight: 'bold',
            }}
          >
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-dark)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name || 'User'}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
              {isAdmin ? 'System Administrator' : user?.farmName || 'Farmer'}
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="sidebar-link"
          style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', color: '#DC2626' }}
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
