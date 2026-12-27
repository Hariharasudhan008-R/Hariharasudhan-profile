import React, { useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import { ICON_KEY_OPTIONS, renderSkillIcon } from '../../lib/icons';
import type { ExpertiseItem } from '../../types/portfolio';
import { useToast } from '../common/Toast';
import { AiWriteButton, ConfirmModal, Field, inputClass } from './AdminUI';

export function ExpertiseManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();
  const [draft, setDraft] = useState<(Partial<ExpertiseItem> & { techText?: string }) | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExpertiseItem | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft?.title?.trim() || !draft?.description?.trim()) {
      notify('Title and description are required.', 'error');
      return;
    }
    try {
      const technologies = (draft.techText || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 15);
      const payload = {
        title: draft.title.trim().slice(0, 120),
        description: draft.description.trim().slice(0, 1200),
        iconKey: (draft.iconKey || 'server').slice(0, 60),
        technologies,
        order: typeof draft.order === 'number' ? draft.order : data.expertise.length,
        updatedAt: serverTimestamp(),
      };
      if (draft.id) {
        await setDoc(doc(db, 'expertise', draft.id), payload);
        await logActivity('update', 'expertise', `Updated expertise: ${payload.title}`);
      } else {
        await addDoc(collection(db, 'expertise'), payload);
        await logActivity('create', 'expertise', `Added expertise: ${payload.title}`);
      }
      setDraft(null);
      notify('Expertise card saved.', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const move = async (idx: number, delta: -1 | 1) => {
    const t = idx + delta;
    if (t < 0 || t >= data.expertise.length) return;
    try {
      await updateDoc(doc(db, 'expertise', data.expertise[idx].id), { order: t, updatedAt: serverTimestamp() });
      await updateDoc(doc(db, 'expertise', data.expertise[t].id), { order: idx, updatedAt: serverTimestamp() });
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDoc(doc(db, 'expertise', deleteTarget.id));
      await logActivity('delete', 'expertise', `Deleted expertise: ${deleteTarget.title}`);
      notify(`Deleted ${deleteTarget.title}`, 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-muted">{data.expertise.length} expertise cards</p>
        <button
          type="button"
          onClick={() => setDraft({ title: '', description: '', iconKey: 'server', techText: '', order: data.expertise.length })}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Expertise
        </button>
      </div>

      {draft && (
        <form onSubmit={save} className="rounded-xl border border-line bg-surface p-6 space-y-4">
          <h3 className="text-sm font-semibold">{draft.id ? 'Edit Expertise Card' : 'New Expertise Card'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Title">
              <input required maxLength={120} value={draft.title || ''} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="Icon">
              <select value={draft.iconKey || 'server'} onChange={(e) => setDraft((d) => ({ ...d, iconKey: e.target.value }))} className={inputClass}>
                {ICON_KEY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </Field>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-ink-muted">Description</label>
              <AiWriteButton
                fieldType="expertise"
                currentText={draft.description || ''}
                context={draft.title || ''}
                onApply={(text) => setDraft((d) => ({ ...d, description: text }))}
              />
            </div>
            <textarea required rows={3} maxLength={1200} value={draft.description || ''} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} className={inputClass} />
          </div>
          <Field label="Technologies (comma-separated)">
            <input value={draft.techText || ''} onChange={(e) => setDraft((d) => ({ ...d, techText: e.target.value }))} placeholder="Go, PostgreSQL, Redis, gRPC" className={inputClass} />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDraft(null)} className="px-4 py-2 rounded-lg border border-line text-xs text-ink-muted">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold">Save Card</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.expertise.map((item, idx) => (
          <div key={item.id} className="rounded-xl border border-line bg-surface p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-accent">{renderSkillIcon(item.iconKey, 'h-4 w-4')}</span>
                <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === data.expertise.length - 1} className="p-1 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setDraft({ ...item, techText: item.technologies.join(', ') })} className="px-2 py-1 rounded border border-line text-xs text-ink-muted hover:text-ink">Edit</button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="p-1 text-ink-subtle hover:text-rose-500" aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">{item.description}</p>
            <p className="text-[11px] font-mono-tabular text-ink-subtle">{item.technologies.join(' · ')}</p>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.title || 'card'}?`}
        description="This removes the expertise card immediately from the portfolio."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
