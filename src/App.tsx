import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/auth/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { CatalogPage } from './pages/catalog/CatalogPage';
import { InventoryPage } from './pages/inventory/InventoryPage';
import { ProcurementPage } from './pages/procurement/ProcurementPage';
import { SalesPage } from './pages/sales/SalesPage';
import { FinancePage } from './pages/finance/FinancePage';
import { CrmPage } from './pages/crm/CrmPage';
import { FieldForcePage } from './pages/fieldforce/FieldForcePage';
import { ReportsPage } from './pages/reports/ReportsPage';

const ProtectedLayout: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white text-sm font-medium">
        Connecting to Karishma Footwear ERP...
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <AppShell />;
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route path="/" element={<ProtectedLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="catalog" element={<CatalogPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="procurement" element={<ProcurementPage />} />
              <Route path="sales" element={<SalesPage />} />
              <Route path="finance" element={<FinancePage />} />
              <Route path="crm" element={<CrmPage />} />
              <Route path="fieldforce" element={<FieldForcePage />} />
              <Route path="reports" element={<ReportsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
