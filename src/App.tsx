import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { MainLayout } from '@/components/layout';
import { useAppStore } from '@/stores/useAppStore';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

// Page imports (lazy loaded)
import { Suspense, lazy } from 'react';

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const VendasPage = lazy(() => import('@/features/vendas/VendasPage'));
const CaixaPage = lazy(() => import('@/features/caixa/CaixaPage'));
const AbastecimentoPage = lazy(() => import('@/features/bombas/AbastecimentoPage'));
const ProdutosPage = lazy(() => import('@/features/estoque/ProdutosPage'));
const EstoquePage = lazy(() => import('@/features/estoque/EstoquePage'));
const ClientesPage = lazy(() => import('@/features/clientes/ClientesPage'));
const FiscalPage = lazy(() => import('@/features/fiscal/FiscalPage'));
const TefPage = lazy(() => import('@/features/tef/TefPage'));
const RelatoriosPage = lazy(() => import('@/features/relatorios/RelatoriosPage'));
const ConfiguracoesPage = lazy(() => import('@/features/configuracoes/ConfiguracoesPage'));
const LoginPage = lazy(() => import('@/features/auth/LoginPage'));

// Loading fallback
function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
        <p className="text-gray-500 dark:text-gray-400">Carregando...</p>
      </div>
    </div>
  );
}

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAppStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppContent() {
  const { theme, checkOnlineStatus } = useAppStore();

  // Initialize keyboard shortcuts
  useKeyboardShortcuts();

  // Check online status periodically
  useEffect(() => {
    checkOnlineStatus();
    const interval = setInterval(checkOnlineStatus, 30000);
    return () => clearInterval(interval);
  }, [checkOnlineStatus]);

  // Apply theme
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={
          <Suspense fallback={<PageLoader />}>
            <LoginPage />
          </Suspense>
        }
      />

      {/* Protected routes */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/vendas" element={<VendasPage />} />
                  <Route path="/caixa" element={<CaixaPage />} />
                  <Route path="/abastecimento" element={<AbastecimentoPage />} />
                  <Route path="/produtos" element={<ProdutosPage />} />
                  <Route path="/estoque" element={<EstoquePage />} />
                  <Route path="/clientes" element={<ClientesPage />} />
                  <Route path="/fiscal" element={<FiscalPage />} />
                  <Route path="/tef" element={<TefPage />} />
                  <Route path="/relatorios" element={<RelatoriosPage />} />
                  <Route path="/configuracoes" element={<ConfiguracoesPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </MainLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
