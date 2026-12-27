import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Github, X } from 'lucide-react';
import type { ProjectImageItem, ProjectItem } from '../../types/portfolio';
import { SmartImage } from '../common/SmartImage';
import { useLanguage } from '../../context/LanguageContext';

interface Props {
  project: ProjectItem | null;
  gallery: ProjectImageItem[];
  onClose: () => void;
}

export function ProjectDetailModal({ project, gallery, onClose }: Props) {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;

  const slides = [
    {
      id: 'cover',
      url: project.coverUrl,
      mediaId: project.coverMediaId,
      caption: project.summary || project.title,
    },
    ...gallery.map((g) => ({
      id: g.id,
      url: g.url,
      mediaId: g.mediaId,
      caption: g.caption,
    })),
  ];

  const currentSlide = slides[activeIndex] || slides[0];

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
    >
      <div
        className="fx-popup fx-card w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-line bg-surface text-ink"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-line bg-surface/95 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs text-ink-muted font-mono-tabular truncate">
            <span>{project.category}</span>
            {project.year && (
              <>
                <span aria-hidden="true">·</span>
                <span>{project.year}</span>
              </>
            )}
            {project.featured && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-accent">{t.featured}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-line inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors shrink-0"
            aria-label="Close project details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Image / Lightbox Viewer */}
        <div className="relative bg-canvas aspect-[16/9] overflow-hidden border-b border-line">
          <SmartImage
            src={currentSlide.url}
            mediaId={currentSlide.mediaId}
            alt={currentSlide.caption || project.title}
            className="w-full h-full object-cover"
            fallbackTitle={project.title}
          />
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-black/70 text-white border border-white/15 inline-flex items-center justify-center hover:bg-black/90 transition-colors"
                aria-label="Previous screenshot"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-black/70 text-white border border-white/15 inline-flex items-center justify-center hover:bg-black/90 transition-colors"
                aria-label="Next screenshot"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/75 text-white text-xs font-mono-tabular">
                {activeIndex + 1} / {slides.length}
              </div>
            </>
          )}
        </div>
        {currentSlide.caption && (
          <p className="px-6 py-2.5 text-xs text-ink-subtle border-b border-line/60">{currentSlide.caption}</p>
        )}

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight headline-balance">
                {project.title}
              </h2>
              {project.role && (
                <p className="text-sm text-ink-muted">
                  {t.roleLabel} <span className="text-ink">{project.role}</span>
                  {project.impactMetric && (
                    <>
                      <span className="mx-2 text-ink-subtle" aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-ink">{project.impactMetric}</span>
                    </>
                  )}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-line text-sm font-medium text-ink hover:bg-surface-muted transition-colors whitespace-nowrap"
                >
                  <Github className="h-4 w-4" />
                  {t.source}
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  {t.liveDemo}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div className="space-y-4 max-w-3xl text-sm sm:text-base leading-relaxed text-ink-muted whitespace-pre-line">
            {project.description || project.summary}
          </div>

          {project.tags.length > 0 && (
            <div className="pt-5 border-t border-line flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-tabular text-ink-subtle">
              <span className="text-ink-muted font-medium">{t.stackLabel}</span>
              {project.tags.map((tag, i) => (
                <span key={`${tag}-${i}`}>
                  {tag}
                  {i < project.tags.length - 1 && <span className="ml-3 opacity-50">/</span>}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
