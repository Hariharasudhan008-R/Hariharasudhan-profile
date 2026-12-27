import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  PROFILE_LOCALIZATIONS,
  SUPPORTED_LANGUAGES,
  UI_TRANSLATIONS,
  type LanguageCode,
  type LanguageMeta,
  type ProfileLocalizedContent,
  type UiStrings,
} from '../lib/translations';

const STORAGE_KEY = 'portfolio_lang_v1';

function isValidLang(value: string | null): value is LanguageCode {
  return SUPPORTED_LANGUAGES.some((l) => l.code === value);
}

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  languages: LanguageMeta[];
  currentMeta: LanguageMeta;
  t: UiStrings;
  content: ProfileLocalizedContent;
  translateSectionLabel: (key: string, fallback: string) => string;
  translateSectionHeading: (key: string, fallback: string) => string;
  translateSectionDescription: (key: string, fallback: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidLang(saved)) return saved;
    } catch {
      // Ignore storage errors inside restricted frames
    }
    return 'en';
  });

  const currentMeta = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0],
    [language],
  );

  useEffect(() => {
    document.documentElement.lang = currentMeta.code;
    document.documentElement.dir = currentMeta.dir;
    try {
      window.localStorage.setItem(STORAGE_KEY, currentMeta.code);
    } catch {
      // Ignore storage errors
    }
  }, [currentMeta]);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
  }, []);

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;
  const content = PROFILE_LOCALIZATIONS[language] || PROFILE_LOCALIZATIONS.en;

  const translateSectionLabel = useCallback(
    (key: string, fallback: string) => {
      if (language === 'en') return fallback;
      switch (key) {
        case 'hero':
          return t.navHome;
        case 'about':
          return t.navAbout;
        case 'skills':
          return t.navSkills;
        case 'expertise':
          return t.navExpertise;
        case 'projects':
          return t.navProjects;
        case 'certifications':
          return t.navCertifications;
        case 'resume':
          return t.navResume;
        case 'contact':
          return t.navContact;
        default:
          return fallback;
      }
    },
    [language, t],
  );

  const translateSectionHeading = useCallback(
    (key: string, fallback: string) => {
      if (language === 'en') return fallback;
      switch (key) {
        case 'about':
          return t.aboutLabel;
        case 'skills':
          return t.skillsHeading;
        case 'expertise':
          return t.expertiseHeading;
        case 'projects':
          return t.projectsHeading;
        case 'certifications':
          return t.certificationsHeading;
        case 'resume':
          return t.resumeHeading;
        case 'contact':
          return t.contactHeading;
        default:
          return fallback;
      }
    },
    [language, t],
  );

  const translateSectionDescription = useCallback(
    (key: string, fallback: string) => {
      if (language === 'en') return fallback;
      switch (key) {
        case 'skills':
          return t.skillsDescription;
        case 'expertise':
          return t.expertiseDescription;
        case 'projects':
          return t.projectsDescription;
        case 'certifications':
          return t.certificationsDescription;
        case 'resume':
          return t.resumeDescription;
        case 'contact':
          return t.contactDescription;
        default:
          return fallback;
      }
    },
    [language, t],
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      languages: SUPPORTED_LANGUAGES,
      currentMeta,
      t,
      content,
      translateSectionLabel,
      translateSectionHeading,
      translateSectionDescription,
    }),
    [
      language,
      setLanguage,
      currentMeta,
      t,
      content,
      translateSectionLabel,
      translateSectionHeading,
      translateSectionDescription,
    ],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
