import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SmartImage } from '../common/SmartImage';

interface CinematicIntroProps {
  fullName: string;
  subtitle: string;
  location: string;
  portraitUrl: string;
  portraitMediaId: string;
  skills: string[];
  onDone: () => void;
}

const PORTFOLIO_LETTERS = 'PORTFOLIO'.split('');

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
  const firstName = fullName.split(' ')[0] || fullName;
  const topSkills = skills.length > 0 ? skills.slice(0, 4) : ['Python', 'SQL', 'AI & DS', 'Web Dev'];

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('reveal'), 1550);
    const t2 = window.setTimeout(() => setPhase('exit'), 4500);
    const t3 = window.setTimeout(() => onDone(), 5150);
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
      aria-label="Portfolio Introduction"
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

      {/* Giant PORTFOLIO Background Sweep */}
      <div className="pointer-events-none absolute inset-x-0 top-[10%] sm:top-[8%] flex justify-center px-4 select-none overflow-hidden">
        <div className="flex items-center justify-center tracking-tighter font-display font-extrabold leading-none">
          {PORTFOLIO_LETTERS.map((ch, idx) => (
            <span
              key={idx}
              className="intro-letter inline-block"
              style={{
                fontSize: 'clamp(3.2rem, 15.5vw, 13.5rem)',
                animationDelay: `${idx * 110}ms`,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>

      {/* Center Stage: Left Greeting + Center Portrait + Right Skills */}
      <div className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-6 flex flex-col lg:flex-row items-center justify-end lg:justify-between gap-6 pt-28 pb-6">
        {/* Left Greeting */}
        <div
          className={`w-full lg:w-[32%] text-center lg:text-left space-y-2 transition-all duration-700 ease-out ${
            phase === 'letters' ? 'opacity-0 translate-y-6' : 'opacity-100 translate-y-0'
          }`}
        >
          <p className="font-serif-editorial italic text-xl sm:text-2xl text-white/90">
            Hi, I am
          </p>
          <h2
            className="font-display font-extrabold tracking-tight leading-none text-white intro-name-glow"
            style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)' }}
          >
            {firstName.toUpperCase()}
          </h2>
          <p className="text-xs sm:text-sm tracking-[0.18em] uppercase text-white/75 font-medium pt-1">
            {subtitle}
          </p>
        </div>

        {/* Center Portrait Cutout */}
        <div
          className={`relative w-[220px] sm:w-[290px] lg:w-[360px] h-[280px] sm:h-[370px] lg:h-[460px] flex items-end justify-center shrink-0 transition-all duration-700 ease-out ${
            phase === 'letters' ? 'opacity-0 translate-y-12 scale-95' : 'opacity-100 translate-y-0 scale-100'
          }`}
        >
          <div
            className="pointer-events-none absolute inset-x-4 bottom-4 h-[75%] rounded-full opacity-35 blur-2xl"
            style={{ background: 'var(--accent)' }}
          />
          <SmartImage
            src={portraitUrl}
            mediaId={portraitMediaId}
            alt={`${fullName} portrait`}
            width={400}
            height={500}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="relative w-full h-full object-contain object-bottom drop-shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
            fallbackTitle={fullName}
          />
        </div>

        {/* Right Floating Badge + Mini Skill Bars */}
        <div
          className={`hidden lg:flex w-[30%] flex-col items-end gap-5 transition-all duration-700 delay-150 ease-out ${
            phase === 'letters' ? 'opacity-0 translate-x-8' : 'opacity-100 translate-x-0'
          }`}
        >
          <span
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold text-white border backdrop-blur-md"
            style={{
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderColor: 'color-mix(in srgb, var(--accent) 55%, rgba(255,255,255,0.25))',
              boxShadow: '0 0 24px -6px color-mix(in srgb, var(--accent) 60%, transparent)',
            }}
          >
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            AI &amp; DS · Student
          </span>

          <div className="w-full max-w-[230px] space-y-3">
            {topSkills.map((sk, idx) => (
              <div
                key={sk}
                className="flex items-center gap-3 text-xs text-white/85"
                style={{
                  transition: `opacity 500ms ease ${250 + idx * 120}ms, transform 500ms ease ${250 + idx * 120}ms`,
                  opacity: phase === 'letters' ? 0 : 1,
                  transform: phase === 'letters' ? 'translateX(14px)' : 'translateX(0)',
                }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: 'var(--accent)',
                    boxShadow: '0 0 10px var(--accent)',
                  }}
                />
                <span className="font-medium truncate min-w-[78px]">{sk}</span>
                <div className="flex-1 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{
                      width: phase === 'letters' ? '0%' : `${92 - idx * 10}%`,
                      background: 'linear-gradient(90deg, var(--accent), #ffffff)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Footer Bar with Skip Button */}
      <div className="relative z-20 max-w-6xl w-full mx-auto px-6 pb-6 flex items-center justify-between gap-4">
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
