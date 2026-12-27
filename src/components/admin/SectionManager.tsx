import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { ArrowDown, ArrowUp, Eye, EyeOff, Save, X } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import type { SectionBgStyle, SectionSettingItem } from '../../types/portfolio';
import { PublicPortfolio } from '../portfolio/PublicPortfolio';
import { useToast } from '../common/Toast';
import { Field, inputClass, MediaUploadField } from './AdminUI';

export function SectionManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();
  const [draftSections, setDraftSections] = useState<SectionSettingItem[]>(data.sections);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraftSections([...data.sections].sort((a, b) => a.order - b.order));
  }, [data.sections]);

  const move = (idx: number, delta: -1 | 1) => {
    const t = idx + delta;
    if (t < 0 || t >= draftSections.length) return;
    const copy = [...draftSections];
    const tmp = copy[idx];
    copy[idx] = copy[t];
    copy[t] = tmp;
    setDraftSections(copy.map((s, i) => ({ ...s, order: i })));
  };

  const updateField = <K extends keyof SectionSettingItem>(key: string, field: K, value: SectionSettingItem[K]) => {
    setDraftSections((prev) => prev.map((s) => (s.key === key ? { ...s, [field]: value } : s)));
  };

  const publishAll = async () => {
    setSaving(true);
    try {
      const batch = writeBatch(db);
      draftSections.forEach((sec, idx) => {
        const { updatedAt: _u, ...rest } = sec;
        batch.set(doc(db, 'section_settings', sec.key), {
          ...rest,
          order: idx,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      await logActivity('publish', 'section_settings', 'Published updated section visibility, order, and styling');
      notify('Frontend section layout published live!', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Frontend Section Management</h2>
          <p className="text-xs text-ink-muted">Show, hide, reorder, edit headings, change backgrounds, and preview before publishing.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-line bg-surface-muted text-xs font-medium text-ink hover:bg-canvas whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview Changes
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={publishAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Publishing...' : 'Publish Layout'}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface divide-y divide-line">
        {draftSections.map((sec, idx) => {
          const isOpen = expandedKey === sec.key;
          return (
            <div key={sec.key} className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-xs text-ink-subtle w-6">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {sec.label}
                      {!sec.visible && <span className="ml-2 text-xs font-normal text-ink-subtle">(Hidden)</span>}
                    </p>
                    <p className="text-xs text-ink-subtle">
                      {sec.heading || 'Default heading'} · Background: {sec.backgroundStyle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateField(sec.key, 'visible', !sec.visible)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs transition-colors ${
                      sec.visible ? 'border-line text-ink' : 'border-line text-ink-subtle'
                    }`}
                  >
                    {sec.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {sec.visible ? 'Visible' : 'Hidden'}
                  </button>
                  <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1.5 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move section up"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => move(idx, 1)} disabled={idx === draftSections.length - 1} className="p-1.5 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move section down"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button
                    type="button"
                    onClick={() => setExpandedKey(isOpen ? null : sec.key)}
                    className="px-3 py-1.5 rounded-md border border-line text-xs text-ink-muted hover:text-ink"
                  >
                    {isOpen ? 'Close' : 'Customize'}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="p-4 rounded-xl border border-line bg-canvas space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Field label="Navigation Label">
                      <input maxLength={60} value={sec.label} onChange={(e) => updateField(sec.key, 'label', e.target.value)} className={inputClass} />
                    </Field>
                    <Field label="Section Heading">
                      <input maxLength={160} value={sec.heading} onChange={(e) => updateField(sec.key, 'heading', e.target.value)} className={inputClass} />
                    </Field>
                    <Field label="Background Style">
                      <select
                        value={sec.backgroundStyle}
                        onChange={(e) => updateField(sec.key, 'backgroundStyle', e.target.value as SectionBgStyle)}
                        className={inputClass}
                      >
                        <option value="canvas">Primary Canvas</option>
                        <option value="surface">Elevated Surface</option>
                        <option value="subtle-grid">Architectural Grid</option>
                        <option value="image">Background Image</option>
                      </select>
                    </Field>
                  </div>
                  <Field label="Section Description">
                    <textarea rows={2} maxLength={600} value={sec.description} onChange={(e) => updateField(sec.key, 'description', e.target.value)} className={inputClass} />
                  </Field>
                  {sec.backgroundStyle === 'image' && (
                    <MediaUploadField
                      label="Section Background Image"
                      url={sec.backgroundImageUrl}
                      mediaId={sec.backgroundMediaId}
                      onChange={({ url, mediaId }) => {
                        updateField(sec.key, 'backgroundImageUrl', url);
                        updateField(sec.key, 'backgroundMediaId', mediaId);
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Live Preview Modal before publishing */}
      {previewOpen && (
        <div className="fixed inset-0 z-[60] bg-black/85 flex flex-col">
          <div className="px-6 py-3 border-b border-line bg-surface flex items-center justify-between gap-4 shrink-0">
            <span className="text-sm font-semibold text-ink">Draft Layout Preview (unpublished changes shown)</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPreviewOpen(false);
                  publishAll();
                }}
                className="px-4 py-1.5 rounded-lg bg-accent text-accent-contrast text-xs font-semibold"
              >
                Publish Live
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="w-8 h-8 rounded-lg border border-line inline-flex items-center justify-center text-ink-muted hover:text-ink"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto bg-canvas">
            <PublicPortfolio
              onNavigateAdmin={() => setPreviewOpen(false)}
              overrideData={{ ...data, sections: draftSections }}
              isPreview
            />
          </div>
        </div>
      )}
    </div>
  );
}
