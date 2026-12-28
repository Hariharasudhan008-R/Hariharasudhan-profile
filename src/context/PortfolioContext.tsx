import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  where,
  type DocumentData,
  type DocumentReference,
  type DocumentSnapshot,
  type Query,
  type QuerySnapshot,
} from 'firebase/firestore';
import { db, handleFirestoreError, isFirebaseConfigured, OperationType } from '../lib/firebase';
import { DEFAULT_SNAPSHOT } from '../lib/seedData';
import { getAnimeThemeById } from '../lib/themes';
import type {
  AboutData,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ExpertiseItem,
  FontPairing,
  HeroData,
  PortfolioSnapshot,
  ProfileData,
  ProjectImageItem,
  ProjectItem,
  ResumeData,
  SectionSettingItem,
  SkillItem,
  SocialLinkItem,
  WebsiteSettingsData,
} from '../types/portfolio';
import { useAuth } from './AuthContext';

interface PortfolioContextValue {
  data: PortfolioSnapshot;
  loading: boolean;
  hasLiveData: boolean;
  error: string | null;
  activeTheme: 'dark' | 'light';
  activeAnimeThemeId: string | null;
  setAnimeTheme: (id: string | null) => void;
  toggleThemeOverride: () => void;
  getPublishedContextText: () => string;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);
const CACHE_KEY = 'portfolio_snapshot_v2';
const THEME_VARS_KEY = 'portfolio_theme_vars_v1';

function loadCachedSnapshot(): Partial<PortfolioSnapshot> | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PortfolioSnapshot>;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function sortByOrder<T extends { order?: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useAuth();
  const cached = useMemo(() => loadCachedSnapshot(), []);
  const [profile, setProfile] = useState<ProfileData>(cached?.profile ?? DEFAULT_SNAPSHOT.profile);
  const [hero, setHero] = useState<HeroData>(cached?.hero ?? DEFAULT_SNAPSHOT.hero);
  const [about, setAbout] = useState<AboutData>(cached?.about ?? DEFAULT_SNAPSHOT.about);
  const [education, setEducation] = useState<EducationItem[]>(cached?.education ?? DEFAULT_SNAPSHOT.education);
  const [experience, setExperience] = useState<ExperienceItem[]>(cached?.experience ?? DEFAULT_SNAPSHOT.experience);
  const [skills, setSkills] = useState<SkillItem[]>(cached?.skills ?? DEFAULT_SNAPSHOT.skills);
  const [expertise, setExpertise] = useState<ExpertiseItem[]>(cached?.expertise ?? DEFAULT_SNAPSHOT.expertise);
  const [projects, setProjects] = useState<ProjectItem[]>(cached?.projects ?? DEFAULT_SNAPSHOT.projects);
  const [projectImages, setProjectImages] = useState<ProjectImageItem[]>(cached?.projectImages ?? DEFAULT_SNAPSHOT.projectImages);
  const [certifications, setCertifications] = useState<CertificationItem[]>(cached?.certifications ?? DEFAULT_SNAPSHOT.certifications);
  const [resume, setResume] = useState<ResumeData>(cached?.resume ?? DEFAULT_SNAPSHOT.resume);
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(cached?.socialLinks ?? DEFAULT_SNAPSHOT.socialLinks);
  const [settings, setSettings] = useState<WebsiteSettingsData>(cached?.settings ?? DEFAULT_SNAPSHOT.settings);
  const [sections, setSections] = useState<SectionSettingItem[]>(cached?.sections ?? DEFAULT_SNAPSHOT.sections);

  const [hasLiveData, setHasLiveData] = useState(Boolean(cached?.profile));
  const hasLiveRef = React.useRef(Boolean(cached?.profile));
  const [loading, setLoading] = useState(!cached?.profile);
  const [error, setError] = useState<string | null>(null);
  const [themeOverride, setThemeOverride] = useState<'dark' | 'light' | null>(null);
  const [activeAnimeThemeId, setActiveAnimeThemeId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem('portfolio_anime_theme') || null;
    } catch {
      return null;
    }
  });

  const setAnimeTheme = (id: string | null) => {
    setActiveAnimeThemeId(id);
    setThemeOverride(null);
    try {
      if (id) window.localStorage.setItem('portfolio_anime_theme', id);
      else window.localStorage.removeItem('portfolio_anime_theme');
    } catch {
      // Ignore storage failures
    }
  };

  useEffect(() => {
    hasLiveRef.current = hasLiveData;
  }, [hasLiveData]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const unsubs: Array<() => void> = [];

    const onErr = (op: OperationType, path: string) => (err: Error) => {
      if (cancelled) return;
      setError(err.message);
      try {
        handleFirestoreError(err, op, path);
      } catch {
        // Logged via handleFirestoreError; keep UI resilient
      }
    };

    // Public visitors & Googlebot use one-shot getDoc/getDocs to avoid long-lived
    // Firestore Listen/channel XHR streams timing out in Google Search Console & Lighthouse.
    // Authenticated admins keep real-time onSnapshot listeners.
    const subDoc = (
      ref: DocumentReference<DocumentData>,
      onNext: (snap: DocumentSnapshot<DocumentData>) => void,
      op: OperationType,
      path: string,
    ) => {
      if (isAdmin) {
        unsubs.push(onSnapshot(ref, onNext, onErr(op, path)));
      } else {
        getDoc(ref)
          .then((snap) => {
            if (!cancelled) onNext(snap);
          })
          .catch((err) => onErr(op, path)(err as Error));
      }
    };

    const subCol = (
      q: Query<DocumentData>,
      onNext: (snap: QuerySnapshot<DocumentData>) => void,
      op: OperationType,
      path: string,
    ) => {
      if (isAdmin) {
        unsubs.push(onSnapshot(q, onNext, onErr(op, path)));
      } else {
        getDocs(q)
          .then((snap) => {
            if (!cancelled) onNext(snap);
          })
          .catch((err) => onErr(op, path)(err as Error));
      }
    };

    subDoc(
      doc(db, 'profiles', 'main'),
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as ProfileData);
          setHasLiveData(true);
        }
        setLoading(false);
      },
      OperationType.GET,
      'profiles/main',
    );

    subDoc(
      doc(db, 'hero_content', 'main'),
      (snap) => {
        if (snap.exists()) setHero(snap.data() as HeroData);
      },
      OperationType.GET,
      'hero_content/main',
    );

    subDoc(
      doc(db, 'about_content', 'main'),
      (snap) => {
        if (snap.exists()) setAbout(snap.data() as AboutData);
      },
      OperationType.GET,
      'about_content/main',
    );

    subDoc(
      doc(db, 'resume', 'main'),
      (snap) => {
        if (snap.exists()) setResume(snap.data() as ResumeData);
      },
      OperationType.GET,
      'resume/main',
    );

    subDoc(
      doc(db, 'website_settings', 'main'),
      (snap) => {
        if (snap.exists()) setSettings(snap.data() as WebsiteSettingsData);
      },
      OperationType.GET,
      'website_settings/main',
    );

    subCol(
      query(collection(db, 'education'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          setEducation(sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EducationItem, 'id'>) }))));
        } else {
          setEducation(DEFAULT_SNAPSHOT.education);
        }
      },
      OperationType.LIST,
      'education',
    );

    subCol(
      query(collection(db, 'experience'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          setExperience(sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ExperienceItem, 'id'>) }))));
        } else {
          setExperience(DEFAULT_SNAPSHOT.experience);
        }
      },
      OperationType.LIST,
      'experience',
    );

    const skillsQuery = isAdmin
      ? query(collection(db, 'skills'), limit(100))
      : query(collection(db, 'skills'), where('enabled', '==', true), limit(100));
    subCol(
      skillsQuery,
      (snap) => {
        if (!snap.empty) {
          setSkills(sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SkillItem, 'id'>) }))));
        } else {
          setSkills(DEFAULT_SNAPSHOT.skills);
        }
      },
      OperationType.LIST,
      'skills',
    );

    subCol(
      query(collection(db, 'expertise'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          setExpertise(sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ExpertiseItem, 'id'>) }))));
        } else {
          setExpertise(DEFAULT_SNAPSHOT.expertise);
        }
      },
      OperationType.LIST,
      'expertise',
    );

    const projectsQuery = isAdmin
      ? query(collection(db, 'projects'), limit(100))
      : query(collection(db, 'projects'), where('status', '==', 'published'), limit(100));
    subCol(
      projectsQuery,
      (snap) => {
        if (!snap.empty) {
          setProjects(sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))));
        } else {
          setProjects(DEFAULT_SNAPSHOT.projects);
        }
      },
      OperationType.LIST,
      'projects',
    );

    const projectImgQuery = isAdmin
      ? query(collection(db, 'project_images'), limit(150))
      : query(collection(db, 'project_images'), where('projectStatus', '==', 'published'), limit(150));
    subCol(
      projectImgQuery,
      (snap) => {
        if (!snap.empty) {
          setProjectImages(sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectImageItem, 'id'>) }))));
        } else {
          setProjectImages(DEFAULT_SNAPSHOT.projectImages);
        }
      },
      OperationType.LIST,
      'project_images',
    );

    subCol(
      query(collection(db, 'certifications'), limit(60)),
      (snap) => {
        if (!snap.empty) {
          setCertifications(sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CertificationItem, 'id'>) }))));
        } else if (hasLiveRef.current) {
          setCertifications([]);
        }
      },
      OperationType.LIST,
      'certifications',
    );

    const socialQuery = isAdmin
      ? query(collection(db, 'social_links'), limit(30))
      : query(collection(db, 'social_links'), where('enabled', '==', true), limit(30));
    subCol(
      socialQuery,
      (snap) => {
        if (!snap.empty) {
          const liveLinks = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SocialLinkItem, 'id'>),
          }));
          const existingIds = new Set(liveLinks.map((l) => l.id));
          const existingKeys = new Set(liveLinks.map((l) => (l.iconKey || '').toLowerCase()));
          const merged = [...liveLinks];
          for (const def of DEFAULT_SNAPSHOT.socialLinks) {
            const key = (def.iconKey || '').toLowerCase();
            const isNewProfile =
              def.id === 'soc_x' || def.id === 'soc_bluesky' || def.id === 'soc_reddit';
            if (isNewProfile && !existingIds.has(def.id) && !existingKeys.has(key)) {
              merged.push(def);
            }
          }
          // Keep Email neatly at the end when merging new profiles
          merged.sort((a, b) => {
            const aIsMail = a.iconKey === 'mail' || a.iconKey === 'email';
            const bIsMail = b.iconKey === 'mail' || b.iconKey === 'email';
            if (aIsMail !== bIsMail) return aIsMail ? 1 : -1;
            return (a.order ?? 0) - (b.order ?? 0);
          });
          setSocialLinks(merged);
        } else if (hasLiveRef.current) {
          setSocialLinks([]);
        }
      },
      OperationType.LIST,
      'social_links',
    );

    subCol(
      query(collection(db, 'section_settings'), limit(20)),
      (snap) => {
        if (!snap.empty) {
          setSections(sortByOrder(snap.docs.map((d) => d.data() as SectionSettingItem)));
        }
      },
      OperationType.LIST,
      'section_settings',
    );

    return () => {
      cancelled = true;
      unsubs.forEach((u) => u());
    };
  }, [isAdmin]);

  const selectedAnimeTheme = getAnimeThemeById(activeAnimeThemeId);
  const activeTheme: 'dark' | 'light' =
    themeOverride ?? selectedAnimeTheme?.mode ?? settings.defaultTheme ?? 'dark';

  // Apply theme (including optional anime palette), accent colors, font pairing, and SEO meta live
  useEffect(() => {
    const root = document.documentElement;
    if (activeTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (selectedAnimeTheme && !themeOverride) {
      root.style.setProperty('--canvas', selectedAnimeTheme.canvas);
      root.style.setProperty('--surface', selectedAnimeTheme.surface);
      root.style.setProperty('--surface-muted', selectedAnimeTheme.surfaceMuted);
      root.style.setProperty('--line', selectedAnimeTheme.line);
      root.style.setProperty('--ink', selectedAnimeTheme.ink);
      root.style.setProperty('--ink-muted', selectedAnimeTheme.inkMuted);
      root.style.setProperty('--ink-subtle', selectedAnimeTheme.inkSubtle);
      root.style.setProperty('--accent', selectedAnimeTheme.accent);
      root.style.setProperty('--accent-contrast', selectedAnimeTheme.accentContrast);
    } else {
      // Clear anime-only overrides so standard dark/light tokens take effect cleanly
      root.style.removeProperty('--surface-muted');
      root.style.removeProperty('--line');
      root.style.removeProperty('--ink');
      root.style.removeProperty('--ink-muted');
      root.style.removeProperty('--ink-subtle');
      root.style.removeProperty('--accent-contrast');

      if (settings.accentColor) {
        root.style.setProperty('--accent', settings.accentColor);
      } else {
        root.style.removeProperty('--accent');
      }
      if (activeTheme === 'dark' && settings.primaryColor) {
        root.style.setProperty('--canvas', settings.primaryColor);
      } else if (activeTheme === 'light') {
        root.style.setProperty('--canvas', '#fafafa');
      }
      if (activeTheme === 'dark' && settings.secondaryColor) {
        root.style.setProperty('--surface', settings.secondaryColor);
      } else if (activeTheme === 'light') {
        root.style.setProperty('--surface', '#ffffff');
      }
    }

    if (!root.dataset.customFont) {
      const fontMap: Record<FontPairing, { display: string; body: string }> = {
        'editorial-grotesque': { display: '"Bricolage Grotesque", sans-serif', body: '"DM Sans", sans-serif' },
        'architectural-serif': { display: '"Fraunces", serif', body: '"DM Sans", sans-serif' },
        'modern-clean': { display: '"DM Sans", sans-serif', body: '"DM Sans", sans-serif' },
        'tech-space': { display: '"Space Grotesk", sans-serif', body: '"Inter", sans-serif' },
        'luxury-playfair': { display: '"Playfair Display", serif', body: '"Inter", sans-serif' },
        'cyber-orbitron': { display: '"Orbitron", sans-serif', body: '"Space Grotesk", sans-serif' },
        'anime-chakra': { display: '"Chakra Petch", sans-serif', body: '"Inter", sans-serif' },
        'regal-cinzel': { display: '"Cinzel", serif', body: '"DM Sans", sans-serif' },
        'startup-poppins': { display: '"Poppins", sans-serif', body: '"Inter", sans-serif' },
        'swiss-manrope': { display: '"Manrope", sans-serif', body: '"Inter", sans-serif' },
        'avant-syne': { display: '"Syne", sans-serif', body: '"DM Sans", sans-serif' },
        'terminal-mono': { display: '"JetBrains Mono", monospace', body: '"IBM Plex Sans", sans-serif' },
        'futurist-unbounded': { display: '"Unbounded", sans-serif', body: '"Space Grotesk", sans-serif' },
      };
      const chosen = fontMap[settings.fontPairing] || fontMap['editorial-grotesque'];
      root.style.setProperty('--font-display', chosen.display);
      root.style.setProperty('--font-body', chosen.body);
    }

    const titleText = settings.seoTitle || settings.siteTitle;
    if (titleText) document.title = titleText;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && settings.metaDescription) {
      descMeta.setAttribute('content', settings.metaDescription);
    }

    if (settings.faviconUrl) {
      let icon = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!icon) {
        icon = document.createElement('link');
        icon.rel = 'icon';
        document.head.appendChild(icon);
      }
      icon.href = settings.faviconUrl;
    }
    try {
      const vars: Record<string, string> = { mode: activeTheme };
      const keys = ['--canvas', '--surface', '--surface-muted', '--line', '--ink', '--ink-muted', '--ink-subtle', '--accent', '--accent-contrast'];
      keys.forEach((k) => {
        const val = root.style.getPropertyValue(k).trim();
        if (val) vars[k] = val;
      });
      window.localStorage.setItem(THEME_VARS_KEY, JSON.stringify(vars));
    } catch {
      // Ignore storage failures
    }
  }, [activeTheme, selectedAnimeTheme, themeOverride, settings]);

  // Persist latest live snapshot for instant zero-flash load on next visit
  useEffect(() => {
    if (!hasLiveData) return;
    const timer = window.setTimeout(() => {
      try {
        const snap: PortfolioSnapshot = {
          profile,
          hero,
          about,
          education,
          experience,
          skills,
          expertise,
          projects,
          projectImages,
          certifications,
          resume,
          socialLinks,
          settings,
          sections,
        };
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(snap));
      } catch {
        // Ignore quota errors (e.g. very large inline base64 images)
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [hasLiveData, profile, hero, about, education, experience, skills, expertise, projects, projectImages, certifications, resume, socialLinks, settings, sections]);

  const data = useMemo<PortfolioSnapshot>(
    () => ({
      profile,
      hero,
      about,
      education,
      experience,
      skills,
      expertise,
      projects,
      projectImages,
      certifications,
      resume,
      socialLinks,
      settings,
      sections,
    }),
    [
      profile,
      hero,
      about,
      education,
      experience,
      skills,
      expertise,
      projects,
      projectImages,
      certifications,
      resume,
      socialLinks,
      settings,
      sections,
    ],
  );

  const getPublishedContextText = () => {
    const publishedProjects = projects.filter((p) => p.status === 'published');
    const enabledSkills = skills.filter((s) => s.enabled);
    return [
      `Name: ${profile.fullName}`,
      `Title: ${profile.title}`,
      `Location: ${profile.location}`,
      `Availability: ${profile.availabilityNote}`,
      `Bio: ${profile.bio}`,
      `Career Objectives: ${profile.careerObjectives}`,
      `Metrics: ${profile.yearsExperience} experience, ${profile.shippedProducts} shipped products, ${profile.systemsUptime} uptime, ${profile.openSourceStars} OSS stars`,
      `Experience:\n${experience.map((e) => `- ${e.role} at ${e.company} (${e.period}): ${e.highlights.join('; ')}`).join('\n')}`,
      `Education:\n${education.map((e) => `- ${e.degree}, ${e.institution} (${e.period})`).join('\n')}`,
      `Skills: ${enabledSkills.map((s) => `${s.name} (${s.category})`).join(', ')}`,
      `Expertise:\n${expertise.map((e) => `- ${e.title}: ${e.description} [${e.technologies.join(', ')}]`).join('\n')}`,
      `Published Projects:\n${publishedProjects
        .map((p) => `- ${p.title} (${p.year}, ${p.category}): ${p.summary}. Stack: ${p.tags.join(', ')}. Impact: ${p.impactMetric}.`)
        .join('\n')}`,
      `Certifications:\n${certifications.map((c) => `- ${c.title} by ${c.issuer} (${c.issueDate})`).join('\n')}`,
      `Resume highlights: ${resume.highlights.join('; ')}`,
    ]
      .join('\n\n')
      .slice(0, 11500);
  };

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        hasLiveData,
        error,
        activeTheme,
        activeAnimeThemeId,
        setAnimeTheme,
        toggleThemeOverride: () => {
          setActiveAnimeThemeId(null);
          try {
            window.localStorage.removeItem('portfolio_anime_theme');
          } catch {
            // Ignore storage failures
          }
          setThemeOverride((prev) => ((prev ?? activeTheme) === 'dark' ? 'light' : 'dark'));
        },
        getPublishedContextText,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
