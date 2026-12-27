import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_EFFECTS_CONFIG,
  FONT_STYLES,
  MOTION_BACKDROPS,
  POPUP_EFFECTS,
  SCROLL_EFFECTS,
  STYLE_EFFECTS,
  type EffectsConfig,
  type FontStyleId,
  type MotionBackdropId,
  type PopupEffectId,
  type ScrollEffectId,
  type StyleEffectId,
} from '../lib/effects';

const STORAGE_KEY = 'portfolio_effects_config';

interface EffectsContextValue {
  config: EffectsConfig;
  setScrollEffect: (id: ScrollEffectId) => void;
  setPopupEffect: (id: PopupEffectId) => void;
  setStyleEffect: (id: StyleEffectId) => void;
  setFontStyle: (id: FontStyleId | null) => void;
  setMotionBackdrop: (id: MotionBackdropId) => void;
  setScrollProgressBar: (enabled: boolean) => void;
  setAnimationsEnabled: (enabled: boolean) => void;
  resetEffects: () => void;
  replayScrollAnimations: () => void;
}

const EffectsContext = createContext<EffectsContextValue | null>(null);

function loadStoredConfig(): EffectsConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_EFFECTS_CONFIG;
    const parsed = JSON.parse(raw) as Partial<EffectsConfig>;
    return {
      scrollEffect: SCROLL_EFFECTS.some((x) => x.id === parsed.scrollEffect)
        ? (parsed.scrollEffect as ScrollEffectId)
        : DEFAULT_EFFECTS_CONFIG.scrollEffect,
      popupEffect: POPUP_EFFECTS.some((x) => x.id === parsed.popupEffect)
        ? (parsed.popupEffect as PopupEffectId)
        : DEFAULT_EFFECTS_CONFIG.popupEffect,
      styleEffect: STYLE_EFFECTS.some((x) => x.id === parsed.styleEffect)
        ? (parsed.styleEffect as StyleEffectId)
        : DEFAULT_EFFECTS_CONFIG.styleEffect,
      fontStyleId: FONT_STYLES.some((x) => x.id === parsed.fontStyleId)
        ? (parsed.fontStyleId as FontStyleId)
        : null,
      motionBackdrop: MOTION_BACKDROPS.some((x) => x.id === parsed.motionBackdrop)
        ? (parsed.motionBackdrop as MotionBackdropId)
        : DEFAULT_EFFECTS_CONFIG.motionBackdrop,
      scrollProgressBar: parsed.scrollProgressBar ?? DEFAULT_EFFECTS_CONFIG.scrollProgressBar,
      animationsEnabled: parsed.animationsEnabled ?? DEFAULT_EFFECTS_CONFIG.animationsEnabled,
    };
  } catch {
    return DEFAULT_EFFECTS_CONFIG;
  }
}

export function EffectsProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<EffectsConfig>(loadStoredConfig);
  const [replayNonce, setReplayNonce] = useState(0);

  // Persist user preference
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config]);

  // Apply data attributes and optional font override onto <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.scrollFx = config.scrollEffect;
    root.dataset.popupFx = config.popupEffect;
    root.dataset.styleFx = config.styleEffect;
    root.dataset.motionBg = config.animationsEnabled ? config.motionBackdrop : 'none';
    root.dataset.fxEnabled = config.animationsEnabled ? 'true' : 'false';

    if (config.fontStyleId) {
      const font = FONT_STYLES.find((f) => f.id === config.fontStyleId);
      if (font) {
        root.dataset.customFont = font.id;
        root.style.setProperty('--font-display', font.display);
        root.style.setProperty('--font-body', font.body);
        root.style.setProperty('--font-mono', font.mono);
      }
    } else {
      delete root.dataset.customFont;
    }
  }, [config]);

  // Observe every .fx-reveal section/card as the user scrolls
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.fx-reveal'));
    if (nodes.length === 0) return;

    if (!config.animationsEnabled || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((el) => el.classList.add('fx-in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('fx-in');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
    );

    // Reveal items already above/inside viewport smoothly on mount or replay
    const vh = window.innerHeight || 800;
    nodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        requestAnimationFrame(() => el.classList.add('fx-in'));
      } else {
        observer.observe(el);
      }
    });

    // Also watch for newly mounted sections (e.g., tab or filter changes)
    const mo = new MutationObserver(() => {
      document.querySelectorAll<HTMLElement>('.fx-reveal:not(.fx-in)').forEach((el) => {
        observer.observe(el);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mo.disconnect();
    };
  }, [config.animationsEnabled, config.scrollEffect, replayNonce]);

  const replayScrollAnimations = useCallback(() => {
    const nodes = document.querySelectorAll<HTMLElement>('.fx-reveal');
    nodes.forEach((el) => el.classList.remove('fx-in'));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setReplayNonce((n) => n + 1));
    });
  }, []);

  return (
    <EffectsContext.Provider
      value={{
        config,
        setScrollEffect: (scrollEffect) => {
          setConfig((c) => ({ ...c, scrollEffect }));
          replayScrollAnimations();
        },
        setPopupEffect: (popupEffect) => setConfig((c) => ({ ...c, popupEffect })),
        setStyleEffect: (styleEffect) => setConfig((c) => ({ ...c, styleEffect })),
        setFontStyle: (fontStyleId) => {
          setConfig((c) => ({ ...c, fontStyleId }));
          if (!fontStyleId) {
            const root = document.documentElement;
            delete root.dataset.customFont;
            root.style.setProperty('--font-display', '"Bricolage Grotesque", sans-serif');
            root.style.setProperty('--font-body', '"DM Sans", sans-serif');
            root.style.setProperty('--font-mono', '"JetBrains Mono", monospace');
          }
        },
        setMotionBackdrop: (motionBackdrop) => setConfig((c) => ({ ...c, motionBackdrop })),
        setScrollProgressBar: (scrollProgressBar) => setConfig((c) => ({ ...c, scrollProgressBar })),
        setAnimationsEnabled: (animationsEnabled) => setConfig((c) => ({ ...c, animationsEnabled })),
        resetEffects: () => {
          setConfig(DEFAULT_EFFECTS_CONFIG);
          const root = document.documentElement;
          delete root.dataset.customFont;
          root.style.setProperty('--font-display', '"Bricolage Grotesque", sans-serif');
          root.style.setProperty('--font-body', '"DM Sans", sans-serif');
          root.style.setProperty('--font-mono', '"JetBrains Mono", monospace');
          replayScrollAnimations();
        },
        replayScrollAnimations,
      }}
    >
      {children}
    </EffectsContext.Provider>
  );
}

export function useEffects(): EffectsContextValue {
  const ctx = useContext(EffectsContext);
  if (!ctx) throw new Error('useEffects must be used inside EffectsProvider');
  return ctx;
}
