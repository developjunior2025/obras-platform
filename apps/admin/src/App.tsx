import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import { AppLayout } from './layouts/AppLayout';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ProjectsPage } from './pages/projects/ProjectsPage';
import { ContractorsPage } from './pages/contractors/ContractorsPage';
import { ModerationPage } from './pages/marketplace/ModerationPage';
import { CommissionsPage } from './pages/finance/CommissionsPage';
import { UsersPage } from './pages/users/UsersPage';
import { SettingsPage } from './pages/settings/SettingsPage';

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
          <Route path="/contractors" element={<LayoutWrapper><ContractorsPage /></LayoutWrapper>} />
          <Route path="/users" element={<LayoutWrapper><UsersPage /></LayoutWrapper>} />
          <Route path="/settings" element={<LayoutWrapper><SettingsPage /></LayoutWrapper>} />
          
          <Route path="/marketplace/listings" element={<LayoutWrapper><ModerationPage /></LayoutWrapper>} />
          <Route path="/finance/commissions" element={<LayoutWrapper><CommissionsPage /></LayoutWrapper>} />
          
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
