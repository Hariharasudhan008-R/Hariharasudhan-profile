import React, { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import type { CertificationItem } from '../../types/portfolio';
import { SmartImage } from '../common/SmartImage';
import { useToast } from '../common/Toast';
import { ConfirmModal, Field, inputClass, MediaUploadField } from './AdminUI';

export function CertificationsManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();
  const [draft, setDraft] = useState<Partial<CertificationItem> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CertificationItem | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft?.title?.trim() || !draft?.issuer?.trim()) {
      notify('Title and issuing organization are required.', 'error');
      return;
    }
    try {
      const payload = {
        title: draft.title.trim().slice(0, 180),
        issuer: draft.issuer.trim().slice(0, 140),
        issueDate: (draft.issueDate || '').trim().slice(0, 40),
        credentialId: (draft.credentialId || '').trim().slice(0, 100),
        verificationUrl: (draft.verificationUrl || '').trim().slice(0, 400),
        imageUrl: (draft.imageUrl || '').trim().slice(0, 500),
        imageMediaId: draft.imageMediaId || '',
        pdfMediaId: draft.pdfMediaId || '',
        order: typeof draft.order === 'number' ? draft.order : data.certifications.length,
        updatedAt: serverTimestamp(),
      };
      if (draft.id) {
        await setDoc(doc(db, 'certifications', draft.id), payload);
        await logActivity('update', 'certifications', `Updated certificate: ${payload.title}`);
      } else {
        await addDoc(collection(db, 'certifications'), payload);
        await logActivity('create', 'certifications', `Added certificate: ${payload.title}`);
      }
      setDraft(null);
      notify('Certification saved.', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDoc(doc(db, 'certifications', deleteTarget.id));
      await logActivity('delete', 'certifications', `Deleted certificate: ${deleteTarget.title}`);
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
        <p className="text-xs text-ink-muted">{data.certifications.length} certifications</p>
        <button
          type="button"
          onClick={() =>
            setDraft({
              title: '',
              issuer: '',
              issueDate: '',
              credentialId: '',
              verificationUrl: '',
              imageUrl: '',
              imageMediaId: '',
              pdfMediaId: '',
              order: data.certifications.length,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Certificate
        </button>
      </div>

      {draft && (
        <form onSubmit={save} className="rounded-xl border border-line bg-surface p-6 space-y-4">
          <h3 className="text-sm font-semibold">{draft.id ? 'Edit Certification' : 'New Certification'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Certificate Title">
              <input required maxLength={180} value={draft.title || ''} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="Issuing Organization">
              <input required maxLength={140} value={draft.issuer || ''} onChange={(e) => setDraft((d) => ({ ...d, issuer: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="Issue Date">
              <input maxLength={40} value={draft.issueDate || ''} onChange={(e) => setDraft((d) => ({ ...d, issueDate: e.target.value }))} placeholder="March 2025" className={inputClass} />
            </Field>
            <Field label="Credential ID">
              <input maxLength={100} value={draft.credentialId || ''} onChange={(e) => setDraft((d) => ({ ...d, credentialId: e.target.value }))} className={`${inputClass} font-mono-tabular`} />
            </Field>
          </div>
          <Field label="Verification URL">
            <input type="url" maxLength={400} value={draft.verificationUrl || ''} onChange={(e) => setDraft((d) => ({ ...d, verificationUrl: e.target.value }))} className={inputClass} />
          </Field>
          <MediaUploadField
            label="Certificate Image"
            url={draft.imageUrl || ''}
            mediaId={draft.imageMediaId || ''}
            onChange={({ url, mediaId }) => setDraft((d) => ({ ...d, imageUrl: url, imageMediaId: mediaId }))}
          />
          <MediaUploadField
            label="Certificate PDF (optional)"
            url=""
            mediaId={draft.pdfMediaId || ''}
            accept="application/pdf"
            isPdf
            onChange={({ mediaId }) => setDraft((d) => ({ ...d, pdfMediaId: mediaId }))}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDraft(null)} className="px-4 py-2 rounded-lg border border-line text-xs text-ink-muted">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold">Save Certificate</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.certifications.map((cert) => (
          <div key={cert.id} className="rounded-xl border border-line bg-surface overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-surface-muted border-b border-line overflow-hidden">
              <SmartImage src={cert.imageUrl} mediaId={cert.imageMediaId} alt={cert.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="text-xs font-mono-tabular text-ink-subtle">{cert.issuer} · {cert.issueDate}</p>
                <h3 className="text-sm font-semibold mt-1">{cert.title}</h3>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-line/60">
                {cert.verificationUrl ? (
                  <a href={cert.verificationUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink">
                    Verify <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-xs text-ink-subtle">No URL</span>
                )}
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => setDraft(cert)} className="px-2.5 py-1 rounded border border-line text-xs text-ink-muted hover:text-ink">Edit</button>
                  <button type="button" onClick={() => setDeleteTarget(cert)} className="p-1 text-ink-subtle hover:text-rose-500" aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.title || 'certificate'}?`}
        description="This removes the certification immediately from your public portfolio."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
