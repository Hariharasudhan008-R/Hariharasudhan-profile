import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Award, ExternalLink, Github, Lock, Moon, Play, Sun, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type {
  CertificationItem,
  PortfolioSnapshot,
  ProjectItem,
  SectionSettingItem,
} from '../../types/portfolio';
import { renderSkillIcon, renderSocialIcon } from '../../lib/icons';
import { resolveMediaDataUrl } from '../../lib/media';
import { SmartImage } from '../common/SmartImage';
import { PdfCanvasViewer } from '../common/PdfCanvasViewer';
import { PortfolioHeader } from './PortfolioHeader';
import { ProjectDetailModal } from './ProjectDetailModal';
import { ResumeSection } from './ResumeSection';
import { ContactSection } from './ContactSection';
import { PortfolioChatDrawer } from './PortfolioChatDrawer';
import { ScrollProgressBar } from './ScrollProgressBar';
import { AnimatedBackdrop } from './AnimatedBackdrop';
import { CinematicIntro } from './CinematicIntro';
import { SkillsCoverflow } from './SkillsCoverflow';
import { useLanguage } from '../../context/LanguageContext';

interface Props {
  onNavigateAdmin: () => void;
  overrideData?: PortfolioSnapshot;
  isPreview?: boolean;
}

function sectionBgClass(sec: SectionSettingItem): string {
  switch (sec.backgroundStyle) {
    case 'surface':
      return 'bg-surface';
    case 'subtle-grid':
      return 'bg-canvas bg-subtle-grid';
    case 'image':
      return 'bg-canvas relative overflow-hidden';
    default:
      return 'bg-canvas';
  }
}

export function PublicPortfolio({ onNavigateAdmin, overrideData, isPreview = false }: Props) {
  const ctx = usePortfolio();
  const data = overrideData ?? ctx.data;
  const { activeTheme, toggleThemeOverride } = ctx;
  const { language, t, content, translateSectionLabel, translateSectionHeading, translateSectionDescription } = useLanguage();

  const [roleIdx, setRoleIdx] = useState(0);
  const [skillCategory, setSkillCategory] = useState<string>('All');
  const [projectCategory, setProjectCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(null);
  const [certPdfSrc, setCertPdfSrc] = useState<string>('');
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (isPreview) return false;
    try {
      return window.sessionStorage.getItem('portfolio_intro_seen_v1') !== '1';
    } catch {
      return false;
    }
  });

  const handleIntroDone = () => {
    setShowIntro(false);
    try {
      window.sessionStorage.setItem('portfolio_intro_seen_v1', '1');
    } catch {
      // Ignore storage errors
    }
  };

  const roles = data.hero.animatedRoles.length > 0 ? data.hero.animatedRoles : [data.profile.title];

  useEffect(() => {
    if (!data.hero.animationsEnabled || roles.length <= 1) return;
    const timer = window.setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % roles.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [data.hero.animationsEnabled, roles.length]);

  useEffect(() => {
    let active = true;
    if (selectedCert?.pdfMediaId) {
      resolveMediaDataUrl(selectedCert.pdfMediaId).then((url) => {
        if (active) setCertPdfSrc(url || '');
      });
    } else {
      setCertPdfSrc('');
    }
    return () => {
      active = false;
    };
  }, [selectedCert]);

  const visibleSections = useMemo(
    () =>
      [...data.sections]
        .filter((s) => s.visible)
        .sort((a, b) => a.order - b.order),
    [data.sections],
  );

  const enabledSkills = useMemo(() => data.skills.filter((s) => s.enabled), [data.skills]);
  const skillCategories = useMemo(
    () => ['All', ...Array.from(new Set(enabledSkills.map((s) => s.category)))],
    [enabledSkills],
  );
  const filteredSkills =
    skillCategory === 'All'
      ? enabledSkills
      : enabledSkills.filter((s) => s.category === skillCategory);

  const publishedProjects = useMemo(
    () => data.projects.filter((p) => p.status === 'published'),
    [data.projects],
  );
  const projectCategories = useMemo(
    () => ['All', ...Array.from(new Set(publishedProjects.map((p) => p.category)))],
    [publishedProjects],
  );
  const filteredProjects =
    projectCategory === 'All'
      ? publishedProjects
      : publishedProjects.filter((p) => p.category === projectCategory);

  const enabledSocials = useMemo(() => data.socialLinks.filter((s) => s.enabled), [data.socialLinks]);

  const renderHeroHeading = () => {
    const heading = language === 'en' ? data.hero.heading : content.heroHeading;
    const highlightWord = language === 'en' ? data.hero.highlightWord : content.heroHighlight;
    if (!highlightWord || !heading.includes(highlightWord)) return heading;
    const parts = heading.split(highlightWord);
    return (
      <>
        {parts[0]}
        <span className="font-serif-editorial italic font-normal text-accent">{highlightWord}</span>
        {parts.slice(1).join(highlightWord)}
      </>
    );
  };

  const renderSection = (sec: SectionSettingItem) => {
    const bgOverlay =
      sec.backgroundStyle === 'image' && (sec.backgroundImageUrl || sec.backgroundMediaId) ? (
        <div className="pointer-events-none absolute inset-0 opacity-15">
          <SmartImage
            src={sec.backgroundImageUrl}
            mediaId={sec.backgroundMediaId}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-canvas via-canvas/70 to-canvas" />
        </div>
      ) : null;

    switch (sec.key) {
      case 'hero':
        return (
          <section
            key={sec.key}
            id="home"
            className={`${sectionBgClass(sec)} relative overflow-hidden border-b border-line/70`}
          >
            {bgOverlay}
            {/* Subtle Cinematic Watermark Backdrop */}
            <div
              className="pointer-events-none select-none absolute inset-x-0 top-6 flex justify-center overflow-hidden opacity-[0.045] dark:opacity-[0.06]"
              aria-hidden="true"
            >
              <span
                className="font-display font-extrabold tracking-tighter leading-none whitespace-nowrap"
                style={{ fontSize: 'clamp(5.5rem, 18vw, 15rem)', color: 'var(--accent)' }}
              >
                PORTFOLIO
              </span>
            </div>
            <div className="relative max-w-6xl mx-auto px-6 pt-12 pb-16 sm:pt-20 sm:pb-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Column: Editorial Hierarchy */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-8">
                  <div className="space-y-6">
                    {(language === 'en' ? data.hero.eyebrow : content.eyebrow) && (
                      <p className="text-xs sm:text-sm text-ink-muted font-medium">
                        {language === 'en' ? data.hero.eyebrow : content.eyebrow}
                      </p>
                    )}

                    <h1
                      className="font-display font-semibold tracking-tight leading-[1.06] headline-balance text-ink"
                      style={{ fontSize: 'clamp(2.4rem, 4.6vw, 4.1rem)' }}
                    >
                      {renderHeroHeading()}
                    </h1>

                    <div className="space-y-3">
                      <p className="text-base sm:text-lg font-medium text-ink flex flex-wrap items-center gap-x-2">
                        <span>{data.profile.fullName}</span>
                        <span className="text-ink-subtle" aria-hidden="true">·</span>
                        <span
                          key={roleIdx}
                          className={`text-ink-muted ${data.hero.animationsEnabled ? 'animate-soft-rise' : ''}`}
                        >
                          {language === 'en' ? roles[roleIdx] : content.profileTitle}
                        </span>
                      </p>
                      <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
                        {language === 'en' ? data.hero.shortDescription : content.heroDescription}
                      </p>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <a
                        href={data.hero.primaryCtaUrl || '#projects'}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-accent-contrast text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        {language === 'en' ? data.hero.primaryCtaLabel || t.viewMyWork : t.viewMyWork}
                        <ArrowDownRight className="h-4 w-4" />
                      </a>
                      <a
                        href={data.hero.secondaryCtaUrl || '#contact'}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-line text-sm font-medium text-ink hover:bg-surface transition-colors whitespace-nowrap"
                      >
                        {language === 'en' ? data.hero.secondaryCtaLabel || t.contactMe : t.contactMe}
                      </a>
                    </div>
                  </div>

                  {/* Social Links & Quiet Availability */}
                  <div className="pt-6 border-t border-line/70 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {enabledSocials.map((link) => (
                        <a
                          key={link.id}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={link.label}
                          title={link.label}
                          className="text-ink-muted hover:text-accent hover:scale-110 transition-all inline-flex items-center justify-center"
                        >
                          {renderSocialIcon(link.iconKey, 'h-[18px] w-[18px]')}
                        </a>
                      ))}
                    </div>
                    {!isPreview && (
                      <div className="flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setShowIntro(true)}
                          className="inline-flex items-center gap-1.5 text-xs text-ink-subtle hover:text-accent transition-colors whitespace-nowrap"
                          aria-label="Replay intro animation"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>Replay Intro</span>
                        </button>
                        <button
                          type="button"
                          onClick={toggleThemeOverride}
                          className="inline-flex items-center gap-1.5 text-xs text-ink-subtle hover:text-ink transition-colors whitespace-nowrap"
                          aria-label="Toggle color theme"
                        >
                          {activeTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                          <span>{activeTheme === 'dark' ? t.lightTheme : t.darkTheme}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Editorial Portrait Frame */}
                <div className="lg:col-span-5">
                  {(() => {
                    const portraitSrc = data.hero.portraitUrl || data.profile.avatarUrl;
                    const isCutout = portraitSrc.includes('sudhan_49bb7121.png') && !(data.hero.portraitMediaId || data.profile.avatarMediaId);
                    return (
                      <div
                        className={`relative aspect-[4/5] lg:aspect-auto lg:h-[500px] max-h-[540px] w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden border border-line ${
                          isCutout
                            ? 'bg-gradient-to-b from-zinc-100 via-zinc-200 to-zinc-300 dark:from-[#23232a] dark:via-[#16161b] dark:to-[#0b0b0e]'
                            : 'bg-surface'
                        }`}
                      >
                        {isCutout && (
                          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(242,183,5,0.16),transparent_62%)]" />
                        )}
                        <SmartImage
                          src={portraitSrc}
                          mediaId={data.hero.portraitMediaId || data.profile.avatarMediaId}
                          alt={`${data.profile.fullName} portrait`}
                          width={640}
                          height={800}
                          loading="eager"
                          decoding="sync"
                          fetchPriority="high"
                          className={`relative w-full h-full ${
                            isCutout ? 'object-contain object-bottom pt-4 px-2' : 'object-cover object-top'
                          }`}
                          fallbackTitle={data.profile.fullName}
                        />
                        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
                        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                          <div>
                            <p className="text-sm font-medium leading-tight">{data.profile.fullName}</p>
                            <p className="text-xs text-white/75 mt-0.5">{data.profile.location}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Full-width 4-column metric strip below split */}
              <div className="mt-12 pt-8 border-t border-line/70 grid grid-cols-2 lg:grid-cols-4 gap-8">
                <div>
                  <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-ink">
                    {data.profile.yearsExperience || '—'}
                  </p>
                  <p className="text-xs text-ink-subtle mt-1">{t.metricAcademic}</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-ink">
                    {data.profile.shippedProducts || '—'}
                  </p>
                  <p className="text-xs text-ink-subtle mt-1">{t.metricSkills}</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-ink">
                    {data.profile.systemsUptime || '—'}
                  </p>
                  <p className="text-xs text-ink-subtle mt-1">{t.metricProject}</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-ink">
                    {data.profile.openSourceStars || '—'}
                  </p>
                  <p className="text-xs text-ink-subtle mt-1">{t.metricGoal}</p>
                </div>
              </div>
            </div>

            {/* Quiet Marquee Divider */}
            <div className="border-t border-line/60 py-3 overflow-hidden select-none bg-surface/40">
              <div className="flex whitespace-nowrap animate-marquee text-xs font-mono-tabular text-ink-subtle gap-10">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex items-center gap-10 shrink-0">
                    <span>Aspiring AI Engineer</span>
                    <span aria-hidden="true">·</span>
                    <span>HTML &amp; CSS</span>
                    <span aria-hidden="true">·</span>
                    <span>Python</span>
                    <span aria-hidden="true">·</span>
                    <span>SQL</span>
                    <span aria-hidden="true">·</span>
                    <span>Artificial Intelligence</span>
                    <span aria-hidden="true">·</span>
                    <span>Data Science</span>
                    <span aria-hidden="true">·</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'about':
        return (
          <section
            key={sec.key}
            id="about"
            className={`${sectionBgClass(sec)} py-20 sm:py-24 border-b border-line/70`}
          >
            {bgOverlay}
            <div className="fx-reveal relative max-w-6xl mx-auto px-6 space-y-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-5 space-y-4">
                  <p className="text-xs font-medium text-ink-subtle">
                    {translateSectionHeading('about', sec.heading || t.aboutLabel)}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
                    {language === 'en' ? data.about.heading || data.profile.title : content.aboutHeading}
                  </h2>
                  {data.profile.careerObjectives && (
                    <p className="text-sm text-ink-muted leading-relaxed pt-2 border-t border-line/70">
                      <span className="text-ink font-medium">{t.objectiveLabel}</span>
                      {language === 'en' ? data.profile.careerObjectives : content.careerObjectives}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-7 space-y-6">
                  <div className="text-sm sm:text-base leading-relaxed text-ink-muted space-y-4 whitespace-pre-line max-w-2xl">
                    {language === 'en' ? data.about.narrative || data.profile.bio : content.aboutNarrative}
                  </div>
                  {data.about.personalInfo.length > 0 && (
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-6 border-t border-line/70">
                      {data.about.personalInfo.map((row, idx) => (
                        <div key={idx}>
                          <dt className="text-xs text-ink-subtle">{row.label}</dt>
                          <dd className="text-sm text-ink mt-0.5">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </div>

              {/* Experience & Education Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10 border-t border-line/70">
                <div className="lg:col-span-7 space-y-6">
                  <h3 className="font-display text-xl font-semibold">{t.experienceTitle}</h3>
                  <div className="space-y-8">
                    {data.experience.map((exp) => (
                      <div key={exp.id} className="space-y-2 pb-6 border-b border-line/60 last:border-b-0">
                        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                          <h4 className="text-base font-semibold text-ink">
                            {exp.role} <span className="text-ink-muted font-normal">· {exp.company}</span>
                          </h4>
                          <span className="text-xs font-mono-tabular text-ink-subtle whitespace-nowrap">
                            {exp.period}
                          </span>
                        </div>
                        {exp.location && <p className="text-xs text-ink-subtle">{exp.location}</p>}
                        {exp.highlights.length > 0 && (
                          <ul className="pt-2 space-y-1.5 text-sm text-ink-muted">
                            {exp.highlights.map((h, i) => (
                              <li key={i} className="flex gap-2.5 leading-relaxed">
                                <span className="text-accent mt-0.5" aria-hidden="true">–</span>
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <h3 className="font-display text-xl font-semibold">{t.educationTitle}</h3>
                  <div className="space-y-6">
                    {data.education.map((edu) => (
                      <div key={edu.id} className="space-y-1.5 pb-6 border-b border-line/60 last:border-b-0">
                        <p className="text-xs font-mono-tabular text-ink-subtle">{edu.period}</p>
                        <h4 className="text-base font-semibold text-ink">{edu.degree}</h4>
                        <p className="text-sm text-ink-muted">
                          {edu.institution}
                          {edu.location ? ` · ${edu.location}` : ''}
                        </p>
                        {edu.description && (
                          <p className="text-xs text-ink-subtle leading-relaxed pt-1">{edu.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'skills':
        return (
          <section
            key={sec.key}
            id="skills"
            className={`${sectionBgClass(sec)} py-20 sm:py-24 border-b border-line/70`}
          >
            {bgOverlay}
            <div className="fx-reveal relative max-w-6xl mx-auto px-6 space-y-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                    {translateSectionHeading('skills', sec.heading || t.skillsHeading)}
                  </h2>
                  {sec.description && (
                    <p className="text-sm sm:text-base text-ink-muted">
                      {translateSectionDescription('skills', sec.description)}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface-muted border border-line w-fit">
                  {skillCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSkillCategory(cat)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        skillCategory === cat
                          ? 'bg-surface text-ink shadow-sm'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {cat === 'All' ? t.allFilter : cat}
                    </button>
                  ))}
                </div>
              </div>

              <SkillsCoverflow skills={filteredSkills} />
            </div>
          </section>
        );

      case 'expertise':
        return (
          <section
            key={sec.key}
            id="expertise"
            className={`${sectionBgClass(sec)} py-20 sm:py-24 border-b border-line/70`}
          >
            {bgOverlay}
            <div className="fx-reveal relative max-w-6xl mx-auto px-6 space-y-12">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                  {translateSectionHeading('expertise', sec.heading || t.expertiseHeading)}
                </h2>
                {sec.description && (
                  <p className="text-sm sm:text-base text-ink-muted">
                    {translateSectionDescription('expertise', sec.description)}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.expertise.map((item, idx) => (
                  <div
                    key={item.id}
                    className="fx-card p-7 rounded-2xl border border-line bg-canvas flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-accent">{renderSkillIcon(item.iconKey, 'h-5 w-5')}</span>
                        <span className="font-mono-tabular text-xs text-ink-subtle">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-semibold tracking-tight">{item.title}</h3>
                      <p className="text-sm text-ink-muted leading-relaxed">{item.description}</p>
                    </div>
                    {item.technologies.length > 0 && (
                      <div className="pt-4 border-t border-line/60 text-xs font-mono-tabular text-ink-subtle flex flex-wrap gap-x-2.5 gap-y-1">
                        {item.technologies.map((tech, i) => (
                          <span key={`${tech}-${i}`}>
                            {tech}
                            {i < item.technologies.length - 1 && <span className="ml-2.5 opacity-45">·</span>}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'projects':
        return (
          <section
            key={sec.key}
            id="projects"
            className={`${sectionBgClass(sec)} py-20 sm:py-24 border-b border-line/70`}
          >
            {bgOverlay}
            <div className="fx-reveal relative max-w-6xl mx-auto px-6 space-y-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                    {translateSectionHeading('projects', sec.heading || t.projectsHeading)}
                  </h2>
                  {sec.description && (
                    <p className="text-sm sm:text-base text-ink-muted">
                      {translateSectionDescription('projects', sec.description)}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface-muted border border-line w-fit">
                  {projectCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProjectCategory(cat)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        projectCategory === cat
                          ? 'bg-surface text-ink shadow-sm'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {cat === 'All' ? t.allFilter : cat}
                    </button>
                  ))}
                </div>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="p-12 rounded-2xl border border-line bg-surface text-center text-sm text-ink-muted">
                  {t.noProjects}
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Featured / Major Project Hero Showcase Card */}
                  {(() => {
                    const major = filteredProjects[0];
                    const localizedTitle =
                      language !== 'en' && major.id === 'proj_agri_ai'
                        ? content.agriTitle
                        : major.title;
                    const localizedSummary =
                      language !== 'en' && major.id === 'proj_kkc_village'
                        ? content.kkcSummary
                        : language !== 'en' && major.id === 'proj_agri_ai'
                        ? content.agriSummary
                        : major.summary;
                    return (
                      <article
                        className="project-showcase-card group rounded-3xl border border-line overflow-hidden grid grid-cols-1 lg:grid-cols-12 cursor-pointer"
                        style={{
                          background:
                            'linear-gradient(135deg, color-mix(in srgb, var(--accent) 16%, var(--surface)) 0%, var(--canvas) 58%, color-mix(in srgb, var(--accent) 10%, var(--surface)) 100%)',
                        }}
                        onClick={() => setSelectedProject(major)}
                      >
                        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-6">
                          <div className="space-y-4">
                            <span
                              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold border w-fit"
                              style={{
                                borderColor: 'color-mix(in srgb, var(--accent) 55%, transparent)',
                                backgroundColor: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                                color: 'var(--accent)',
                              }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                              {major.featured ? 'Major Project' : major.category}
                              {major.year ? ` · ${major.year}` : ''}
                            </span>
                            <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-ink group-hover:text-accent transition-colors leading-tight">
                              {localizedTitle}
                            </h3>
                            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                              {localizedSummary}
                            </p>
                            {major.tags.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {major.tags.slice(0, 5).map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-3 py-1 rounded-lg border border-line/80 bg-surface/70 text-[11px] font-medium text-ink-muted"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div
                            className="flex flex-wrap items-center gap-4 pt-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {major.liveUrl && (
                              <a
                                href={major.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 transition-opacity"
                              >
                                {t.demo}
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                            {major.githubUrl && (
                              <a
                                href={major.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-line bg-surface text-xs font-medium text-ink hover:border-accent/60 transition-colors"
                              >
                                <Github className="h-3.5 w-3.5" />
                                GitHub
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="lg:col-span-6 p-5 sm:p-7 flex items-center justify-center">
                          <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden border border-line/80 shadow-2xl bg-surface-muted">
                            <SmartImage
                              src={major.coverUrl}
                              mediaId={major.coverMediaId}
                              alt={localizedTitle}
                              width={640}
                              height={400}
                              className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                              fallbackTitle={localizedTitle}
                            />
                          </div>
                        </div>
                      </article>
                    );
                  })()}

                  {/* Other / Minor Projects Grid */}
                  {filteredProjects.length > 1 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredProjects.slice(1).map((project, idx) => {
                        const localizedTitle =
                          language !== 'en' && project.id === 'proj_agri_ai'
                            ? content.agriTitle
                            : project.title;
                        const localizedSummary =
                          language !== 'en' && project.id === 'proj_kkc_village'
                            ? content.kkcSummary
                            : language !== 'en' && project.id === 'proj_agri_ai'
                            ? content.agriSummary
                            : project.summary;
                        return (
                          <article
                            key={project.id}
                            className="project-showcase-card group rounded-2xl border border-line bg-surface overflow-hidden flex flex-col cursor-pointer"
                            onClick={() => setSelectedProject(project)}
                          >
                            <div className="relative aspect-[16/9] overflow-hidden bg-surface-muted border-b border-line">
                              <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-md bg-black/65 text-white font-mono-tabular text-[11px] font-semibold backdrop-blur-sm">
                                {String(idx + 2).padStart(2, '0')}
                              </span>
                              <SmartImage
                                src={project.coverUrl}
                                mediaId={project.coverMediaId}
                                alt={localizedTitle}
                                width={640}
                                height={360}
                                className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                                fallbackTitle={localizedTitle}
                              />
                            </div>

                            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                              <div className="space-y-2">
                                <p className="text-[11px] text-ink-subtle font-mono-tabular">
                                  {project.category}
                                  {project.year ? ` · ${project.year}` : ''}
                                </p>
                                <h3 className="font-display text-lg font-bold tracking-tight group-hover:text-accent transition-colors leading-snug">
                                  {localizedTitle}
                                </h3>
                                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed line-clamp-3">
                                  {localizedSummary}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-line/60 flex items-center justify-between gap-3">
                                <div className="flex flex-wrap gap-1.5 min-w-0">
                                  {project.tags.slice(0, 2).map((tag) => (
                                    <span
                                      key={tag}
                                      className="px-2 py-0.5 rounded-md border border-line/80 bg-surface-muted text-[10px] font-medium text-ink-muted truncate max-w-[110px]"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                                <div
                                  className="flex items-center gap-2.5 shrink-0"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {project.githubUrl && (
                                    <a
                                      href={project.githubUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      aria-label={`${localizedTitle} GitHub`}
                                      className="text-ink-muted hover:text-ink transition-colors"
                                    >
                                      <Github className="h-4 w-4" />
                                    </a>
                                  )}
                                  {project.liveUrl && (
                                    <a
                                      href={project.liveUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      aria-label={`${localizedTitle} live demo`}
                                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:opacity-80 transition-opacity"
                                    >
                                      {t.demo}
                                      <ArrowUpRight className="h-3.5 w-3.5" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        );

      case 'certifications':
        return (
          <section
            key={sec.key}
            id="certifications"
            className={`${sectionBgClass(sec)} py-20 sm:py-24 border-b border-line/70`}
          >
            {bgOverlay}
            <div className="fx-reveal relative max-w-6xl mx-auto px-6 space-y-10">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                  {translateSectionHeading('certifications', sec.heading || t.certificationsHeading)}
                </h2>
                {sec.description && (
                  <p className="text-sm sm:text-base text-ink-muted">
                    {translateSectionDescription('certifications', sec.description)}
                  </p>
                )}
              </div>

              {data.certifications.length === 0 ? (
                <div className="fx-card p-10 rounded-2xl border border-line bg-canvas text-center text-sm text-ink-muted">
                  {t.noCertifications}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {data.certifications.map((cert) => (
                  <article
                    key={cert.id}
                    className="fx-card rounded-2xl border border-line bg-canvas overflow-hidden flex flex-col cursor-pointer hover:border-ink/30 transition-colors"
                    onClick={() => setSelectedCert(cert)}
                  >
                    <div className="aspect-[4/3] bg-surface-muted border-b border-line overflow-hidden">
                      <SmartImage
                        src={cert.imageUrl}
                        mediaId={cert.imageMediaId}
                        alt={cert.title}
                        width={640}
                        height={480}
                        className="w-full h-full object-cover"
                        fallbackTitle={cert.issuer}
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <p className="text-xs font-mono-tabular text-ink-subtle">
                          {cert.issuer}
                          {cert.issueDate ? ` · ${cert.issueDate}` : ''}
                        </p>
                        <h3 className="font-display text-base font-semibold leading-snug">{cert.title}</h3>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-line/60 text-xs">
                        <span className="font-mono-tabular text-ink-subtle truncate">
                          {cert.credentialId || t.verified}
                        </span>
                        {cert.verificationUrl && (
                          <a
                            href={cert.verificationUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-ink hover:text-accent transition-colors font-medium shrink-0"
                          >
                            {t.verify}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'resume':
        return (
          <section
            key={sec.key}
            id="resume"
            className={`${sectionBgClass(sec)} py-20 sm:py-24 border-b border-line/70`}
          >
            {bgOverlay}
            <div className="fx-reveal relative">
              <ResumeSection resume={data.resume} section={sec} ownerName={data.profile.fullName} />
            </div>
          </section>
        );

      case 'contact':
        return (
          <section
            key={sec.key}
            id="contact"
            className={`${sectionBgClass(sec)} py-20 sm:py-24 border-b border-line/70`}
          >
            {bgOverlay}
            <div className="fx-reveal relative">
              <ContactSection profile={data.profile} socialLinks={enabledSocials} section={sec} />
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      {showIntro && !isPreview && (
        <CinematicIntro
          fullName={data.profile.fullName}
          subtitle={language === 'en' ? data.profile.title : content.profileTitle}
          location={data.profile.location}
          portraitUrl={data.hero.portraitUrl || data.profile.avatarUrl}
          portraitMediaId={data.hero.portraitMediaId || data.profile.avatarMediaId}
          skills={enabledSkills.map((s) => s.name)}
          onDone={handleIntroDone}
        />
      )}
      {!isPreview && <AnimatedBackdrop />}
      {!isPreview && <ScrollProgressBar />}
      <div className="relative z-10">
        <PortfolioHeader
          settings={data.settings}
          visibleSections={visibleSections}
          socialLinks={enabledSocials}
          onNavigateAdmin={onNavigateAdmin}
          isPreview={isPreview}
        />

        <main>{visibleSections.map((sec) => renderSection(sec))}</main>

      <footer className="bg-canvas py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-display text-base font-semibold">{data.settings.brandWordmark}</p>
            <p className="text-xs text-ink-muted">{data.settings.footerText}</p>
            <p className="text-xs text-ink-subtle">
              {language === 'en' ? data.settings.copyrightText : `© 2026 ${data.profile.fullName}. ${t.copyrightSuffix}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-ink-muted">
            {visibleSections
              .filter((s) => s.key !== 'hero')
              .slice(0, 5)
              .map((s) => (
                <a
                  key={s.key}
                  href={`#${s.key}`}
                  className="hover:text-ink transition-colors whitespace-nowrap"
                >
                  {translateSectionLabel(s.key, s.label)}
                </a>
              ))}
            {enabledSocials.slice(0, 6).map((soc) => (
              <a
                key={soc.id}
                href={soc.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink transition-colors"
                aria-label={soc.label}
              >
                {renderSocialIcon(soc.iconKey, 'h-4 w-4')}
              </a>
            ))}
            {!isPreview && (
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="inline-flex items-center gap-1.5 text-ink-subtle hover:text-ink transition-colors whitespace-nowrap"
              >
                <Lock className="h-3 w-3" />
                {t.admin}
              </button>
            )}
          </div>
        </div>
      </footer>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        gallery={
          selectedProject
            ? data.projectImages.filter((img) => img.projectId === selectedProject.id)
            : []
        }
        onClose={() => setSelectedProject(null)}
      />

      {selectedCert && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="fx-popup fx-card w-full max-w-2xl rounded-2xl border border-line bg-surface overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-line">
              <div className="flex items-center gap-2 text-sm font-medium truncate">
                <Award className="h-4 w-4 text-accent shrink-0" />
                <span className="truncate">{selectedCert.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="w-8 h-8 rounded-md border border-line inline-flex items-center justify-center text-ink-muted hover:text-ink"
                aria-label="Close certificate preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {certPdfSrc ? (
              <PdfCanvasViewer src={certPdfSrc} title={selectedCert.title} className="w-full h-[60vh]" />
            ) : (
              <div className="aspect-[4/3] bg-canvas">
                <SmartImage
                  src={selectedCert.imageUrl}
                  mediaId={selectedCert.imageMediaId}
                  alt={selectedCert.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={selectedCert.issuer}
                />
              </div>
            )}
            <div className="p-5 flex flex-wrap items-center justify-between gap-4 border-t border-line">
              <div className="text-xs text-ink-muted space-y-0.5">
                <p>{t.issuedBy} <span className="text-ink font-medium">{selectedCert.issuer}</span></p>
                <p className="font-mono-tabular text-ink-subtle">
                  {selectedCert.issueDate}
                  {selectedCert.credentialId ? ` · ID: ${selectedCert.credentialId}` : ''}
                </p>
              </div>
              {selectedCert.verificationUrl && (
                <a
                  href={selectedCert.verificationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold"
                >
                  {t.verifyCredential}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {!isPreview && <PortfolioChatDrawer />}
    </div>
  );
}
