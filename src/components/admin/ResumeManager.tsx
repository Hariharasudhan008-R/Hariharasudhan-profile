import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Download, Save } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import { resolveMediaDataUrl } from '../../lib/media';
import type { ResumeData } from '../../types/portfolio';
import { useToast } from '../common/Toast';
import { PdfCanvasViewer } from '../common/PdfCanvasViewer';
import { AiWriteButton, Field, inputClass, MediaUploadField } from './AdminUI';

export function ResumeManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();
  const [resume, setResume] = useState<ResumeData>(data.resume);
  const [highlightsText, setHighlightsText] = useState(data.resume.highlights.join('\n'));
  const [pdfPreview, setPdfPreview] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setResume(data.resume);
    setHighlightsText(data.resume.highlights.join('\n'));
  }, [data.resume]);

  useEffect(() => {
    let active = true;
    if (resume.pdfMediaId) {
      resolveMediaDataUrl(resume.pdfMediaId).then((url) => {
        if (active) setPdfPreview(url || '');
      });
    } else if (resume.pdfUrl) {
      setPdfPreview(resume.pdfUrl);
    } else {
      setPdfPreview('');
    }
    return () => {
      active = false;
    };
  }, [resume.pdfMediaId, resume.pdfUrl]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { updatedAt: _u, ...rest } = resume;
      const highlights = highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 12);
      await setDoc(doc(db, 'resume', 'main'), {
        ...rest,
        buttonLabel: rest.buttonLabel.trim().slice(0, 60) || 'Download Resume PDF',
        highlights,
        updatedAt: serverTimestamp(),
      });
      await logActivity('update', 'resume', 'Updated resume PDF and summary highlights');
      notify('Resume updated live.', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = () => {
    if (!pdfPreview) return;
    const a = document.createElement('a');
    a.href = pdfPreview;
    a.download = resume.fileName || 'Resume.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="rounded-xl border border-line bg-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
          <div>
            <h2 className="font-display text-lg font-semibold">Resume &amp; CV Management</h2>
            <p className="text-xs text-ink-muted">Upload or replace your PDF resume, edit highlights, and customize the download button.</p>
          </div>
          <div className="flex items-center gap-2">
            {pdfPreview && (
              <button type="button" onClick={handleDownload} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line text-xs font-medium text-ink hover:bg-surface-muted">
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            )}
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90">
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Resume'}
            </button>
          </div>
        </div>

        <MediaUploadField
          label="Resume PDF File"
          url={resume.pdfUrl}
          mediaId={resume.pdfMediaId}
          fileName={resume.fileName}
          accept="application/pdf"
          isPdf
          onChange={({ url, mediaId, fileName }) =>
            setResume((r) => ({
              ...r,
              pdfUrl: url,
              pdfMediaId: mediaId,
              fileName: fileName !== undefined ? fileName : r.fileName,
            }))
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Resume Heading">
            <input maxLength={140} value={resume.title} onChange={(e) => setResume((r) => ({ ...r, title: e.target.value }))} className={inputClass} />
          </Field>
          <Field label="Download Button Text">
            <input required maxLength={60} value={resume.buttonLabel} onChange={(e) => setResume((r) => ({ ...r, buttonLabel: e.target.value }))} className={inputClass} />
          </Field>
          <Field label="Display Filename">
            <input maxLength={180} value={resume.fileName} onChange={(e) => setResume((r) => ({ ...r, fileName: e.target.value }))} className={`${inputClass} font-mono-tabular`} />
          </Field>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-ink-muted">Resume Summary</label>
            <AiWriteButton
              fieldType="resume_summary"
              currentText={resume.summary}
              context={data.profile.title}
              onApply={(text) => setResume((r) => ({ ...r, summary: text }))}
            />
          </div>
          <textarea rows={3} maxLength={2000} value={resume.summary} onChange={(e) => setResume((r) => ({ ...r, summary: e.target.value }))} className={inputClass} />
        </div>

        <Field label="Key Highlights (one per line)">
          <textarea rows={4} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} className={inputClass} />
        </Field>
      </form>

      {pdfPreview && (
        <div className="rounded-xl border border-line bg-surface overflow-hidden">
          <div className="px-5 py-3 border-b border-line text-xs font-medium text-ink-muted">
            Live PDF Preview · {resume.fileName}
          </div>
          <PdfCanvasViewer src={pdfPreview} title={resume.fileName || 'Admin Resume Preview'} className="w-full h-[540px]" />
        </div>
      )}
    </div>
  );
}
