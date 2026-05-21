import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { 
  LayoutDashboard, 
  HardHat, 
  Users, 
  Store, 
  DollarSign, 
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Shield,
  Construction
} from 'lucide-react';
import './AppLayout.css';

const navItems = [
  { path: '/dashboard',            label: 'Admin Dashboard',     icon: LayoutDashboard },
  { path: '/projects',             label: 'Obras',                icon: Construction },
  { path: '/contractors',          label: 'Contratistas',         icon: HardHat },
  { path: '/users',                label: 'Usuarios',             icon: Users },
  { path: '/marketplace/listings', label: 'Moderación listings',  icon: Store },
  { path: '/finance/commissions',  label: 'Comisiones',           icon: DollarSign },
  { path: '/settings',             label: 'Configuración',        icon: Settings },
];

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className={`app-layout ${sidebarOpen ? 'sidebar-open' : 'sidebar-collapsed'}`}>
      <aside className="sidebar" style={{ borderRightColor: '#6366f1' }}>
        <div className="sidebar-header" style={{ borderBottomColor: '#6366f1' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
            <Shield size={20} color="#6366f1" style={{ flexShrink: 0 }} />
            {sidebarOpen && <span className="brand">Obras Admin</span>}
          </div>
          <button className="collapse-btn" onClick={() => setSidebarOpen(o => !o)}>
            {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link key={path} to={path} className={`nav-item ${location.pathname.startsWith(path) ? 'active' : ''}`} title={label}>
              <Icon size={18} style={{ flexShrink: 0 }} />
              {sidebarOpen && <span>{label}</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          {sidebarOpen && <span className="user-name">{user?.name ?? 'Super Admin'}</span>}
          <button className="logout-btn" onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '4px' }} title="Salir">
            <LogOut size={12} />
            {sidebarOpen && <span>Salir</span>}
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <h1 className="page-title">
            {(() => {
              const active = navItems.find(n => location.pathname.startsWith(n.path));
              if (active) {
                const Icon = active.icon;
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Icon size={20} color="#94a3b8" />
                    <span>{active.label}</span>
                  </div>
                );
              }
              return 'Admin Panel';
            })()}
          </h1>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};
