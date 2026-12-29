import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getCachedMediaDataUrl, resolveMediaDataUrl } from '../../lib/media';

interface CinematicIntroProps {
  fullName: string;
  subtitle: string;
  location: string;
  portraitUrl: string;
  portraitMediaId: string;
  skills: string[];
  onDone: () => void;
}

const BG_LETTERS = 'PROFILE'.split('');

/**
 * Flood-fills connected near-black pixels starting ONLY from the outer image borders
 * so a solid black studio background becomes transparent while preserving black hair/suits.
 */
function removeEdgeBlackBackground(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = Math.min(img.naturalWidth || 480, 640);
        const h = Math.round(((img.naturalHeight || 600) / (img.naturalWidth || 480)) * w);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return resolve(src);

        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        // Check corner pixels to confirm it's actually a dark solid background
        const corners = [
          0,
          (w - 1) * 4,
          (h - 1) * w * 4,
          ((h - 1) * w + (w - 1)) * 4,
        ];
        const isDarkBg = corners.every((i) => data[i + 3] > 200 && data[i] < 32 && data[i + 1] < 32 && data[i + 2] < 32);
        if (!isDarkBg) return resolve(src);

        const visited = new Uint8Array(w * h);
        const stack: number[] = [];

        const isBg = (idx: number) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          return r < 22 && g < 22 && b < 22;
        };

        const pushIfBg = (x: number, y: number) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const idx = y * w + x;
          if (visited[idx]) return;
          if (isBg(idx)) {
            visited[idx] = 1;
            stack.push(idx);
          }
        };

        for (let x = 0; x < w; x++) {
          pushIfBg(x, 0);
          pushIfBg(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          pushIfBg(0, y);
          pushIfBg(w - 1, y);
        }

        while (stack.length > 0) {
          const idx = stack.pop()!;
          const p = idx * 4;
          data[p + 3] = 0;
          const x = idx % w;
          const y = (idx - x) / w;
          pushIfBg(x + 1, y);
          pushIfBg(x - 1, y);
          pushIfBg(x, y + 1);
          pushIfBg(x, y - 1);
        }

        // Soft 1px feather on border pixels touching transparency
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            const p = idx * 4;
            if (data[p + 3] === 0) continue;
            const adj =
              data[(idx - 1) * 4 + 3] === 0 ||
              data[(idx + 1) * 4 + 3] === 0 ||
              data[(idx - w) * 4 + 3] === 0 ||
              data[(idx + w) * 4 + 3] === 0;
            if (adj && data[p] < 45 && data[p + 1] < 45 && data[p + 2] < 45) {
              data[p + 3] = 80;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export function CinematicIntro({
  fullName,
  subtitle,
  location,
  portraitUrl,
  portraitMediaId,
  skills,
  onDone,
}: CinematicIntroProps) {
  const [phase, setPhase] = useState<'letters' | 'reveal' | 'exit'>('letters');
  const [cutoutSrc, setCutoutSrc] = useState<string>(() => {
    if (portraitMediaId) return getCachedMediaDataUrl(portraitMediaId) || '';
    return portraitUrl || '';
  });

  const topSkills = skills.length > 0 ? skills.slice(0, 4) : ['HTML', 'CSS', 'Python', 'SQL'];

  // Resolve mediaId and remove solid black studio background seamlessly
  useEffect(() => {
    let active = true;
    const process = async (raw: string) => {
      if (!raw) return;
      const cleaned = await removeEdgeBlackBackground(raw);
      if (active) setCutoutSrc(cleaned);
    };

    if (portraitMediaId) {
      const cached = getCachedMediaDataUrl(portraitMediaId);
      if (cached) {
        void process(cached);
      } else {
        resolveMediaDataUrl(portraitMediaId).then((url) => {
          if (active && url) void process(url);
          else if (active && portraitUrl) void process(portraitUrl);
        });
      }
    } else if (portraitUrl) {
      void process(portraitUrl);
    }

    return () => {
      active = false;
    };
  }, [portraitUrl, portraitMediaId]);

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('reveal'), 1350);
    const t2 = window.setTimeout(() => setPhase('exit'), 5000);
    const t3 = window.setTimeout(() => onDone(), 5600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onDone]);

  const handleSkip = () => {
    setPhase('exit');
    window.setTimeout(() => onDone(), 420);
  };

  return (
    <div
      className={`fixed inset-0 z-[120] overflow-hidden flex flex-col justify-between transition-opacity duration-500 ${
        phase === 'exit' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--accent) 28%, #07194a) 0%, #030b24 52%, #020512 100%)',
      }}
      aria-label="Profile Introduction"
    >
      {/* Subtle Ambient Glows */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full opacity-35 blur-3xl"
        style={{ background: 'var(--accent)' }}
      />
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 h-44"
        style={{ background: 'linear-gradient(to top, rgba(2,5,18,0.92), transparent)' }}
      />

      {/* Giant PROFILE Background Sweep */}
      <div className="pointer-events-none absolute inset-x-0 top-[7%] sm:top-[6%] flex justify-center px-4 select-none overflow-hidden">
        <div className="flex items-center justify-center tracking-tight font-display font-extrabold leading-none">
          {BG_LETTERS.map((ch, idx) => (
            <span
              key={idx}
              className="intro-letter inline-block"
              style={{
                fontSize: 'clamp(3.6rem, 17vw, 14.5rem)',
                animationDelay: `${idx * 110}ms`,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>

      {/* Center Stage: Left Full Name + Center Rising Portrait + Right Skill Cards */}
      <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-6 sm:px-10 flex flex-col lg:flex-row items-center justify-end lg:justify-between gap-4 pt-24 pb-4 overflow-hidden">
        {/* Left Greeting & Full Name (always above, never clipped) */}
        <div
          className={`relative z-20 w-full lg:w-[37%] text-center lg:text-left space-y-2 transition-all duration-700 ease-out ${
            phase === 'letters' ? 'opacity-0 translate-y-6' : 'opacity-100 translate-y-0'
          }`}
        >
          <p className="font-serif-editorial italic text-lg sm:text-2xl text-white/90">
            Hi, I am
          </p>
          <h2
            className="font-display font-extrabold tracking-tight leading-[1.08] text-white intro-name-glow break-words"
            style={{ fontSize: 'clamp(1.7rem, 3.05vw, 2.75rem)' }}
          >
            {fullName.toUpperCase()}
          </h2>
          <p className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-white/75 font-medium pt-1 max-w-md mx-auto lg:mx-0">
            {subtitle}
          </p>
        </div>

        {/* Center Portrait Cutout — Rises smoothly from bottom */}
        <div
          className={`relative z-10 w-[230px] sm:w-[300px] lg:w-[340px] h-[290px] sm:h-[380px] lg:h-[470px] flex items-end justify-center shrink-0 transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            phase === 'letters' ? 'translate-y-[115%] opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <div
            className="pointer-events-none absolute inset-x-4 bottom-4 h-[78%] rounded-full opacity-40 blur-3xl"
            style={{ background: 'var(--accent)' }}
          />
          {cutoutSrc && (
            <img
              src={cutoutSrc}
              alt={`${fullName} portrait`}
              width={380}
              height={480}
              className="relative w-full h-full object-contain object-bottom drop-shadow-[0_18px_38px_rgba(0,0,0,0.65)]"
            />
          )}
        </div>

        {/* Right Floating Badge + Glowing Skill Cards */}
        <div
          className={`hidden lg:flex relative z-20 w-[29%] flex-col items-end gap-4 transition-all duration-700 delay-150 ease-out ${
            phase === 'letters' ? 'opacity-0 translate-x-10' : 'opacity-100 translate-x-0'
          }`}
        >
          <span
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold text-white border backdrop-blur-md"
            style={{
              backgroundColor: 'rgba(255,255,255,0.09)',
              borderColor: 'color-mix(in srgb, var(--accent) 60%, rgba(255,255,255,0.25))',
              boxShadow: '0 0 24px -6px color-mix(in srgb, var(--accent) 65%, transparent)',
            }}
          >
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            AI &amp; DS · Student
          </span>

          <div className="w-full max-w-[260px] grid grid-cols-1 gap-2.5">
            {topSkills.map((sk, idx) => (
              <div
                key={sk}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border backdrop-blur-md"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(255,255,255,0.09) 0%, color-mix(in srgb, var(--accent) 14%, rgba(6,15,40,0.72)) 100%)',
                  borderColor: 'color-mix(in srgb, var(--accent) 42%, rgba(255,255,255,0.16))',
                  boxShadow:
                    '0 10px 26px -14px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.18)',
                  transition: `opacity 520ms ease ${220 + idx * 120}ms, transform 560ms cubic-bezier(0.16, 1, 0.3, 1) ${220 + idx * 120}ms`,
                  opacity: phase === 'letters' ? 0 : 1,
                  transform: phase === 'letters' ? 'translateX(26px) scale(0.95)' : 'translateX(0) scale(1)',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: 'var(--accent)',
                      boxShadow: '0 0 10px var(--accent)',
                    }}
                  />
                  <span className="text-sm font-semibold text-white truncate">{sk}</span>
                </div>
                <span className="font-mono-tabular text-[11px] font-semibold text-white/60 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Footer Bar with Skip Button */}
      <div className="relative z-20 max-w-7xl w-full mx-auto px-6 sm:px-10 pb-6 flex items-center justify-between gap-4">
        <p className="text-[10px] sm:text-xs tracking-[0.22em] uppercase text-white/50 truncate">
          Design · Technology · Innovation{location ? ` · ${location}` : ''}
        </p>
        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors whitespace-nowrap"
        >
          Skip Intro
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
