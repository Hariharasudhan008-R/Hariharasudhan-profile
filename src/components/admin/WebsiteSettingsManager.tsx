import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Check, ChevronDown, Palette, Save, Type, X } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import type { FontPairing, ThemeMode, WebsiteSettingsData } from '../../types/portfolio';
import { useToast } from '../common/Toast';
import { ANIME_THEMES, CHARACTER_ANIME_THEMES, DEFAULT_THEMES } from '../../lib/themes';
import { AiWriteButton, Field, inputClass, MediaUploadField } from './AdminUI';

const FONT_PAIRING_OPTIONS: { id: FontPairing; label: string; sample: string }[] = [
  { id: 'editorial-grotesque', label: 'Bricolage Grotesque + DM Sans', sample: 'Editorial Grotesque' },
  { id: 'architectural-serif', label: 'Fraunces Serif + DM Sans', sample: 'Architectural Serif' },
  { id: 'modern-clean', label: 'DM Sans Minimal', sample: 'Modern Clean' },
  { id: 'tech-space', label: 'Space Grotesk + Inter', sample: 'Tech Modern' },
  { id: 'luxury-playfair', label: 'Playfair Display + Inter', sample: 'Luxury Editorial' },
  { id: 'cyber-orbitron', label: 'Orbitron + Space Grotesk', sample: 'Cyber Future' },
  { id: 'anime-chakra', label: 'Chakra Petch + Inter', sample: 'Anime Mecha' },
  { id: 'regal-cinzel', label: 'Cinzel + DM Sans', sample: 'Regal Cinema' },
  { id: 'startup-poppins', label: 'Poppins + Inter', sample: 'Startup Clean' },
  { id: 'swiss-manrope', label: 'Manrope + Inter', sample: 'Swiss Crisp' },
  { id: 'avant-syne', label: 'Syne + DM Sans', sample: 'Avant-Garde Bold' },
  { id: 'terminal-mono', label: 'JetBrains Mono + IBM Plex Sans', sample: 'Terminal Coder' },
  { id: 'futurist-unbounded', label: 'Unbounded + Space Grotesk', sample: 'Wide Futurist' },
];

export function WebsiteSettingsManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();
  const [settings, setSettings] = useState<WebsiteSettingsData>(data.settings);
  const [saving, setSaving] = useState(false);
  const [fontModalOpen, setFontModalOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);

  useEffect(() => {
    setSettings(data.settings);
  }, [data.settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { updatedAt: _u, ...rest } = settings;
      await setDoc(doc(db, 'website_settings', 'main'), {
        ...rest,
        siteTitle: rest.siteTitle.trim().slice(0, 140),
        brandWordmark: rest.brandWordmark.trim().slice(0, 60),
        updatedAt: serverTimestamp(),
      });
      await logActivity('update', 'website_settings', 'Updated website branding, theme colors, and SEO');
      notify('Website settings saved live.', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="rounded-xl border border-line bg-surface p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
        <div>
          <h2 className="font-display text-lg font-semibold">Website Settings &amp; Theme</h2>
          <p className="text-xs text-ink-muted">Customize branding, colors, typography, default dark/light mode, SEO, and footer text.</p>
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90">
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Website Title">
          <input required maxLength={140} value={settings.siteTitle} onChange={(e) => setSettings((s) => ({ ...s, siteTitle: e.target.value }))} className={inputClass} />
        </Field>
        <Field label="Header Brand Wordmark">
          <input required maxLength={60} value={settings.brandWordmark} onChange={(e) => setSettings((s) => ({ ...s, brandWordmark: e.target.value }))} className={inputClass} />
        </Field>
        <Field label={`Font Pairing (${FONT_PAIRING_OPTIONS.length})`}>
          <button
            type="button"
            onClick={() => setFontModalOpen(true)}
            className={`${inputClass} flex items-center justify-between gap-2 text-left`}
          >
            <span className="truncate">
              {FONT_PAIRING_OPTIONS.find((f) => f.id === settings.fontPairing)?.label || 'Bricolage Grotesque + DM Sans'}
            </span>
            <ChevronDown className="h-4 w-4 text-ink-subtle shrink-0" />
          </button>
        </Field>
        <Field label={`Default Theme (${ANIME_THEMES.length} anime presets)`}>
          <button
            type="button"
            onClick={() => setThemeModalOpen(true)}
            className={`${inputClass} flex items-center justify-between gap-2 text-left`}
          >
            <span className="inline-flex items-center gap-2 truncate">
              <span className="w-3 h-3 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: settings.accentColor || '#f2b705' }} />
              <span className="truncate">{settings.defaultTheme === 'light' ? 'Light Minimal' : 'Dark Editorial'}</span>
            </span>
            <ChevronDown className="h-4 w-4 text-ink-subtle shrink-0" />
          </button>
        </Field>
      </div>

      {fontModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Choose Font Pairing"
            onClick={() => setFontModalOpen(false)}
          >
            <div
              className="fx-popup fx-card liquid-glass w-full max-w-2xl max-h-[82vh] overflow-y-auto rounded-2xl border border-line bg-surface text-ink shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 border-b border-line bg-surface/90 backdrop-blur-md">
                <div className="flex items-center gap-2.5">
                  <Type className="h-5 w-5 text-accent" />
                  <div>
                    <h3 className="font-display text-base font-semibold">Choose Font Pairing ({FONT_PAIRING_OPTIONS.length})</h3>
                    <p className="text-xs text-ink-muted">Select default typography for your portfolio, then Save Settings.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFontModalOpen(false)}
                  className="w-8 h-8 rounded-lg border border-line inline-flex items-center justify-center text-ink-muted hover:text-ink"
                  aria-label="Close font pairing picker"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FONT_PAIRING_OPTIONS.map((opt) => {
                  const active = settings.fontPairing === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSettings((s) => ({ ...s, fontPairing: opt.id }));
                        setFontModalOpen(false);
                      }}
                      className={`text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        active ? 'border-accent bg-accent/10 text-ink' : 'border-line bg-canvas/60 text-ink-muted hover:text-ink hover:border-accent/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">{opt.sample}</p>
                        <p className="text-[11px] text-ink-subtle truncate">{opt.label}</p>
                      </div>
                      {active && <Check className="h-4 w-4 text-accent shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {themeModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Choose Default Theme"
            onClick={() => setThemeModalOpen(false)}
          >
            <div
              className="fx-popup fx-card liquid-glass w-full max-w-3xl max-h-[84vh] overflow-y-auto rounded-2xl border border-line bg-surface text-ink shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 border-b border-line bg-surface/90 backdrop-blur-md">
                <div className="flex items-center gap-2.5">
                  <Palette className="h-5 w-5 text-accent" />
                  <div>
                    <h3 className="font-display text-base font-semibold">Choose Default Anime Theme ({ANIME_THEMES.length} Presets)</h3>
                    <p className="text-xs text-ink-muted">Pick Dark/Light mode or any Default Theme preset, then Save Settings.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setThemeModalOpen(false)}
                  className="w-8 h-8 rounded-lg border border-line inline-flex items-center justify-center text-ink-muted hover:text-ink"
                  aria-label="Close default theme picker"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-5 space-y-5">
                <div className="grid grid-cols-2 gap-2.5">
                  {(['dark', 'light'] as ThemeMode[]).map((mode) => {
                    const active = settings.defaultTheme === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setSettings((s) => ({ ...s, defaultTheme: mode }));
                          setThemeModalOpen(false);
                        }}
                        className={`px-4 py-3 rounded-xl border text-left flex items-center justify-between ${
                          active ? 'border-accent bg-accent/10 text-ink' : 'border-line bg-canvas/60 text-ink-muted hover:text-ink'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-ink">{mode === 'dark' ? 'Dark Editorial' : 'Light Minimal'}</p>
                          <p className="text-[11px] text-ink-subtle">Base {mode} mode</p>
                        </div>
                        {active && <Check className="h-4 w-4 text-accent" />}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                  {ANIME_THEMES.map((theme) => {
                    const matches =
                      settings.accentColor?.toLowerCase() === theme.accent.toLowerCase() &&
                      settings.primaryColor?.toLowerCase() === theme.canvas.toLowerCase();
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                          setSettings((s) => ({
                            ...s,
                            primaryColor: theme.canvas,
                            secondaryColor: theme.surface,
                            accentColor: theme.accent,
                            defaultTheme: theme.mode,
                          }));
                          setThemeModalOpen(false);
                        }}
                        className={`text-left rounded-xl border p-2.5 transition-colors space-y-2 ${
                          matches ? 'border-accent bg-accent/10' : 'border-line bg-canvas/60 hover:border-ink/30'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <span className="w-3.5 h-3.5 rounded-full border border-white/15" style={{ backgroundColor: theme.canvas }} />
                          <span className="w-3.5 h-3.5 rounded-full border border-white/15" style={{ backgroundColor: theme.surface }} />
                          <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: theme.accent }} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-ink truncate">{theme.name}</p>
                          <p className="text-[11px] text-ink-subtle truncate">{theme.series}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Primary Canvas Color (Dark)">
          <div className="flex items-center gap-2">
            <input type="color" value={settings.primaryColor || '#050505'} onChange={(e) => setSettings((s) => ({ ...s, primaryColor: e.target.value }))} className="h-9 w-11 rounded border border-line bg-canvas cursor-pointer" />
            <input value={settings.primaryColor} onChange={(e) => setSettings((s) => ({ ...s, primaryColor: e.target.value }))} className={`${inputClass} font-mono-tabular`} />
          </div>
        </Field>
        <Field label="Secondary Surface Color (Dark)">
          <div className="flex items-center gap-2">
            <input type="color" value={settings.secondaryColor || '#0f0f12'} onChange={(e) => setSettings((s) => ({ ...s, secondaryColor: e.target.value }))} className="h-9 w-11 rounded border border-line bg-canvas cursor-pointer" />
            <input value={settings.secondaryColor} onChange={(e) => setSettings((s) => ({ ...s, secondaryColor: e.target.value }))} className={`${inputClass} font-mono-tabular`} />
          </div>
        </Field>
        <Field label="Accent Color">
          <div className="flex items-center gap-2">
            <input type="color" value={settings.accentColor || '#f2b705'} onChange={(e) => setSettings((s) => ({ ...s, accentColor: e.target.value }))} className="h-9 w-11 rounded border border-line bg-canvas cursor-pointer" />
            <input value={settings.accentColor} onChange={(e) => setSettings((s) => ({ ...s, accentColor: e.target.value }))} className={`${inputClass} font-mono-tabular`} />
          </div>
        </Field>
      </div>

      <div className="pt-4 border-t border-line space-y-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Anime Theme Presets ({ANIME_THEMES.length})</h3>
            <span className="text-xs text-ink-subtle">Click a preset, then Save Settings to set as default</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {ANIME_THEMES.map((theme) => {
              const matches =
                settings.accentColor?.toLowerCase() === theme.accent.toLowerCase() &&
                settings.primaryColor?.toLowerCase() === theme.canvas.toLowerCase();
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      primaryColor: theme.canvas,
                      secondaryColor: theme.surface,
                      accentColor: theme.accent,
                      defaultTheme: theme.mode,
                    }))
                  }
                  className={`text-left rounded-lg border p-2.5 transition-colors space-y-2 ${
                    matches ? 'border-accent bg-surface-muted' : 'border-line bg-canvas hover:border-ink/30'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span className="w-3.5 h-3.5 rounded-full border border-white/15" style={{ backgroundColor: theme.canvas }} />
                    <span className="w-3.5 h-3.5 rounded-full border border-white/15" style={{ backgroundColor: theme.surface }} />
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: theme.accent }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink truncate">{theme.series}</p>
                    <p className="text-[11px] text-ink-subtle truncate">{theme.name}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Character Power Presets ({CHARACTER_ANIME_THEMES.length})</h3>
            <span className="text-xs text-ink-subtle">Solo Leveling, Naruto &amp; Jujutsu Kaisen</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {CHARACTER_ANIME_THEMES.map((theme) => {
              const matches =
                settings.accentColor?.toLowerCase() === theme.accent.toLowerCase() &&
                settings.primaryColor?.toLowerCase() === theme.canvas.toLowerCase();
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      primaryColor: theme.canvas,
                      secondaryColor: theme.surface,
                      accentColor: theme.accent,
                      defaultTheme: theme.mode,
                    }))
                  }
                  className={`text-left rounded-lg border p-2.5 transition-colors space-y-2 ${
                    matches ? 'border-accent bg-surface-muted' : 'border-line bg-canvas hover:border-ink/30'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span className="w-3.5 h-3.5 rounded-full border border-white/15" style={{ backgroundColor: theme.canvas }} />
                    <span className="w-3.5 h-3.5 rounded-full border border-white/15" style={{ backgroundColor: theme.surface }} />
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: theme.accent }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink truncate">{theme.series}</p>
                    <p className="text-[11px] text-ink-subtle truncate">{theme.name}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <MediaUploadField
          label="Logo Image (optional)"
          url={settings.logoUrl}
          mediaId={settings.logoMediaId}
          onChange={({ url, mediaId }) => setSettings((s) => ({ ...s, logoUrl: url, logoMediaId: mediaId }))}
        />
        <Field label="Favicon URL">
          <input maxLength={500} value={settings.faviconUrl} onChange={(e) => setSettings((s) => ({ ...s, faviconUrl: e.target.value }))} placeholder="https://.../favicon.png" className={inputClass} />
        </Field>
      </div>

      <div className="pt-4 border-t border-line space-y-4">
        <h3 className="text-sm font-semibold">SEO &amp; Footer</h3>
        <Field label="SEO Title">
          <input maxLength={160} value={settings.seoTitle} onChange={(e) => setSettings((s) => ({ ...s, seoTitle: e.target.value }))} className={inputClass} />
        </Field>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-ink-muted">Meta Description</label>
            <AiWriteButton
              fieldType="seo_description"
              currentText={settings.metaDescription}
              context={`${data.profile.fullName} — ${data.profile.title}`}
              onApply={(text) => setSettings((s) => ({ ...s, metaDescription: text.slice(0, 320) }))}
            />
          </div>
          <textarea rows={2} maxLength={320} value={settings.metaDescription} onChange={(e) => setSettings((s) => ({ ...s, metaDescription: e.target.value }))} className={inputClass} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Footer Text">
            <input maxLength={300} value={settings.footerText} onChange={(e) => setSettings((s) => ({ ...s, footerText: e.target.value }))} className={inputClass} />
          </Field>
          <Field label="Copyright Text">
            <input maxLength={180} value={settings.copyrightText} onChange={(e) => setSettings((s) => ({ ...s, copyrightText: e.target.value }))} className={inputClass} />
          </Field>
        </div>
      </div>
    </form>
  );
}
