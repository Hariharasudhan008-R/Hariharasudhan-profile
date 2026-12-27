import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth, googleProvider, AUTHORIZED_ADMIN_EMAIL, isFirebaseConfigured } from '../lib/firebase';

const ADMIN_SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const ADMIN_LAST_ACTIVE_KEY = 'portfolio_admin_last_active';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecked: boolean;
  remainingMinutes: number;
  sessionLocked: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);
  const [remainingMinutes, setRemainingMinutes] = useState(30);
  const [sessionLocked, setSessionLocked] = useState(false);
  const lastWriteRef = useRef(0);

  const clearLastActive = useCallback(() => {
    try {
      window.localStorage.removeItem(ADMIN_LAST_ACTIVE_KEY);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const signOut = useCallback(async () => {
    clearLastActive();
    if (!isFirebaseConfigured || !auth) return;
    await firebaseSignOut(auth);
  }, [clearLastActive]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setUser(null);
      setAuthReady(true);
      setIsAdmin(false);
      setAdminChecked(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      const allowed = Boolean(
        nextUser && nextUser.emailVerified && nextUser.email === AUTHORIZED_ADMIN_EMAIL,
      );
      setIsAdmin(allowed);
      setAdminChecked(true);

      if (allowed) {
        try {
          const saved = Number(window.localStorage.getItem(ADMIN_LAST_ACTIVE_KEY) || '0');
          if (saved > 0 && Date.now() - saved >= ADMIN_SESSION_TIMEOUT_MS) {
            setSessionLocked(true);
            clearLastActive();
            firebaseSignOut(auth).catch(() => {});
            return;
          }
          window.localStorage.setItem(ADMIN_LAST_ACTIVE_KEY, String(Date.now()));
          setRemainingMinutes(30);
          setSessionLocked(false);
        } catch {
          // Ignore storage failures
        }
      }
    });
    return unsub;
  }, [clearLastActive]);

  // 30-minute inactivity auto-lock for Admin Panel
  useEffect(() => {
    if (!isAdmin) return;

    const touchActivity = () => {
      const now = Date.now();
      if (now - lastWriteRef.current < 15_000) return;
      lastWriteRef.current = now;
      try {
        window.localStorage.setItem(ADMIN_LAST_ACTIVE_KEY, String(now));
      } catch {
        // Ignore storage failures
      }
      setRemainingMinutes(30);
    };

    const checkExpiry = () => {
      try {
        const saved = Number(window.localStorage.getItem(ADMIN_LAST_ACTIVE_KEY) || '0');
        if (!saved) {
          window.localStorage.setItem(ADMIN_LAST_ACTIVE_KEY, String(Date.now()));
          setRemainingMinutes(30);
          return;
        }
        const elapsed = Date.now() - saved;
        if (elapsed >= ADMIN_SESSION_TIMEOUT_MS) {
          setSessionLocked(true);
          signOut().catch(() => {});
          return;
        }
        const minsLeft = Math.max(1, Math.ceil((ADMIN_SESSION_TIMEOUT_MS - elapsed) / 60_000));
        setRemainingMinutes(minsLeft);
      } catch {
        // Ignore storage failures
      }
    };

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'click',
    ];
    events.forEach((ev) => window.addEventListener(ev, touchActivity, { passive: true }));
    document.addEventListener('visibilitychange', checkExpiry);
    const timer = window.setInterval(checkExpiry, 15_000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, touchActivity));
      document.removeEventListener('visibilitychange', checkExpiry);
      window.clearInterval(timer);
    };
  }, [isAdmin, signOut]);

  const signInWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured. Add VITE_FIREBASE_* environment variables in Vercel or .env.');
    }
    setSessionLocked(false);
    try {
      window.localStorage.setItem(ADMIN_LAST_ACTIVE_KEY, String(Date.now()));
    } catch {
      // Ignore storage failures
    }
    await signInWithPopup(auth, googleProvider);
  };

  const getIdToken = async () => {
    if (!isFirebaseConfigured || !auth?.currentUser) return null;
    return auth.currentUser.getIdToken();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminChecked,
        remainingMinutes,
        sessionLocked,
        signInWithGoogle,
        signOut,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
