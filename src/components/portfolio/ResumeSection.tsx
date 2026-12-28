import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Eye, FileText, X } from 'lucide-react';
import type { ResumeData, SectionSettingItem } from '../../types/portfolio';
import { resolveMediaDataUrl } from '../../lib/media';
import { PdfCanvasViewer } from '../common/PdfCanvasViewer';
import { useLanguage } from '../../context/LanguageContext';

interface Props {
  resume: ResumeData;
  section?: SectionSettingItem;
  ownerName: string;
}

export function ResumeSection({ resume, section, ownerName }: Props) {
  const { language, t, content, translateSectionHeading, translateSectionDescription } = useLanguage();
  const [pdfSrc, setPdfSrc] = useState<string>('');
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (resume.pdfMediaId) {
      resolveMediaDataUrl(resume.pdfMediaId).then((url) => {
        if (!active) return;
        if (url) setPdfSrc(url);
        else if (resume.pdfUrl) setPdfSrc(resume.pdfUrl);
        else setPdfSrc('');
      });
    } else if (resume.pdfUrl) {
      setPdfSrc(resume.pdfUrl);
    } else {
      setPdfSrc('');
    }
    return () => {
      active = false;
    };
  }, [resume.pdfMediaId, resume.pdfUrl]);

  useEffect(() => {
    if (!previewOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [previewOpen]);

  const handleDownload = async () => {
    if (!pdfSrc) {
      window.print();
      return;
    }
    const fileName = resume.fileName || 'Resume.pdf';
    try {
      let blob: Blob;
      if (pdfSrc.startsWith('data:')) {
        const commaIdx = pdfSrc.indexOf(',');
        const header = commaIdx >= 0 ? pdfSrc.slice(0, commaIdx) : '';
        const body = (commaIdx >= 0 ? pdfSrc.slice(commaIdx + 1) : pdfSrc).replace(/\s+/g, '');
        const mimeMatch = header.match(/^data:([^;]+)/i);
        const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
        const binary = window.atob(body);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        blob = new Blob([bytes], { type: mime });
      } else {
        const res = await fetch(pdfSrc);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        blob = await res.blob();
      }
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch {
      const a = document.createElement('a');
      a.href = pdfSrc;
      a.download = fileName;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
            {translateSectionHeading('resume', section?.heading || t.resumeHeading)}
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            {translateSectionDescription('resume', section?.description || resume.summary)}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-accent-contrast text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              {language === 'en' ? resume.buttonLabel || t.downloadResumePdf : t.downloadResumePdf}
            </button>
            {pdfSrc && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-line text-sm font-medium text-ink hover:bg-surface transition-colors whitespace-nowrap"
              >
                <Eye className="h-4 w-4" />
                {t.previewPdf}
              </button>
            )}
          </div>
          {resume.fileName && (
            <p className="text-xs font-mono-tabular text-ink-subtle">
              {resume.fileName}
              {pdfSrc ? ` · ${t.readyForDownload}` : ` · ${t.uploadPdfHint}`}
            </p>
          )}
        </div>

        <div className="fx-card lg:col-span-7 border border-line rounded-2xl bg-surface p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-line">
            <div>
              <p className="text-xs font-mono-tabular text-ink-subtle">{ownerName}</p>
              <h3 className="font-display text-xl font-semibold mt-1">
                {language === 'en' ? resume.title || t.curriculumVitae : content.resumeTitle}
              </h3>
            </div>
            <FileText className="h-5 w-5 text-ink-subtle shrink-0 mt-1" />
          </div>

          <p className="text-sm text-ink-muted leading-relaxed">
            {language === 'en' ? resume.summary : content.resumeSummary}
          </p>

          {resume.highlights.length > 0 && (
            <ul className="space-y-3 pt-2">
              {resume.highlights.map((item, idx) => (
                <li key={idx} className="flex items-baseline gap-4 text-sm text-ink">
                  <span className="font-mono-tabular text-xs text-accent shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span className="leading-relaxed text-ink-muted">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {previewOpen &&
        pdfSrc &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Resume Preview"
            onClick={() => setPreviewOpen(false)}
          >
            <div
              className="fx-popup fx-card w-full max-w-4xl h-[85vh] rounded-2xl border border-line bg-surface flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-line">
                <span className="text-sm font-medium truncate">{resume.fileName || 'Resume.pdf'}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent text-accent-contrast text-xs font-semibold"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t.download}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    className="w-8 h-8 rounded-md border border-line inline-flex items-center justify-center text-ink-muted hover:text-ink"
                    aria-label="Close resume preview"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <PdfCanvasViewer
                src={pdfSrc}
                title={resume.fileName || 'Resume PDF Preview'}
                className="flex-1"
              />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
