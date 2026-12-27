import React, { useState } from 'react';
import { ArrowLeft, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Props {
  onBackToPortfolio: () => void;
}

export function AdminLogin({ onBackToPortfolio }: Props) {
  const { user, isAdmin, sessionLocked, signInWithGoogle, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const handleLogin = async () => {
    setErr('');
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Google sign-in failed or was cancelled.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 space-y-6">
        {user && !isAdmin ? (
          <>
            <div className="w-11 h-11 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-semibold tracking-tight">Access Denied</h1>
              <p className="text-sm text-ink-muted leading-relaxed">
                Signed in as <span className="text-ink font-medium">{user.email}</span>. This CMS is restricted to the authorized administrator account.
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={signOut}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-muted border border-line text-sm font-medium text-ink hover:bg-canvas transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
              <button
                type="button"
                onClick={onBackToPortfolio}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Return to Portfolio
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="w-11 h-11 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-semibold tracking-tight">Admin Login</h1>
              <p className="text-sm text-ink-muted leading-relaxed">
                Single-admin access only. Sign in with your verified administrator Google account to manage your portfolio, media, messages, and themes.
              </p>
            </div>

            {(err || sessionLocked) && (
              <p className="text-xs text-rose-500 p-3 rounded-lg border border-rose-500/30 bg-rose-500/5">
                {err || 'Admin session automatically locked after 30 minutes of inactivity. Please sign in again.'}
              </p>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleLogin}
              className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 rounded-lg bg-accent text-accent-contrast text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {busy ? 'Signing in...' : 'Continue with Google'}
            </button>

            <div className="pt-2 border-t border-line flex items-center justify-between text-xs text-ink-subtle">
              <span>Single admin · No public sign-up</span>
              <button
                type="button"
                onClick={onBackToPortfolio}
                className="inline-flex items-center gap-1 text-ink-muted hover:text-ink transition-colors"
              >
                <ArrowLeft className="h-3 w-3" />
                Back to site
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
