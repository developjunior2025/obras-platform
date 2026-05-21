import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { NotificationCenter } from '../components/NotificationCenter';
import {
  LayoutDashboard,
  Construction,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Landmark,
  Receipt,
  ShoppingCart,
  Package,
  ShoppingBag,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Zap
} from 'lucide-react';
import './AppLayout.css';

const navItems = [
  { path: '/dashboard',              label: 'Dashboard',             icon: LayoutDashboard },
  { path: '/projects',               label: 'Obras',                 icon: Construction },
  { path: '/accounting/invoices',    label: 'Ingresos',              icon: TrendingUp },
  { path: '/accounting/journal',     label: 'Egresos',               icon: TrendingDown },
  { path: '/accounting/reports',     label: 'Reportes Financieros',  icon: BarChart3 },
  { path: '/treasury',               label: 'Tesorería',             icon: Landmark },
  { path: '/fiscal',                 label: 'Fiscal / CFDI',         icon: Receipt },
  { path: '/purchases/orders',       label: 'Compras',               icon: ShoppingCart },
  { path: '/products',               label: 'Catálogo',              icon: Package },
  { path: '/my-store',               label: 'Mi Tienda',             icon: ShoppingBag },
  { path: '/team',                   label: 'Equipo',                icon: Users },
  { path: '/settings/roles',         label: 'Roles y Permisos',      icon: Settings },
];

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className={`app-layout ${sidebarOpen ? 'sidebar-open' : 'sidebar-collapsed'}`}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
            <Zap size={20} color="#eab308" fill="#eab308" style={{ flexShrink: 0 }} />
            {sidebarOpen && <span className="brand">Obras</span>}
          </div>
          <button className="collapse-btn" onClick={() => setSidebarOpen(o => !o)}>
            {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={`nav-item ${location.pathname.startsWith(path) ? 'active' : ''}`}
              title={label}
            >
              <Icon size={18} style={{ flexShrink: 0 }} />
              {sidebarOpen && <span>{label}</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          {sidebarOpen && <span className="user-name">{user?.name ?? 'Usuario'}</span>}
          <button className="logout-btn" onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '4px' }} title="Salir">
            <LogOut size={12} />
            {sidebarOpen && <span>Salir</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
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
              return 'Obras Platform';
            })()}
          </h1>
          <NotificationCenter userId={user?.id ?? 0} apiBaseUrl={import.meta.env.VITE_API_URL || 'http://localhost:3000'} />
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};
