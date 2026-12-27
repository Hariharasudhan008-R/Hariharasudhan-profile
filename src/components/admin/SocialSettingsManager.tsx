import React, { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import { renderSocialIcon } from '../../lib/icons';
import type { SocialLinkItem } from '../../types/portfolio';
import { useToast } from '../common/Toast';
import { ConfirmModal, Field, inputClass } from './AdminUI';

const PLATFORMS = [
  { label: 'GitHub', iconKey: 'github' },
  { label: 'LinkedIn', iconKey: 'linkedin' },
  { label: 'X', iconKey: 'x' },
  { label: 'Bluesky', iconKey: 'bluesky' },
  { label: 'Reddit', iconKey: 'reddit' },
  { label: 'Email', iconKey: 'mail' },
  { label: 'Website', iconKey: 'globe' },
];

export function SocialSettingsManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();
  const [draft, setDraft] = useState<Partial<SocialLinkItem> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SocialLinkItem | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft?.platform?.trim() || !draft?.url?.trim()) {
      notify('Platform and URL are required.', 'error');
      return;
    }
    try {
      const payload = {
        platform: draft.platform.trim().slice(0, 60),
        label: (draft.label || draft.platform).trim().slice(0, 80),
        url: draft.url.trim().slice(0, 400),
        iconKey: (draft.iconKey || 'globe').slice(0, 60),
        order: typeof draft.order === 'number' ? draft.order : data.socialLinks.length,
        enabled: draft.enabled ?? true,
        updatedAt: serverTimestamp(),
      };
      if (draft.id) {
        await setDoc(doc(db, 'social_links', draft.id), payload);
        await logActivity('update', 'social_links', `Updated social link: ${payload.platform}`);
      } else {
        await addDoc(collection(db, 'social_links'), payload);
        await logActivity('create', 'social_links', `Added social link: ${payload.platform}`);
      }
      setDraft(null);
      notify('Social link saved.', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const move = async (idx: number, delta: -1 | 1) => {
    const t = idx + delta;
    if (t < 0 || t >= data.socialLinks.length) return;
    try {
      await updateDoc(doc(db, 'social_links', data.socialLinks[idx].id), { order: t, updatedAt: serverTimestamp() });
      await updateDoc(doc(db, 'social_links', data.socialLinks[t].id), { order: idx, updatedAt: serverTimestamp() });
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDoc(doc(db, 'social_links', deleteTarget.id));
      notify(`Removed ${deleteTarget.platform}`, 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-muted">Manage links shown in Hero, Contact, Mobile Menu, and Footer.</p>
        <button
          type="button"
          onClick={() => setDraft({ platform: 'GitHub', label: 'GitHub', url: 'https://', iconKey: 'github', enabled: true, order: data.socialLinks.length })}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Link
        </button>
      </div>

      {draft && (
        <form onSubmit={save} className="rounded-xl border border-line bg-surface p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Field label="Platform">
              <input required value={draft.platform || ''} onChange={(e) => setDraft((d) => ({ ...d, platform: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="Display Label">
              <input required value={draft.label || ''} onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="Icon">
              <select value={draft.iconKey || 'globe'} onChange={(e) => setDraft((d) => ({ ...d, iconKey: e.target.value }))} className={inputClass}>
                {PLATFORMS.map((p) => <option key={p.iconKey} value={p.iconKey}>{p.label}</option>)}
              </select>
            </Field>
            <Field label="Profile URL">
              <input required value={draft.url || ''} onChange={(e) => setDraft((d) => ({ ...d, url: e.target.value }))} placeholder="https://github.com/..." className={inputClass} />
            </Field>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-ink">
              <input type="checkbox" checked={draft.enabled ?? true} onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))} className="accent-[#f2b705]" />
              Visible on website
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setDraft(null)} className="px-4 py-2 rounded-lg border border-line text-xs text-ink-muted">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold">Save Link</button>
            </div>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-line bg-surface divide-y divide-line">
        {data.socialLinks.map((soc, idx) => (
          <div key={soc.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-accent shrink-0">{renderSocialIcon(soc.iconKey, 'h-4 w-4')}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink truncate">
                  {soc.label} {!soc.enabled && <span className="text-xs text-ink-subtle font-normal">(Hidden)</span>}
                </p>
                <p className="text-xs font-mono-tabular text-ink-subtle truncate">{soc.url}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1.5 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => move(idx, 1)} disabled={idx === data.socialLinks.length - 1} className="p-1.5 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => setDraft(soc)} className="px-2.5 py-1 rounded border border-line text-xs text-ink-muted hover:text-ink">Edit</button>
              <button type="button" onClick={() => setDeleteTarget(soc)} className="p-1.5 text-ink-subtle hover:text-rose-500" aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.label || 'link'}?`}
        description="This removes the social link from your portfolio."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
