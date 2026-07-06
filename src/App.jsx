import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ToastProvider } from './components/ui/Toast';
import { Layout } from './components/Layout';
import { AuthPage } from './pages/AuthPage';
import { VehicleSetup } from './pages/VehicleSetup';
import { Dashboard } from './pages/Dashboard';
import { FuelLog } from './pages/FuelLog';
import { ServiceLog } from './pages/ServiceLog';
import { Expenses } from './pages/Expenses';
import { useVehicle } from './hooks/useVehicle';
import { Loader2 } from 'lucide-react';

function AppContent() {
  const { user, loading: authLoading } = useAuth();
  const { vehicle, loading: vehicleLoading } = useVehicle();

  // Loading state
  if (authLoading || (user && vehicleLoading)) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-grid-pattern">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="w-14 h-14 rounded-2xl gradient-accent flex items-center justify-center shadow-2xl shadow-accent/30">
            <span className="text-white font-black text-xl">M</span>
          </div>
          <Loader2 size={24} className="animate-spin text-accent" />
          <p className="text-sm text-text-muted">Loading your ride...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return <AuthPage />;
  }

  // No vehicle set up yet
  if (!vehicle) {
    return <VehicleSetup />;
  }

  // Main app
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/fuel" element={<FuelLog />} />
          <Route path="/service" element={<ServiceLog />} />
          <Route path="/expenses" element={<Expenses />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}
