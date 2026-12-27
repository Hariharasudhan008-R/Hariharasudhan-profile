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
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import { ICON_KEY_OPTIONS, renderSkillIcon } from '../../lib/icons';
import type { SkillItem } from '../../types/portfolio';
import { useToast } from '../common/Toast';
import { ConfirmModal, Field, inputClass, MediaUploadField } from './AdminUI';

export function SkillsManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();
  const [draft, setDraft] = useState<Partial<SkillItem> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SkillItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = ['All', ...Array.from(new Set(data.skills.map((s) => s.category)))];
  const visible = categoryFilter === 'All' ? data.skills : data.skills.filter((s) => s.category === categoryFilter);

  const saveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft?.name?.trim() || !draft?.category?.trim()) {
      notify('Skill name and category are required.', 'error');
      return;
    }
    try {
      const payload = {
        name: draft.name.trim().slice(0, 80),
        category: draft.category.trim().slice(0, 80),
        iconKey: (draft.iconKey || 'code').slice(0, 60),
        iconMediaId: draft.iconMediaId || '',
        levelNote: (draft.levelNote || '').trim().slice(0, 60),
        order: typeof draft.order === 'number' ? draft.order : data.skills.length,
        enabled: draft.enabled ?? true,
        updatedAt: serverTimestamp(),
      };
      if (draft.id) {
        await setDoc(doc(db, 'skills', draft.id), payload);
        await logActivity('update', 'skills', `Updated skill: ${payload.name}`);
      } else {
        await addDoc(collection(db, 'skills'), payload);
        await logActivity('create', 'skills', `Added skill: ${payload.name}`);
      }
      setDraft(null);
      notify('Skill saved.', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const toggleEnabled = async (sk: SkillItem) => {
    try {
      await updateDoc(doc(db, 'skills', sk.id), { enabled: !sk.enabled, updatedAt: serverTimestamp() });
      notify(`${sk.name} ${sk.enabled ? 'hidden' : 'enabled'}`, 'info');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const move = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= data.skills.length) return;
    const a = data.skills[index];
    const b = data.skills[target];
    try {
      await updateDoc(doc(db, 'skills', a.id), { order: target, updatedAt: serverTimestamp() });
      await updateDoc(doc(db, 'skills', b.id), { order: index, updatedAt: serverTimestamp() });
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDoc(doc(db, 'skills', deleteTarget.id));
      await logActivity('delete', 'skills', `Deleted skill: ${deleteTarget.name}`);
      notify(`Deleted ${deleteTarget.name}`, 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface-muted border border-line">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                categoryFilter === cat ? 'bg-surface text-ink' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            setDraft({ name: '', category: 'Languages', iconKey: 'code', iconMediaId: '', levelNote: '', enabled: true, order: data.skills.length })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Skill
        </button>
      </div>

      {draft && (
        <form onSubmit={saveSkill} className="rounded-xl border border-line bg-surface p-6 space-y-4">
          <h3 className="text-sm font-semibold">{draft.id ? 'Edit Skill' : 'New Skill'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Field label="Skill Name">
              <input required maxLength={80} value={draft.name || ''} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="Category">
              <input required maxLength={80} list="skill-cats" value={draft.category || ''} onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))} className={inputClass} />
              <datalist id="skill-cats">
                <option value="Languages" />
                <option value="Frameworks" />
                <option value="Technologies" />
                <option value="Tools" />
              </datalist>
            </Field>
            <Field label="Icon Preset">
              <select value={draft.iconKey || 'code'} onChange={(e) => setDraft((d) => ({ ...d, iconKey: e.target.value }))} className={inputClass}>
                {ICON_KEY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Level Note">
              <input maxLength={60} value={draft.levelNote || ''} onChange={(e) => setDraft((d) => ({ ...d, levelNote: e.target.value }))} placeholder="Principal / Daily" className={inputClass} />
            </Field>
          </div>
          <MediaUploadField
            label="Custom Icon Upload (optional)"
            url=""
            mediaId={draft.iconMediaId || ''}
            onChange={({ mediaId }) => setDraft((d) => ({ ...d, iconMediaId: mediaId }))}
          />
          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs text-ink">
              <input type="checkbox" checked={draft.enabled ?? true} onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))} className="accent-[#f2b705]" />
              Visible on public portfolio
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setDraft(null)} className="px-4 py-2 rounded-lg border border-line text-xs text-ink-muted">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold">Save Skill</button>
            </div>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-line bg-surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-left text-xs text-ink-subtle">
            <tr>
              <th className="px-5 py-3 font-medium">Skill</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Note</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((sk) => {
              const globalIdx = data.skills.findIndex((x) => x.id === sk.id);
              return (
                <tr key={sk.id} className="hover:bg-surface-muted/40 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-accent">{renderSkillIcon(sk.iconKey, 'h-4 w-4')}</span>
                      <span className="font-medium text-ink">{sk.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-muted text-xs">{sk.category}</td>
                  <td className="px-4 py-3 text-ink-subtle text-xs">{sk.levelNote || '—'}</td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{sk.enabled ? 'Visible' : 'Hidden'}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button type="button" onClick={() => move(globalIdx, -1)} disabled={globalIdx === 0} className="p-1.5 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => move(globalIdx, 1)} disabled={globalIdx === data.skills.length - 1} className="p-1.5 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => toggleEnabled(sk)} className="p-1.5 text-ink-subtle hover:text-ink" aria-label="Toggle visibility">
                        {sk.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button type="button" onClick={() => setDraft(sk)} className="px-2.5 py-1 rounded border border-line text-xs text-ink-muted hover:text-ink">Edit</button>
                      <button type="button" onClick={() => setDeleteTarget(sk)} className="p-1.5 text-ink-subtle hover:text-rose-500" aria-label="Delete skill"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name || 'skill'}?`}
        description="This removes the skill immediately from your public website."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
