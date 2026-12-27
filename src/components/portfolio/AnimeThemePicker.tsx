import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Palette, RotateCcw, Sparkles, X } from 'lucide-react';
import { ALL_THEMES, ANIME_THEMES, CHARACTER_ANIME_THEMES, DEFAULT_THEMES, getAnimeThemeById } from '../../lib/themes';
import { usePortfolio } from '../../context/PortfolioContext';

type ThemeTab = 'default' | 'anime' | 'characters';
type SeriesFilter = 'all' | 'Solo Leveling' | 'Naruto' | 'JJK';

export function AnimeThemePicker() {
  const { activeAnimeThemeId, setAnimeTheme } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<ThemeTab>('characters');
  const [seriesFilter, setSeriesFilter] = useState<SeriesFilter>('all');
  const current = getAnimeThemeById(activeAnimeThemeId);
  const themesToShow =
    tab === 'default'
      ? DEFAULT_THEMES
      : tab === 'anime'
        ? ANIME_THEMES
        : CHARACTER_ANIME_THEMES.filter((t) =>
            seriesFilter === 'all' ? true : t.series.startsWith(seriesFilter),
          );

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
        aria-label="Choose theme"
      >
        <Palette className="h-3.5 w-3.5 text-accent" />
        <span>{current ? current.name : `Themes (${ALL_THEMES.length})`}</span>
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Theme Picker"
            onClick={() => setOpen(false)}
          >
            <div
              className="fx-popup fx-card w-full max-w-4xl max-h-[85vh] my-auto rounded-2xl border border-line bg-surface flex flex-col overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-4 shrink-0">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">Color Themes</h3>
                <p className="text-xs text-ink-muted">
                  Pick from {DEFAULT_THEMES.length} default, {ANIME_THEMES.length} anime, and {CHARACTER_ANIME_THEMES.length} character-power themes ({ALL_THEMES.length} total).
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {activeAnimeThemeId && (
                  <button
                    type="button"
                    onClick={() => setAnimeTheme(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line text-xs font-medium text-ink-muted hover:text-ink transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg border border-line inline-flex items-center justify-center text-ink-muted hover:text-ink transition-colors"
                  aria-label="Close theme picker"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="px-5 py-3 border-b border-line/70 flex flex-wrap items-center justify-between gap-2 bg-surface-muted/40 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTab('characters')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    tab === 'characters' ? 'bg-accent text-accent-contrast font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Characters ({CHARACTER_ANIME_THEMES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('anime')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    tab === 'anime' ? 'bg-accent text-accent-contrast font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Anime ({ANIME_THEMES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('default')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    tab === 'default' ? 'bg-accent text-accent-contrast font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Palette className="h-3.5 w-3.5" />
                  Default ({DEFAULT_THEMES.length})
                </button>
              </div>
              {tab === 'characters' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'Solo Leveling', 'Naruto', 'JJK'] as SeriesFilter[]).map((sf) => (
                    <button
                      key={sf}
                      type="button"
                      onClick={() => setSeriesFilter(sf)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                        seriesFilter === sf
                          ? 'border-accent bg-accent/15 text-ink'
                          : 'border-line text-ink-subtle hover:text-ink'
                      }`}
                    >
                      {sf === 'all' ? 'All (30)' : sf}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 overflow-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {themesToShow.map((theme) => {
                const selected = activeAnimeThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setAnimeTheme(theme.id)}
                    className={`group text-left rounded-xl border p-3 transition-all flex flex-col gap-2.5 ${
                      selected
                        ? 'border-accent ring-1 ring-accent bg-surface-muted'
                        : 'border-line bg-canvas hover:border-ink/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-4 h-4 rounded-full border border-white/15 shrink-0"
                          style={{ backgroundColor: theme.canvas }}
                          title="Canvas"
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-white/15 shrink-0"
                          style={{ backgroundColor: theme.surface }}
                          title="Surface"
                        />
                        <span
                          className="w-4 h-4 rounded-full shrink-0"
                          style={{ backgroundColor: theme.accent }}
                          title="Accent"
                        />
                      </div>
                      {selected ? (
                        <Check className="h-4 w-4 text-accent shrink-0" />
                      ) : (
                        <span className="text-[10px] font-mono-tabular uppercase tracking-wide text-ink-subtle">
                          {theme.mode}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink leading-tight truncate">
                        {tab === 'default' ? theme.name : theme.series}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5 truncate">
                        {tab === 'default' ? theme.series : theme.name}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
