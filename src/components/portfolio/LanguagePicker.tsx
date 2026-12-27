import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Languages, Search, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { LanguageMeta } from '../../lib/translations';

interface Props {
  variant?: 'header' | 'inline';
}

export function LanguagePicker({ variant = 'header' }: Props) {
  const { language, setLanguage, languages, currentMeta, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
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

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return languages;
    return languages.filter(
      (l) =>
        l.nativeName.toLowerCase().includes(q) ||
        l.englishName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q),
    );
  }, [languages, query]);

  const indianLangs = filteredLanguages.filter((l) => l.region === 'India');
  const globalLangs = filteredLanguages.filter((l) => l.region === 'Global');

  const handleSelect = (item: LanguageMeta) => {
    setLanguage(item.code);
    setOpen(false);
  };

  const renderGrid = (items: LanguageMeta[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
      {items.map((item) => {
        const active = item.code === language;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => handleSelect(item)}
            className={`text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
              active
                ? 'border-accent bg-accent/10 text-ink shadow-sm'
                : 'border-line bg-canvas text-ink-muted hover:text-ink hover:border-accent/40'
            }`}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink truncate">{item.nativeName}</p>
              <p className="text-[11px] text-ink-subtle truncate">
                {item.englishName}
                {item.dir === 'rtl' ? ' · RTL' : ''}
              </p>
            </div>
            {active ? (
              <Check className="h-4 w-4 text-accent shrink-0" />
            ) : (
              <span className="text-[10px] font-mono-tabular text-ink-subtle shrink-0 uppercase">
                {item.code}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Change language (current: ${currentMeta.englishName})`}
        title={`Translate (${currentMeta.nativeName})`}
        className={
          variant === 'header'
            ? 'inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-line text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface hover:border-accent/40 transition-colors whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-1.5 text-xs text-ink-subtle hover:text-ink transition-colors whitespace-nowrap'
        }
      >
        <Languages className="h-3.5 w-3.5 text-accent shrink-0" />
        <span>{currentMeta.shortLabel}</span>
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={t.langModalTitle}
            onClick={() => setOpen(false)}
          >
            <div
              className="fx-popup fx-card w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-line bg-surface text-ink shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 border-b border-line bg-surface/95 backdrop-blur-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Languages className="h-5 w-5 text-accent shrink-0" />
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold leading-tight truncate">
                      {t.langModalTitle}
                    </h2>
                    <p className="text-xs text-ink-muted truncate">{t.langModalSubtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg border border-line inline-flex items-center justify-center text-ink-muted hover:text-ink shrink-0"
                  aria-label={t.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-6">
                <div className="relative">
                  <Search className="h-4 w-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search Indian or Global languages (e.g. Tamil, Bengali, Japanese, French)..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-line bg-canvas/70 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-accent"
                  />
                </div>

                {indianLangs.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                      {t.langIndia} ({indianLangs.length})
                    </p>
                    {renderGrid(indianLangs)}
                  </div>
                )}

                {globalLangs.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                      {t.langGlobal} ({globalLangs.length})
                    </p>
                    {renderGrid(globalLangs)}
                  </div>
                )}

                {indianLangs.length === 0 && globalLangs.length === 0 && (
                  <p className="text-center text-sm text-ink-muted py-6">
                    No languages matched &ldquo;{query}&rdquo;.
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
