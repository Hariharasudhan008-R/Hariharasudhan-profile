import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortfolioProvider } from './context/PortfolioContext';
import { EffectsProvider } from './context/EffectsContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './components/common/Toast';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PublicPortfolio } from './components/portfolio/PublicPortfolio';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminLogin } from './components/admin/AdminLogin';
import { testConnection } from './lib/firebase';

function usePathname() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (to: string, replace = false) => {
    if (window.location.pathname === to) return;
    if (replace) window.history.replaceState({}, '', to);
    else window.history.pushState({}, '', to);
    setPath(to);
    window.scrollTo({ top: 0 });
  };

  return { path, navigate };
}

function AppRouter() {
  const { path, navigate } = usePathname();
  const { authReady, adminChecked, user, isAdmin } = useAuth();

  useEffect(() => {
    testConnection();
  }, []);

  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');

  useEffect(() => {
    if (!authReady || !adminChecked) return;
    if (path === '/admin/login' && user && isAdmin) {
      navigate('/admin', true);
    } else if (path === '/admin' && (!user || !isAdmin)) {
      navigate('/admin/login', true);
    }
  }, [authReady, adminChecked, user, isAdmin, path, navigate]);

  if (isAdminRoute) {
    if (!authReady || !adminChecked) {
      return (
        <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
          <p className="text-sm text-ink-muted">Checking session...</p>
        </div>
      );
    }
    if (!user || !isAdmin || path === '/admin/login') {
      return <AdminLogin onBackToPortfolio={() => navigate('/')} />;
    }
    return <AdminDashboard onViewSite={() => navigate('/')} />;
  }

  return <PublicPortfolio onNavigateAdmin={() => navigate('/admin')} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PortfolioProvider>
          <EffectsProvider>
            <LanguageProvider>
              <ToastProvider>
                <AppRouter />
              </ToastProvider>
            </LanguageProvider>
          </EffectsProvider>
        </PortfolioProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
