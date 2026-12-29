import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid, Layers } from 'lucide-react';
import type { SkillItem } from '../../types/portfolio';
import { renderSkillIcon } from '../../lib/icons';
import { SmartImage } from '../common/SmartImage';

interface SkillsCoverflowProps {
  skills: SkillItem[];
}

export function SkillsCoverflow({ skills }: SkillsCoverflowProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'3d' | 'grid'>('3d');
  const [paused, setPaused] = useState(false);

  const count = skills.length;

  useEffect(() => {
    if (activeIndex >= count) setActiveIndex(0);
  }, [count, activeIndex]);

  useEffect(() => {
    if (viewMode !== '3d' || paused || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [viewMode, paused, count]);

  if (count === 0) return null;

  const prev = () => setActiveIndex((i) => (i - 1 + count) % count);
  const next = () => setActiveIndex((i) => (i + 1) % count);
  const activeSkill = skills[activeIndex] ?? skills[0];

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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {skills.map((sk, idx) => (
            <div
              key={sk.id}
              className="skill-grid-card group relative flex items-center justify-between gap-3 p-4 rounded-xl border border-line bg-surface transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center gap-3 min-w-0">
                {sk.iconMediaId ? (
                  <SmartImage
                    mediaId={sk.iconMediaId}
                    alt={sk.name}
                    className="w-8 h-8 rounded-md object-contain shrink-0"
                  />
                ) : (
                  <span className="w-9 h-9 rounded-lg flex items-center justify-center bg-accent/12 text-accent shrink-0">
                    {renderSkillIcon(sk.iconKey, 'h-[18px] w-[18px]')}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{sk.name}</p>
                  <p className="text-xs text-ink-subtle truncate">
                    {sk.category}
                    {sk.levelNote ? ` · ${sk.levelNote}` : ''}
                  </p>
                </div>
              </div>
              <span className="font-mono-tabular text-[10px] text-ink-subtle/70">
                {String(idx + 1).padStart(2, '0')}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="relative overflow-hidden py-8 sm:py-10 rounded-3xl border border-line/70"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--accent) 14%, var(--surface)) 0%, var(--canvas) 78%)',
          }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* 3D Perspective Stage */}
          <div
            className="relative mx-auto h-[290px] sm:h-[330px] flex items-center justify-center select-none"
            style={{ perspective: '1200px' }}
          >
            {skills.map((sk, idx) => {
              const offset = getOffset(idx);
              const abs = Math.abs(offset);
              if (abs > 3) return null;

              const isActive = offset === 0;
              const translateX = offset * (abs === 1 ? 195 : abs === 2 ? 165 : 145);
              const translateZ = -abs * 120;
              const rotateY = offset === 0 ? 0 : offset > 0 ? -22 : 22;
              const scale = isActive ? 1.04 : Math.max(0.68, 0.9 - abs * 0.1);
              const opacity = isActive ? 1 : Math.max(0.18, 0.68 - abs * 0.22);

              return (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select skill ${sk.name}`}
                  className="absolute w-[200px] sm:w-[230px] h-[250px] sm:h-[285px] rounded-2xl p-6 flex flex-col items-center justify-between text-center border transition-all duration-500 ease-out cursor-pointer focus:outline-none"
                  style={{
                    transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex: 20 - abs,
                    background: isActive
                      ? 'linear-gradient(155deg, color-mix(in srgb, var(--accent) 18%, var(--surface)) 0%, color-mix(in srgb, var(--canvas) 95%, #000) 100%)'
                      : 'color-mix(in srgb, var(--surface) 88%, var(--canvas))',
                    borderColor: isActive
                      ? 'var(--accent)'
                      : 'color-mix(in srgb, var(--line) 85%, transparent)',
                    boxShadow: isActive
                      ? '0 0 38px -8px color-mix(in srgb, var(--accent) 72%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)'
                      : '0 14px 32px -18px rgba(0,0,0,0.65)',
                  }}
                >
                  <div className="w-full flex items-center justify-between">
                    <span
                      className={`font-mono-tabular text-xs font-semibold ${
                        isActive ? 'text-accent' : 'text-ink-subtle'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-ink-subtle truncate max-w-[110px]">
                      {sk.category}
                    </span>
                  </div>

                  <div
                    className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center transition-transform duration-500 ${
                      isActive ? 'scale-110' : 'scale-95'
                    }`}
                    style={{
                      background: isActive
                        ? 'radial-gradient(circle, color-mix(in srgb, var(--accent) 28%, transparent) 0%, transparent 72%)'
                        : 'transparent',
                    }}
                  >
                    {sk.iconMediaId ? (
                      <SmartImage
                        mediaId={sk.iconMediaId}
                        alt={sk.name}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)]"
                      />
                    ) : (
                      <span
                        className="text-accent drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)]"
                      >
                        {renderSkillIcon(sk.iconKey, 'h-12 w-12 sm:h-14 sm:w-14')}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 w-full">
                    <p className="font-display text-base sm:text-lg font-bold text-ink truncate">
                      {sk.name}
                    </p>
                    {sk.levelNote && (
                      <p className="text-[11px] text-ink-muted truncate">{sk.levelNote}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Big Kinetic Active Skill Label */}
          <div className="text-center px-4 mt-2 space-y-2">
            <p
              key={activeSkill.id}
              className="font-display font-extrabold tracking-tight text-accent animate-soft-rise truncate"
              style={{
                fontSize: 'clamp(1.6rem, 4vw, 2.8rem)',
                textShadow: '0 0 28px color-mix(in srgb, var(--accent) 40%, transparent)',
              }}
            >
              {activeSkill.name}
            </p>
            <p className="font-mono-tabular text-xs tracking-widest text-ink-subtle">
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </p>
          </div>

          {/* Controls: Prev / Dots / Next */}
          {count > 1 && (
            <div className="mt-5 flex items-center justify-center gap-4 px-4">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous skill"
                className="w-9 h-9 rounded-full border border-line bg-surface text-ink hover:border-accent hover:text-accent inline-flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5 max-w-[200px] overflow-hidden">
                {skills.map((sk, idx) => (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Go to ${sk.name}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIndex ? 'w-6 bg-accent' : 'w-1.5 bg-ink-subtle/40 hover:bg-ink-subtle'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={next}
                aria-label="Next skill"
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
