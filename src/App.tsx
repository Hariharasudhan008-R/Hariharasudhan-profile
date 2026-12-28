import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortfolioProvider } from './context/PortfolioContext';
import { EffectsProvider } from './context/EffectsContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './components/common/Toast';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PublicPortfolio } from './components/portfolio/PublicPortfolio';
import { testConnection } from './lib/firebase';

const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminLogin = lazy(() =>
  import('./components/admin/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);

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

  // Disable copy, cut, paste, context menu, and text selection on the public site
  useEffect(() => {
    if (isAdminRoute) {
      document.body.classList.remove('no-copy');
      return;
    }
    document.body.classList.add('no-copy');
    const blockEvent = (e: Event) => {
      e.preventDefault();
    };
    const blockKeys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'v', 'a', 'u'].includes(e.key.toLowerCase())) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') {
          if (['c', 'x', 'v'].includes(e.key.toLowerCase())) {
            e.preventDefault();
          }
          return;
        }
        e.preventDefault();
      }
    };
    document.addEventListener('copy', blockEvent);
    document.addEventListener('cut', blockEvent);
    document.addEventListener('paste', blockEvent);
    document.addEventListener('contextmenu', blockEvent);
    document.addEventListener('keydown', blockKeys);
    return () => {
      document.body.classList.remove('no-copy');
      document.removeEventListener('copy', blockEvent);
      document.removeEventListener('cut', blockEvent);
      document.removeEventListener('paste', blockEvent);
      document.removeEventListener('contextmenu', blockEvent);
      document.removeEventListener('keydown', blockKeys);
    };
  }, [isAdminRoute]);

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
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
            <p className="text-sm text-ink-muted">Loading...</p>
          </div>
        }
      >
        {!user || !isAdmin || path === '/admin/login' ? (
          <AdminLogin onBackToPortfolio={() => navigate('/')} />
        ) : (
          <AdminDashboard onViewSite={() => navigate('/')} />
        )}
      </Suspense>
    );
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
