import React, { useState } from 'react';
import { Lock, Menu, X } from 'lucide-react';
import type { SectionSettingItem, SocialLinkItem, WebsiteSettingsData } from '../../types/portfolio';
import { renderSocialIcon } from '../../lib/icons';
import { useLanguage } from '../../context/LanguageContext';
import { LanguagePicker } from './LanguagePicker';

interface Props {
  settings: WebsiteSettingsData;
  visibleSections: SectionSettingItem[];
  socialLinks: SocialLinkItem[];
  onNavigateAdmin: () => void;
  isPreview?: boolean;
}

export function PortfolioHeader({ settings, visibleSections, socialLinks, onNavigateAdmin, isPreview = false }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t, translateSectionLabel } = useLanguage();

  // Desktop center nav strictly keeps up to 5 concise single-line links
  const desktopLinks = visibleSections
    .filter((s) => s.key !== 'hero' && s.key !== 'contact')
    .slice(0, 5);

  const allLinks = visibleSections.filter((s) => s.key !== 'contact');

  const scrollTo = (key: string) => {
    setMobileOpen(false);
    const id = key === 'hero' ? 'home' : key;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`${isPreview ? 'relative' : 'sticky top-0 z-40'} border-b border-line/80 bg-canvas/90 backdrop-blur-md`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollTo('hero');
          }}
          className="font-display text-lg font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          {settings.brandWordmark}
        </a>

        {/* Zone 2: Concise single-line section links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-ink-muted">
          {desktopLinks.map((sec) => (
            <a
              key={sec.key}
              href={`#${sec.key}`}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(sec.key);
              }}
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-ink hover:after:w-full after:transition-all"
            >
              {translateSectionLabel(sec.key, sec.label)}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Admin Login + Contact (+ mobile menu trigger) */}
        <div className="flex items-center gap-2 shrink-0">
          {!isPreview && <LanguagePicker variant="header" />}
          {!isPreview && (
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-line text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface transition-colors whitespace-nowrap shrink-0"
              aria-label={t.admin}
            >
              <Lock className="h-3.5 w-3.5" />
              {t.admin}
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            {t.contact}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-line text-ink hover:bg-surface transition-colors"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-line bg-surface px-6 py-5 animate-soft-rise">
          <nav className="flex flex-col gap-1">
            {allLinks.map((sec) => (
              <a
                key={sec.key}
                href={`#${sec.key === 'hero' ? 'home' : sec.key}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(sec.key);
                }}
                className="py-2.5 text-sm font-medium text-ink-muted hover:text-ink border-b border-line/50 last:border-b-0"
              >
                {translateSectionLabel(sec.key, sec.label)}
              </a>
            ))}
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="mt-3 w-full py-2.5 rounded-lg bg-accent text-accent-contrast text-sm font-semibold"
            >
              {t.contact}
            </button>
          </nav>

          <div className="mt-5 pt-4 border-t border-line flex items-center justify-between">
            <div className="flex items-center gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={link.label}
                  className="text-ink-muted hover:text-ink transition-colors p-1"
                >
                  {renderSocialIcon(link.iconKey, 'h-4 w-4')}
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateAdmin();
              }}
              className="text-xs font-medium text-ink-subtle hover:text-ink"
            >
              {t.adminCms}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
