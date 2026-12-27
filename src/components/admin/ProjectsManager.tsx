import React, { useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { ArrowDown, ArrowUp, Plus, Search, Star, Trash2 } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import type { ProjectItem, ProjectStatus } from '../../types/portfolio';
import { SmartImage } from '../common/SmartImage';
import { useToast } from '../common/Toast';
import { AiWriteButton, ConfirmModal, Field, inputClass, MediaUploadField } from './AdminUI';

interface ProjectDraft extends Partial<ProjectItem> {
  tagsText?: string;
}

function slugify(val: string): string {
  const cleaned = val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return cleaned || `project-${Date.now()}`;
}

export function ProjectsManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [draft, setDraft] = useState<ProjectDraft | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [saving, setSaving] = useState(false);

  // Screenshot add form inside editing project
  const [shotUrl, setShotUrl] = useState('');
  const [shotMediaId, setShotMediaId] = useState('');
  const [shotCaption, setShotCaption] = useState('');

  const filtered = useMemo(() => {
    return data.projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [data.projects, search, statusFilter]);

  const startNew = () => {
    setDraft({
      title: '',
      slug: '',
      summary: '',
      description: '',
      category: 'Full-Stack Web',
      coverUrl: '',
      coverMediaId: '',
      tagsText: '',
      githubUrl: '',
      liveUrl: '',
      year: String(new Date().getFullYear()),
      role: 'Lead Engineer',
      impactMetric: '',
      featured: false,
      status: 'draft',
      order: data.projects.length,
    });
  };

  const syncGalleryStatus = async (projectId: string, nextStatus: ProjectStatus) => {
    const shots = data.projectImages.filter((i) => i.projectId === projectId);
    if (shots.length === 0) return;
    const batch = writeBatch(db);
    shots.forEach((s) => {
      batch.update(doc(db, 'project_images', s.id), {
        projectStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  };

  const saveProject = async (e: React.FormEvent, forcedStatus?: ProjectStatus) => {
    e.preventDefault();
    if (!draft?.title?.trim() || !draft?.category?.trim()) {
      notify('Project title and category are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const status: ProjectStatus = forcedStatus ?? (draft.status || 'draft');
      const tags = (draft.tagsText || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 12);
      const baseSlug = slugify(draft.slug?.trim() || draft.title);
      const basePayload = {
        title: draft.title.trim().slice(0, 140),
        slug: baseSlug,
        summary: (draft.summary || '').trim().slice(0, 400),
        description: (draft.description || '').trim().slice(0, 6000),
        category: draft.category.trim().slice(0, 80),
        coverUrl: (draft.coverUrl || '').trim().slice(0, 500),
        coverMediaId: draft.coverMediaId || '',
        tags,
        githubUrl: (draft.githubUrl || '').trim().slice(0, 400),
        liveUrl: (draft.liveUrl || '').trim().slice(0, 400),
        year: (draft.year || '').trim().slice(0, 16),
        role: (draft.role || '').trim().slice(0, 100),
        impactMetric: (draft.impactMetric || '').trim().slice(0, 160),
        featured: Boolean(draft.featured),
        status,
        order: typeof draft.order === 'number' ? draft.order : data.projects.length,
        updatedAt: serverTimestamp(),
      };

      if (draft.id) {
        await updateDoc(doc(db, 'projects', draft.id), basePayload);
        await syncGalleryStatus(draft.id, status);
        await logActivity('update', 'projects', `${status === 'published' ? 'Published' : 'Updated'} project: ${basePayload.title}`);
        notify(`Saved "${basePayload.title}" (${status}).`, 'success');
      } else {
        await addDoc(collection(db, 'projects'), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        await logActivity('create', 'projects', `Created project: ${basePayload.title} (${status})`);
        notify(`Created "${basePayload.title}" (${status}).`, 'success');
      }
      setDraft(null);
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: ProjectItem) => {
    const next: ProjectStatus = p.status === 'published' ? 'draft' : 'published';
    try {
      await updateDoc(doc(db, 'projects', p.id), { status: next, updatedAt: serverTimestamp() });
      await syncGalleryStatus(p.id, next);
      await logActivity('update', 'projects', `${next === 'published' ? 'Published' : 'Unpublished'} ${p.title}`);
      notify(`"${p.title}" is now ${next}.`, 'info');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const toggleFeatured = async (p: ProjectItem) => {
    try {
      await updateDoc(doc(db, 'projects', p.id), { featured: !p.featured, updatedAt: serverTimestamp() });
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const move = async (idx: number, delta: -1 | 1) => {
    const t = idx + delta;
    if (t < 0 || t >= data.projects.length) return;
    try {
      await updateDoc(doc(db, 'projects', data.projects[idx].id), { order: t, updatedAt: serverTimestamp() });
      await updateDoc(doc(db, 'projects', data.projects[t].id), { order: idx, updatedAt: serverTimestamp() });
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const addScreenshot = async () => {
    if (!draft?.id || (!shotUrl.trim() && !shotMediaId)) {
      notify('Save the project first, then upload or paste a screenshot URL.', 'error');
      return;
    }
    try {
      const existing = data.projectImages.filter((i) => i.projectId === draft.id);
      await addDoc(collection(db, 'project_images'), {
        projectId: draft.id,
        projectStatus: draft.status || 'draft',
        url: shotUrl.trim().slice(0, 500),
        mediaId: shotMediaId,
        caption: shotCaption.trim().slice(0, 240),
        order: existing.length,
        updatedAt: serverTimestamp(),
      });
      setShotUrl('');
      setShotMediaId('');
      setShotCaption('');
      notify('Screenshot added to gallery.', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const removeScreenshot = async (imgId: string) => {
    try {
      await deleteDoc(doc(db, 'project_images', imgId));
      notify('Screenshot removed.', 'info');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const shots = data.projectImages.filter((i) => i.projectId === deleteTarget.id);
      for (const s of shots) {
        await deleteDoc(doc(db, 'project_images', s.id));
      }
      await deleteDoc(doc(db, 'projects', deleteTarget.id));
      await logActivity('delete', 'projects', `Deleted project: ${deleteTarget.title}`);
      notify(`Deleted "${deleteTarget.title}".`, 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const editingGallery = draft?.id ? data.projectImages.filter((i) => i.projectId === draft.id) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="pl-9 pr-3 py-2 rounded-lg border border-line bg-surface text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40 w-56"
            />
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-muted border border-line">
            {(['all', 'published', 'draft'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                  statusFilter === st ? 'bg-surface text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          New Project
        </button>
      </div>

      {draft && (
        <form onSubmit={(e) => saveProject(e)} className="rounded-xl border border-line bg-surface p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
            <h3 className="font-display text-lg font-semibold">
              {draft.id ? `Edit: ${draft.title}` : 'Create New Project'}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setDraft(null)} className="px-3.5 py-2 rounded-lg border border-line text-xs text-ink-muted hover:text-ink">
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={(e) => saveProject(e, 'draft')}
                className="px-3.5 py-2 rounded-lg border border-line bg-surface-muted text-xs font-medium text-ink hover:bg-canvas"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={(e) => saveProject(e, 'published')}
                className="px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90"
              >
                {saving ? 'Saving...' : 'Publish'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Project Title">
              <input
                required
                maxLength={140}
                value={draft.title || ''}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                className={inputClass}
              />
            </Field>
            <Field label="Category">
              <input
                required
                maxLength={80}
                list="proj-cats"
                value={draft.category || ''}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                className={inputClass}
              />
              <datalist id="proj-cats">
                <option value="Full-Stack Web" />
                <option value="Distributed Systems" />
                <option value="Fintech & API" />
                <option value="Mobile & Design" />
              </datalist>
            </Field>
            <Field label="Year">
              <input maxLength={16} value={draft.year || ''} onChange={(e) => setDraft((d) => ({ ...d, year: e.target.value }))} className={`${inputClass} font-mono-tabular`} />
            </Field>
            <Field label="Role">
              <input maxLength={100} value={draft.role || ''} onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="Impact Metric" hint="Short outcome line">
              <input maxLength={160} value={draft.impactMetric || ''} onChange={(e) => setDraft((d) => ({ ...d, impactMetric: e.target.value }))} placeholder="44% faster MTTR · 1.8B events/day" className={inputClass} />
            </Field>
            <Field label="URL Slug">
              <input maxLength={140} value={draft.slug || ''} onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))} placeholder="auto-generated from title" className={`${inputClass} font-mono-tabular`} />
            </Field>
          </div>

          <MediaUploadField
            label="Cover Image"
            url={draft.coverUrl || ''}
            mediaId={draft.coverMediaId || ''}
            onChange={({ url, mediaId }) => setDraft((d) => ({ ...d, coverUrl: url, coverMediaId: mediaId }))}
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-ink-muted">Short Summary</label>
              <AiWriteButton
                fieldType="project_summary"
                currentText={draft.summary || ''}
                context={`${draft.title || ''} (${draft.category || ''})`}
                onApply={(text) => setDraft((d) => ({ ...d, summary: text }))}
              />
            </div>
            <textarea rows={2} maxLength={400} value={draft.summary || ''} onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))} className={inputClass} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-ink-muted">Full Case Study Description</label>
              <AiWriteButton
                fieldType="project_description"
                currentText={draft.description || ''}
                context={`${draft.title || ''} | Stack: ${draft.tagsText || ''} | Impact: ${draft.impactMetric || ''}`}
                onApply={(text) => setDraft((d) => ({ ...d, description: text }))}
              />
            </div>
            <textarea rows={5} maxLength={6000} value={draft.description || ''} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} className={inputClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Tech Tags (comma-separated)">
              <input value={draft.tagsText || ''} onChange={(e) => setDraft((d) => ({ ...d, tagsText: e.target.value }))} placeholder="React, TypeScript, Go, Postgres" className={inputClass} />
            </Field>
            <Field label="GitHub URL">
              <input type="url" maxLength={400} value={draft.githubUrl || ''} onChange={(e) => setDraft((d) => ({ ...d, githubUrl: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="Live Demo URL">
              <input type="url" maxLength={400} value={draft.liveUrl || ''} onChange={(e) => setDraft((d) => ({ ...d, liveUrl: e.target.value }))} className={inputClass} />
            </Field>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(draft.featured)}
              onChange={(e) => setDraft((d) => ({ ...d, featured: e.target.checked }))}
              className="accent-[#f2b705]"
            />
            Mark as featured project
          </label>

          {/* Multi-Screenshot Gallery Manager */}
          {draft.id && (
            <div className="pt-5 border-t border-line space-y-4">
              <h4 className="text-xs font-semibold text-ink">Additional Project Screenshots ({editingGallery.length})</h4>
              {editingGallery.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {editingGallery.map((img) => (
                    <div key={img.id} className="rounded-lg border border-line overflow-hidden bg-canvas">
                      <div className="aspect-[16/10] overflow-hidden">
                        <SmartImage src={img.url} mediaId={img.mediaId} alt={img.caption || 'Screenshot'} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-2 flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                        <span className="truncate">{img.caption || 'Screenshot'}</span>
                        <button type="button" onClick={() => removeScreenshot(img.id)} className="text-ink-subtle hover:text-rose-500 shrink-0" aria-label="Remove screenshot">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="p-4 rounded-lg border border-line bg-canvas space-y-3">
                <MediaUploadField
                  label="Upload Screenshot or Paste URL"
                  url={shotUrl}
                  mediaId={shotMediaId}
                  onChange={({ url, mediaId }) => {
                    setShotUrl(url);
                    setShotMediaId(mediaId);
                  }}
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={shotCaption}
                    onChange={(e) => setShotCaption(e.target.value)}
                    placeholder="Caption describing this screenshot..."
                    className={`${inputClass} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={addScreenshot}
                    className="px-4 py-2 rounded-lg border border-line bg-surface-muted text-xs font-medium text-ink hover:bg-surface whitespace-nowrap"
                  >
                    Add Screenshot
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>
      )}

      {/* Projects Table */}
      <div className="rounded-xl border border-line bg-surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-left text-xs text-ink-subtle">
            <tr>
              <th className="px-5 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((p) => {
              const globalIdx = data.projects.findIndex((x) => x.id === p.id);
              return (
                <tr key={p.id} className="hover:bg-surface-muted/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-10 rounded-md overflow-hidden border border-line bg-surface-muted shrink-0">
                        <SmartImage src={p.coverUrl} mediaId={p.coverMediaId} alt={p.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate">
                          {p.title}
                          {p.featured && <span className="ml-2 text-xs text-accent font-normal">· Featured</span>}
                        </p>
                        <p className="text-xs font-mono-tabular text-ink-subtle truncate">{p.year} · {p.tags.slice(0, 3).join(', ')}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-muted whitespace-nowrap">{p.category}</td>
                  <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => togglePublish(p)}
                      className={`px-2.5 py-1 rounded border text-xs font-medium capitalize transition-colors ${
                        p.status === 'published'
                          ? 'border-emerald-500/40 text-emerald-500'
                          : 'border-line text-ink-subtle hover:text-ink'
                      }`}
                    >
                      {p.status}
                    </button>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button type="button" onClick={() => toggleFeatured(p)} className={`p-1.5 transition-colors ${p.featured ? 'text-accent' : 'text-ink-subtle hover:text-ink'}`} aria-label="Toggle featured">
                        <Star className="h-3.5 w-3.5" fill={p.featured ? 'currentColor' : 'none'} />
                      </button>
                      <button type="button" onClick={() => move(globalIdx, -1)} disabled={globalIdx === 0} className="p-1.5 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => move(globalIdx, 1)} disabled={globalIdx === data.projects.length - 1} className="p-1.5 text-ink-subtle hover:text-ink disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => setDraft({ ...p, tagsText: p.tags.join(', ') })} className="px-2.5 py-1 rounded border border-line text-xs text-ink-muted hover:text-ink">Edit</button>
                      <button type="button" onClick={() => setDeleteTarget(p)} className="p-1.5 text-ink-subtle hover:text-rose-500" aria-label="Delete project"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-xs text-ink-subtle">
                  No projects match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title || ''}"?`}
        description="This permanently deletes the project and all attached screenshots."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
