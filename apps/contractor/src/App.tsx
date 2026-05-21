import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import { AppLayout } from './layouts/AppLayout';
import './layouts/AppLayout.css';

// Pages — lazy loaded
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ProjectsPage } from './pages/projects/ProjectsPage';
import { ProjectDetailPage } from './pages/projects/ProjectDetailPage';
import { InvoicesPage } from './pages/accounting/InvoicesPage';
import { JournalEntriesPage } from './pages/accounting/JournalEntriesPage';
import { FinancialReportsPage } from './pages/accounting/FinancialReportsPage';
import { TreasuryPage } from './pages/treasury/TreasuryPage';
import { FiscalPage } from './pages/fiscal/FiscalPage';
import { ProductsPage } from './pages/products/ProductsPage';
import { ProductDetailPage } from './pages/products/ProductDetailPage';
import { PurchaseOrdersPage } from './pages/purchases/PurchaseOrdersPage';
import { TeamPage } from './pages/team/TeamPage';
import { MyStorePage } from './pages/my-store/MyStorePage';

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 1000 * 60 * 5, retry: 1 } } });

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  return isAuthenticated() ? <>{children}</> : <Navigate to="/login" replace />;
};

const LayoutWrapper = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute><AppLayout>{children}</AppLayout></ProtectedRoute>
);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<LayoutWrapper><DashboardPage /></LayoutWrapper>} />
          <Route path="/projects" element={<LayoutWrapper><ProjectsPage /></LayoutWrapper>} />
          <Route path="/projects/:id" element={<LayoutWrapper><ProjectDetailPage /></LayoutWrapper>} />
          <Route path="/accounting/invoices" element={<LayoutWrapper><InvoicesPage /></LayoutWrapper>} />
          <Route path="/accounting/journal" element={<LayoutWrapper><JournalEntriesPage /></LayoutWrapper>} />
          <Route path="/accounting/reports" element={<LayoutWrapper><FinancialReportsPage /></LayoutWrapper>} />
          <Route path="/treasury" element={<LayoutWrapper><TreasuryPage /></LayoutWrapper>} />
          <Route path="/fiscal" element={<LayoutWrapper><FiscalPage /></LayoutWrapper>} />
          <Route path="/products" element={<LayoutWrapper><ProductsPage /></LayoutWrapper>} />
          <Route path="/products/:id" element={<LayoutWrapper><ProductDetailPage /></LayoutWrapper>} />
          <Route path="/purchases/orders" element={<LayoutWrapper><PurchaseOrdersPage /></LayoutWrapper>} />
          <Route path="/my-store" element={<LayoutWrapper><MyStorePage /></LayoutWrapper>} />
          <Route path="/team" element={<LayoutWrapper><TeamPage /></LayoutWrapper>} />
          <Route path="/settings/roles" element={<LayoutWrapper><div className="card"><h2>⚙️ Roles y Permisos</h2><p style={{ color: 'var(--text-muted)', marginTop: 12 }}>Configuración de accesos de tu equipo.</p></div></LayoutWrapper>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
