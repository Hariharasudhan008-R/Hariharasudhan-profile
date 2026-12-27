import React, { useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Check, Film, Layers, Palette, Play, RotateCcw, Save, Search, Sparkles, Type, Wand2 } from 'lucide-react';
import {
  FONT_STYLES,
  MOTION_BACKDROPS,
  POPUP_EFFECTS,
  SCROLL_EFFECTS,
  STYLE_EFFECTS,
} from '../../lib/effects';
import { ALL_THEMES, type AnimeTheme } from '../../lib/themes';
import { useEffects } from '../../context/EffectsContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { useToast } from '../common/Toast';

export type StudioSection = 'scroll' | 'popup' | 'style' | 'fonts' | 'video' | 'themes';

interface Props {
  section: StudioSection;
}

export function StudioEffectsManager({ section }: Props) {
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
  const { data, activeAnimeThemeId, setAnimeTheme } = usePortfolio();
  const { notify } = useToast();

  const [query, setQuery] = useState('');
  const [themeGroup, setThemeGroup] = useState<string>('all');
  const [savingTheme, setSavingTheme] = useState(false);

  const q = query.trim().toLowerCase();

  const filteredThemes = useMemo(() => {
    const base =
      themeGroup === 'all'
        ? ALL_THEMES
        : ALL_THEMES.filter((t) => t.series === themeGroup);
    if (!q) return base;
    return base.filter(
      (t) => t.name.toLowerCase().includes(q) || t.series.toLowerCase().includes(q),
    );
  }, [themeGroup, q]);

  const saveThemeAsDefault = async (theme: AnimeTheme) => {
    setSavingTheme(true);
    try {
      const { updatedAt: _u, ...rest } = data.settings;
      await setDoc(doc(db, 'website_settings', 'main'), {
        ...rest,
        primaryColor: theme.canvas,
        secondaryColor: theme.surface,
        accentColor: theme.accent,
        defaultTheme: theme.mode,
        updatedAt: serverTimestamp(),
      });
      await logActivity('update', 'website_settings', `Set default theme to ${theme.name} (${theme.series})`);
      notify(`Saved "${theme.name}" as default site theme.`, 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setSavingTheme(false);
    }
  };

  const sectionMeta: Record<StudioSection, { title: string; subtitle: string; icon: React.ReactNode }> = {
    scroll: {
      title: `Scroll Effects (${SCROLL_EFFECTS.length})`,
      subtitle: 'Choose how sections and cards animate into view while scrolling.',
      icon: <Wand2 className="h-5 w-5 text-accent" />,
    },
    popup: {
      title: `Popup Effects (${POPUP_EFFECTS.length})`,
      subtitle: 'Choose the entrance animation for modals, drawers, and popups.',
      icon: <Sparkles className="h-5 w-5 text-accent" />,
    },
    style: {
      title: `Style Effects (${STYLE_EFFECTS.length})`,
      subtitle: 'Choose the visual surface treatment (including Liquid Glass & anime styles).',
      icon: <Layers className="h-5 w-5 text-accent" />,
    },
    fonts: {
      title: `Fonts Studio (${FONT_STYLES.length})`,
      subtitle: 'Pick from 55 curated and anime-inspired Google Font pairings.',
      icon: <Type className="h-5 w-5 text-accent" />,
    },
    video: {
      title: `Motion Backgrounds (${MOTION_BACKDROPS.length})`,
      subtitle: 'Select a live 60fps HTML5 canvas animated backdrop from your favorite anime.',
      icon: <Film className="h-5 w-5 text-accent" />,
    },
    themes: {
      title: `Color Themes (${ALL_THEMES.length})`,
      subtitle: 'Preview any anime character palette live or save it as the site default.',
      icon: <Palette className="h-5 w-5 text-accent" />,
    },
  };

  const meta = sectionMeta[section];

  return (
    <div className="rounded-xl border border-line bg-surface p-6 space-y-6 fx-card liquid-glass">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-line">
        <div className="flex items-center gap-3 min-w-0">
          {meta.icon}
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold truncate">{meta.title}</h2>
            <p className="text-xs text-ink-muted">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {section !== 'themes' && (
            <>
              <label className="inline-flex items-center gap-1.5 text-xs text-ink-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.scrollProgressBar}
                  onChange={(e) => setScrollProgressBar(e.target.checked)}
                  className="accent-[var(--accent)] rounded"
                />
                Scroll bar
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-ink-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.animationsEnabled}
                  onChange={(e) => setAnimationsEnabled(e.target.checked)}
                  className="accent-[var(--accent)] rounded"
                />
                Motion on
              </label>
              {section === 'scroll' && (
                <button
                  type="button"
                  onClick={replayScrollAnimations}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
                >
                  <Play className="h-3.5 w-3.5 text-accent" />
                  Replay
                </button>
              )}
              <button
                type="button"
                onClick={resetEffects}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line text-xs font-medium text-ink-muted hover:text-ink transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </>
          )}
        </div>
      </div>

      {/* Search & Theme Group Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${meta.title.toLowerCase()}...`}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-line bg-canvas/70 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-accent"
          />
        </div>

        {section === 'themes' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'all', label: `All (${ALL_THEMES.length})` },
              { key: 'Solo Leveling', label: 'Solo Leveling' },
              { key: 'Naruto', label: 'Naruto' },
              { key: 'Black Clover', label: 'Black Clover' },
              { key: 'Jujutsu Kaisen', label: 'JJK' },
              { key: 'Death Note', label: 'Death Note' },
              { key: 'Attack on Titan', label: 'AOT' },
              { key: 'One Piece', label: 'One Piece' },
              { key: 'Demon Slayer', label: 'Demon Slayer' },
              { key: 'Drive Palettes', label: 'Drive Palettes (10)' },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setThemeGroup(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  themeGroup === key
                    ? 'bg-accent text-accent-contrast font-semibold'
                    : 'border border-line text-ink-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scroll Effects Grid */}
      {section === 'scroll' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SCROLL_EFFECTS.filter(
            (fx) => !q || fx.name.toLowerCase().includes(q) || fx.description.toLowerCase().includes(q),
          ).map((fx) => {
            const active = config.scrollEffect === fx.id;
            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => setScrollEffect(fx.id)}
                className={`text-left p-4 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  active ? 'border-accent bg-accent/10 text-ink' : 'border-line bg-canvas/60 text-ink-muted hover:text-ink hover:border-accent/40'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{fx.name}</p>
                  <p className="text-xs text-ink-subtle mt-0.5">{fx.description}</p>
                </div>
                {active && <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Popup Effects Grid */}
      {section === 'popup' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {POPUP_EFFECTS.filter(
            (fx) => !q || fx.name.toLowerCase().includes(q) || fx.description.toLowerCase().includes(q),
          ).map((fx) => {
            const active = config.popupEffect === fx.id;
            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => setPopupEffect(fx.id)}
                className={`text-left p-4 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  active ? 'border-accent bg-accent/10 text-ink' : 'border-line bg-canvas/60 text-ink-muted hover:text-ink hover:border-accent/40'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{fx.name}</p>
                  <p className="text-xs text-ink-subtle mt-0.5">{fx.description}</p>
                </div>
                {active && <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Style Effects Grid */}
      {section === 'style' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STYLE_EFFECTS.filter(
            (fx) => !q || fx.name.toLowerCase().includes(q) || fx.description.toLowerCase().includes(q),
          ).map((fx) => {
            const active = config.styleEffect === fx.id;
            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => setStyleEffect(fx.id)}
                className={`text-left p-4 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  active ? 'border-accent bg-accent/10 text-ink' : 'border-line bg-canvas/60 text-ink-muted hover:text-ink hover:border-accent/40'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{fx.name}</p>
                  <p className="text-xs text-ink-subtle mt-0.5">{fx.description}</p>
                </div>
                {active && <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Fonts Studio Grid */}
      {section === 'fonts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-ink-muted">Click any font style to preview live across the site.</span>
            {config.fontStyleId && (
              <button
                type="button"
                onClick={() => setFontStyle(null)}
                className="text-xs text-accent hover:underline"
              >
                Use Site Default Font
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FONT_STYLES.filter(
              (f) => !q || f.name.toLowerCase().includes(q) || f.sample.toLowerCase().includes(q),
            ).map((font) => {
              const active = config.fontStyleId === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => setFontStyle(font.id)}
                  className={`text-left p-4 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                    active ? 'border-accent bg-accent/10 text-ink' : 'border-line bg-canvas/60 text-ink-muted hover:text-ink hover:border-accent/40'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-ink truncate" style={{ fontFamily: font.display }}>
                      {font.name}
                    </p>
                    <p className="text-xs text-ink-subtle truncate mt-0.5" style={{ fontFamily: font.body }}>
                      {font.sample}
                    </p>
                  </div>
                  {active && <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Motion Backgrounds Grid */}
      {section === 'video' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MOTION_BACKDROPS.filter(
            (bg) => !q || bg.name.toLowerCase().includes(q) || bg.description.toLowerCase().includes(q),
          ).map((bg) => {
            const active = config.motionBackdrop === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => setMotionBackdrop(bg.id)}
                className={`text-left p-4 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  active ? 'border-accent bg-accent/10 text-ink' : 'border-line bg-canvas/60 text-ink-muted hover:text-ink hover:border-accent/40'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{bg.name}</p>
                  <p className="text-xs text-ink-subtle mt-0.5">{bg.description}</p>
                </div>
                {active && <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Color Themes Grid */}
      {section === 'themes' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredThemes.map((theme) => {
            const isLive = activeAnimeThemeId === theme.id;
            const isDefault =
              data.settings.accentColor?.toLowerCase() === theme.accent.toLowerCase() &&
              data.settings.primaryColor?.toLowerCase() === theme.canvas.toLowerCase();
            return (
              <div
                key={theme.id}
                className={`rounded-xl border p-3.5 transition-all space-y-3 ${
                  isLive || isDefault ? 'border-accent bg-accent/10' : 'border-line bg-canvas/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: theme.canvas }} />
                    <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: theme.surface }} />
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.accent }} />
                  </div>
                  <span className="text-[10px] font-mono-tabular uppercase text-ink-subtle">{theme.mode}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{theme.name}</p>
                  <p className="text-xs text-ink-subtle truncate">{theme.series}</p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAnimeTheme(isLive ? null : theme.id)}
                    className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      isLive
                        ? 'border-accent bg-accent text-accent-contrast'
                        : 'border-line text-ink-muted hover:text-ink'
                    }`}
                  >
                    {isLive ? 'Active Preview' : 'Preview'}
                  </button>
                  <button
                    type="button"
                    disabled={savingTheme}
                    onClick={() => saveThemeAsDefault(theme)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line text-xs font-medium text-ink hover:border-accent/50 transition-colors"
                    title="Save as site default"
                  >
                    <Save className="h-3 w-3 text-accent" />
                    {isDefault ? 'Default' : 'Set'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
