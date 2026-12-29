import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Award, ChevronLeft, ChevronRight, Github, Layers, LayoutGrid } from 'lucide-react';
import type { CertificationItem, ProjectItem } from '../../types/portfolio';
import { SmartImage } from '../common/SmartImage';

interface ShowcaseCardItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl?: string;
  imageMediaId?: string;
  tags?: string[];
  githubUrl?: string;
  liveUrl?: string;
  badge?: string;
}

interface ShowcaseCoverflowProps {
  items: ShowcaseCardItem[];
  onSelect: (id: string) => void;
  emptyLabel: string;
  demoLabel?: string;
  variant: 'project' | 'certification';
}

export function ShowcaseCoverflow({
  items,
  onSelect,
  emptyLabel,
  demoLabel = 'Demo',
  variant,
}: ShowcaseCoverflowProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'3d' | 'grid'>('3d');
  const [paused, setPaused] = useState(false);

  const count = items.length;

  useEffect(() => {
    if (activeIndex >= count) setActiveIndex(0);
  }, [count, activeIndex]);

  useEffect(() => {
    if (viewMode !== '3d' || paused || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [viewMode, paused, count]);

  if (count === 0) {
    return (
      <div className="fx-card p-10 rounded-2xl border border-line bg-surface text-center text-sm text-ink-muted">
        {emptyLabel}
      </div>
    );
  }

  const prev = () => setActiveIndex((i) => (i - 1 + count) % count);
  const next = () => setActiveIndex((i) => (i + 1) % count);
  const activeItem = items[activeIndex] ?? items[0];

  const getOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <div className="space-y-8">
      {/* View Switcher */}
      <div className="flex items-center justify-end">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-muted border border-line">
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              viewMode === '3d' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            3D Deck
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              viewMode === 'grid' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => (
            <article
              key={item.id}
              onClick={() => onSelect(item.id)}
              className="project-showcase-card group rounded-2xl border border-line bg-surface overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="relative aspect-[16/10] bg-surface-muted border-b border-line overflow-hidden">
                <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-md bg-black/70 text-white font-mono-tabular text-[11px] font-semibold">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <SmartImage
                  src={item.imageUrl}
                  mediaId={item.imageMediaId}
                  alt={item.title}
                  width={640}
                  height={400}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                  fallbackTitle={item.subtitle}
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-mono-tabular text-ink-subtle">{item.subtitle}</p>
                  <h3 className="font-display text-lg font-bold text-ink group-hover:text-accent transition-colors leading-snug">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-ink-muted leading-relaxed line-clamp-3">{item.description}</p>
                  )}
                </div>
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line/60">
                    {item.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md border border-line/80 bg-surface-muted text-[10px] font-medium text-ink-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          className="relative overflow-hidden py-8 sm:py-10 rounded-3xl border border-line/70"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--accent) 16%, var(--surface)) 0%, var(--canvas) 78%)',
          }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* 3D Perspective Stage */}
          <div
            className="relative mx-auto h-[350px] sm:h-[395px] flex items-center justify-center select-none"
            style={{ perspective: '1300px' }}
          >
            {items.map((item, idx) => {
              const offset = getOffset(idx);
              const abs = Math.abs(offset);
              if (abs > 2) return null;

              const isActive = offset === 0;
              const translateX = offset * (abs === 1 ? 265 : 220);
              const translateZ = -abs * 145;
              const rotateY = offset === 0 ? 0 : offset > 0 ? -24 : 24;
              const scale = isActive ? 1.02 : Math.max(0.7, 0.84 - abs * 0.08);
              const opacity = isActive ? 1 : Math.max(0.22, 0.62 - abs * 0.22);

              return (
                <div
                  key={item.id}
                  onClick={() => (isActive ? onSelect(item.id) : setActiveIndex(idx))}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isActive) onSelect(item.id);
                      else setActiveIndex(idx);
                    }
                  }}
                  aria-label={item.title}
                  className="absolute w-[275px] sm:w-[340px] h-[325px] sm:h-[365px] rounded-2xl overflow-hidden border flex flex-col justify-between transition-all duration-500 ease-out cursor-pointer"
                  style={{
                    transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex: 20 - abs,
                    background: isActive
                      ? 'linear-gradient(155deg, color-mix(in srgb, var(--accent) 18%, #091326) 0%, #050a14 100%)'
                      : '#070d18',
                    borderColor: isActive
                      ? 'var(--accent)'
                      : 'color-mix(in srgb, var(--line) 85%, transparent)',
                    boxShadow: isActive
                      ? '0 0 42px -10px color-mix(in srgb, var(--accent) 72%, transparent), inset 0 1px 0 rgba(255,255,255,0.2)'
                      : '0 16px 34px -18px rgba(0,0,0,0.72)',
                  }}
                >
                  {/* Cover Image */}
                  <div className="relative h-[56%] w-full bg-surface-muted overflow-hidden border-b border-white/10">
                    <span
                      className={`absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-md font-mono-tabular text-[11px] font-semibold ${
                        isActive ? 'bg-accent text-accent-contrast' : 'bg-black/70 text-white'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {item.badge && isActive && (
                      <span className="absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-semibold border border-white/20 backdrop-blur-sm">
                        {item.badge}
                      </span>
                    )}
                    <SmartImage
                      src={item.imageUrl}
                      mediaId={item.imageMediaId}
                      alt={item.title}
                      width={640}
                      height={360}
                      className="w-full h-full object-cover object-top"
                      fallbackTitle={item.subtitle}
                    />
                  </div>

                  {/* Card Details */}
                  <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-2 text-left">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono-tabular text-white/60 uppercase tracking-wider truncate">
                        {variant === 'certification' && <Award className="h-3 w-3 text-accent shrink-0" />}
                        <span className="truncate">{item.subtitle}</span>
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-white line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                    </div>

                    <div
                      className="flex items-center justify-between gap-2 pt-2 border-t border-white/10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex flex-wrap gap-1 min-w-0">
                        {item.tags?.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-medium text-white/80 truncate max-w-[95px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {item.githubUrl && (
                          <a
                            href={item.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${item.title} GitHub`}
                            className="text-white/70 hover:text-white transition-colors"
                          >
                            <Github className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {item.liveUrl && (
                          <a
                            href={item.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:opacity-80"
                          >
                            {demoLabel}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Big Kinetic Active Label */}
          <div className="text-center px-4 mt-2 space-y-1.5">
            <p
              key={activeItem.id}
              className="font-display font-extrabold tracking-tight text-accent animate-soft-rise truncate max-w-2xl mx-auto"
              style={{
                fontSize: 'clamp(1.25rem, 2.8vw, 2rem)',
                textShadow: '0 0 26px color-mix(in srgb, var(--accent) 40%, transparent)',
              }}
            >
              {activeItem.title}
            </p>
            <p className="font-mono-tabular text-xs tracking-widest text-ink-subtle">
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </p>
          </div>

          {/* Controls */}
          {count > 1 && (
            <div className="mt-5 flex items-center justify-center gap-4 px-4">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous item"
                className="w-9 h-9 rounded-full border border-line bg-surface text-ink hover:border-accent hover:text-accent inline-flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5 max-w-[200px] overflow-hidden">
                {items.map((it, idx) => (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Go to ${it.title}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIndex ? 'w-6 bg-accent' : 'w-1.5 bg-ink-subtle/40 hover:bg-ink-subtle'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={next}
                aria-label="Next item"
                className="w-9 h-9 rounded-full border border-line bg-surface text-ink hover:border-accent hover:text-accent inline-flex items-center justify-center transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function mapProjectsToShowcase(
  projects: ProjectItem[],
  getTitle: (p: ProjectItem) => string,
  getSummary: (p: ProjectItem) => string,
): ShowcaseCardItem[] {
  return projects.map((p) => ({
    id: p.id,
    title: getTitle(p),
    subtitle: `${p.category}${p.year ? ` · ${p.year}` : ''}`,
    description: getSummary(p),
    imageUrl: p.coverUrl,
    imageMediaId: p.coverMediaId,
    tags: p.tags,
    githubUrl: p.githubUrl,
    liveUrl: p.liveUrl,
    badge: p.featured ? 'Featured' : undefined,
  }));
}

export function mapCertsToShowcase(certs: CertificationItem[]): ShowcaseCardItem[] {
  return certs.map((c) => ({
    id: c.id,
    title: c.title,
    subtitle: `${c.issuer}${c.issueDate ? ` · ${c.issueDate}` : ''}`,
    description: c.credentialId ? `Credential ID: ${c.credentialId}` : '',
    imageUrl: c.imageUrl,
    imageMediaId: c.imageMediaId,
    tags: c.credentialId ? ['Verified'] : undefined,
    liveUrl: c.verificationUrl,
    badge: 'Certificate',
  }));
}
