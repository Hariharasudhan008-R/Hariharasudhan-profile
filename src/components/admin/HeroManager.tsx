import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Save } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import type { HeroData } from '../../types/portfolio';
import { useToast } from '../common/Toast';
import { AiWriteButton, Field, inputClass, MediaUploadField } from './AdminUI';

export function HeroManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();
  const [hero, setHero] = useState<HeroData>(data.hero);
  const [rolesText, setRolesText] = useState(data.hero.animatedRoles.join('\n'));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setHero(data.hero);
    setRolesText(data.hero.animatedRoles.join('\n'));
  }, [data.hero]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { updatedAt: _u, ...rest } = hero;
      const animatedRoles = rolesText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean)
        .slice(0, 10);
      await setDoc(doc(db, 'hero_content', 'main'), {
        ...rest,
        heading: rest.heading.trim().slice(0, 180),
        animatedRoles,
        updatedAt: serverTimestamp(),
      });
      await logActivity('update', 'hero', 'Updated hero headings, CTAs, and portrait');
      notify('Hero section updated live.', 'success');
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
          <h2 className="font-display text-lg font-semibold">Hero Section</h2>
          <p className="text-xs text-ink-muted">Control above-the-fold headline, rotating titles, portrait, and CTAs.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Hero'}
        </button>
      </div>

      <MediaUploadField
        label="Hero Portrait Image"
        url={hero.portraitUrl}
        mediaId={hero.portraitMediaId}
        onChange={({ url, mediaId }) => setHero((h) => ({ ...h, portraitUrl: url, portraitMediaId: mediaId }))}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Eyebrow Line">
          <input maxLength={120} value={hero.eyebrow} onChange={(e) => setHero((h) => ({ ...h, eyebrow: e.target.value }))} className={inputClass} />
        </Field>
        <Field label="Italic Accent Word (must match heading)">
          <input maxLength={60} value={hero.highlightWord} onChange={(e) => setHero((h) => ({ ...h, highlightWord: e.target.value }))} className={inputClass} />
        </Field>
      </div>

      <Field label="Main Heading">
        <input required maxLength={180} value={hero.heading} onChange={(e) => setHero((h) => ({ ...h, heading: e.target.value }))} className={inputClass} />
      </Field>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-ink-muted">Short Introduction</label>
          <AiWriteButton
            fieldType="hero_intro"
            currentText={hero.shortDescription}
            context={hero.heading}
            onApply={(text) => setHero((h) => ({ ...h, shortDescription: text }))}
          />
        </div>
        <textarea rows={3} maxLength={1000} value={hero.shortDescription} onChange={(e) => setHero((h) => ({ ...h, shortDescription: e.target.value }))} className={inputClass} />
      </div>

      <Field label="Animated Role Lines (one per line, up to 10)">
        <textarea rows={4} value={rolesText} onChange={(e) => setRolesText(e.target.value)} className={inputClass} />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Primary Button Label">
          <input maxLength={60} value={hero.primaryCtaLabel} onChange={(e) => setHero((h) => ({ ...h, primaryCtaLabel: e.target.value }))} className={inputClass} />
        </Field>
        <Field label="Primary Button URL">
          <input maxLength={300} value={hero.primaryCtaUrl} onChange={(e) => setHero((h) => ({ ...h, primaryCtaUrl: e.target.value }))} className={inputClass} />
        </Field>
        <Field label="Secondary Button Label">
          <input maxLength={60} value={hero.secondaryCtaLabel} onChange={(e) => setHero((h) => ({ ...h, secondaryCtaLabel: e.target.value }))} className={inputClass} />
        </Field>
        <Field label="Secondary Button URL">
          <input maxLength={300} value={hero.secondaryCtaUrl} onChange={(e) => setHero((h) => ({ ...h, secondaryCtaUrl: e.target.value }))} className={inputClass} />
        </Field>
      </div>

      <label className="flex items-center gap-3 pt-2 cursor-pointer">
        <input
          type="checkbox"
          checked={hero.animationsEnabled}
          onChange={(e) => setHero((h) => ({ ...h, animationsEnabled: e.target.checked }))}
          className="h-4 w-4 accent-[#f2b705]"
        />
        <span className="text-sm text-ink">Enable hero entrance &amp; role rotation animations</span>
      </label>
    </form>
  );
}
