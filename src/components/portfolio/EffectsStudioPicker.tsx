import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Film, Layers, Play, RotateCcw, Sparkles, Type, Wand2, X } from 'lucide-react';
import {
  FONT_STYLES,
  MOTION_BACKDROPS,
  POPUP_EFFECTS,
  SCROLL_EFFECTS,
  STYLE_EFFECTS,
  TOTAL_EFFECT_COUNT,
} from '../../lib/effects';
import { useEffects } from '../../context/EffectsContext';

type Tab = 'scroll' | 'popup' | 'style' | 'fonts' | 'video';

export function EffectsStudioPicker() {
  const {
    config,
    setScrollEffect,
    setPopupEffect,
    setStyleEffect,
    setFontStyle,
    setMotionBackdrop,
    setScrollProgressBar,
    setAnimationsEnabled,
    resetEffects,
    replayScrollAnimations,
  } = useEffects();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('scroll');
  const [popupPreviewKey, setPopupPreviewKey] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs text-ink-subtle hover:text-ink transition-colors whitespace-nowrap"
        aria-label="Open animation, font, and video backdrop studio"
      >
        <Sparkles className="h-3.5 w-3.5 text-accent" />
        <span>Effects &amp; Fonts</span>
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Effects, Fonts & Animated Backdrops"
            onClick={() => setOpen(false)}
          >
            <div
              key={popupPreviewKey}
              className="fx-popup fx-card w-full max-w-4xl max-h-[88vh] my-auto rounded-2xl border border-line bg-surface flex flex-col overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-4 shrink-0">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  Effects, Fonts &amp; Motion Studio
                </h3>
                <p className="text-xs text-ink-muted">
                  {TOTAL_EFFECT_COUNT} effects, {FONT_STYLES.length} font styles, and {MOTION_BACKDROPS.length - 1} animated backgrounds. Saved automatically.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={resetEffects}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line text-xs font-medium text-ink-muted hover:text-ink transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg border border-line inline-flex items-center justify-center text-ink-muted hover:text-ink transition-colors"
                  aria-label="Close studio"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Category Tabs + Toggles */}
            <div className="px-5 py-3 border-b border-line/70 flex flex-wrap items-center justify-between gap-3 bg-surface-muted/40 shrink-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTab('scroll')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    tab === 'scroll' ? 'bg-accent text-accent-contrast font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Scroll ({SCROLL_EFFECTS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('popup')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    tab === 'popup' ? 'bg-accent text-accent-contrast font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Popup ({POPUP_EFFECTS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('style')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    tab === 'style' ? 'bg-accent text-accent-contrast font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Style ({STYLE_EFFECTS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('fonts')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    tab === 'fonts' ? 'bg-accent text-accent-contrast font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Type className="h-3.5 w-3.5" />
                  Fonts ({FONT_STYLES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('video')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    tab === 'video' ? 'bg-accent text-accent-contrast font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Film className="h-3.5 w-3.5" />
                  Motion BG ({MOTION_BACKDROPS.length - 1})
                </button>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-1.5 text-ink-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.scrollProgressBar}
                    onChange={(e) => setScrollProgressBar(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Scroll bar
                </label>
                <label className="inline-flex items-center gap-1.5 text-ink-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.animationsEnabled}
                    onChange={(e) => setAnimationsEnabled(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Motion on
                </label>
              </div>
            </div>

            <div className="p-5 overflow-auto space-y-4">
              {tab === 'scroll' && (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-ink-muted">
                      Choose how sections and cards animate into view while scrolling.
                    </p>
                    <button
                      type="button"
                      onClick={replayScrollAnimations}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
                    >
                      <Play className="h-3 w-3" />
                      Replay
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {SCROLL_EFFECTS.map((opt) => {
                      const active = config.scrollEffect === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setScrollEffect(opt.id)}
                          className={`text-left rounded-xl border p-3.5 transition-all space-y-1.5 ${
                            active
                              ? 'border-accent ring-1 ring-accent bg-surface-muted'
                              : 'border-line bg-canvas hover:border-ink/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-ink">{opt.name}</span>
                            {active && <Check className="h-4 w-4 text-accent shrink-0" />}
                          </div>
                          <p className="text-xs text-ink-muted">{opt.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'popup' && (
                <>
                  <p className="text-xs text-ink-muted">
                    Click any popup effect to preview it immediately on this modal.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {POPUP_EFFECTS.map((opt) => {
                      const active = config.popupEffect === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setPopupEffect(opt.id);
                            setPopupPreviewKey((k) => k + 1);
                          }}
                          className={`text-left rounded-xl border p-3.5 transition-all space-y-1.5 ${
                            active
                              ? 'border-accent ring-1 ring-accent bg-surface-muted'
                              : 'border-line bg-canvas hover:border-ink/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-ink">{opt.name}</span>
                            {active && <Check className="h-4 w-4 text-accent shrink-0" />}
                          </div>
                          <p className="text-xs text-ink-muted">{opt.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'style' && (
                <>
                  <p className="text-xs text-ink-muted">
                    Transform card borders, shadows, glass blur, and ambient grid styling site-wide.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {STYLE_EFFECTS.map((opt) => {
                      const active = config.styleEffect === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStyleEffect(opt.id)}
                          className={`text-left rounded-xl border p-3.5 transition-all space-y-1.5 ${
                            active
                              ? 'border-accent ring-1 ring-accent bg-surface-muted'
                              : 'border-line bg-canvas hover:border-ink/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-ink">{opt.name}</span>
                            {active && <Check className="h-4 w-4 text-accent shrink-0" />}
                          </div>
                          <p className="text-xs text-ink-muted">{opt.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'fonts' && (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-ink-muted">
                      Preview and switch between {FONT_STYLES.length} Google Font pairings instantly across headings and body text.
                    </p>
                    {config.fontStyleId && (
                      <button
                        type="button"
                        onClick={() => setFontStyle(null)}
                        className="text-xs text-ink-muted hover:text-ink underline"
                      >
                        Reset font
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {FONT_STYLES.map((f) => {
                      const active = config.fontStyleId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFontStyle(f.id)}
                          className={`text-left rounded-xl border p-4 transition-all space-y-1.5 ${
                            active
                              ? 'border-accent ring-1 ring-accent bg-surface-muted'
                              : 'border-line bg-canvas hover:border-ink/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-lg font-semibold text-ink leading-tight truncate"
                              style={{ fontFamily: f.display }}
                            >
                              Aa Bb {f.name.split(' ')[0]}
                            </span>
                            {active && <Check className="h-4 w-4 text-accent shrink-0" />}
                          </div>
                          <p className="text-xs font-medium text-ink">{f.name}</p>
                          <p className="text-[11px] text-ink-subtle" style={{ fontFamily: f.body }}>
                            {f.sample}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'video' && (
                <>
                  <p className="text-xs text-ink-muted">
                    Select a live 60fps animated motion backdrop rendered behind your portfolio. Adapts automatically to any anime or light/dark theme.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {MOTION_BACKDROPS.map((opt) => {
                      const active = config.motionBackdrop === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setMotionBackdrop(opt.id)}
                          className={`text-left rounded-xl border p-3.5 transition-all space-y-1.5 ${
                            active
                              ? 'border-accent ring-1 ring-accent bg-surface-muted'
                              : 'border-line bg-canvas hover:border-ink/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-ink">{opt.name}</span>
                            {active && <Check className="h-4 w-4 text-accent shrink-0" />}
                          </div>
                          <p className="text-xs text-ink-muted">{opt.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
