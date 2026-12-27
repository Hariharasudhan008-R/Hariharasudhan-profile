import { Timestamp } from 'firebase/firestore';

export type SectionKey =
  | 'hero'
  | 'about'
  | 'skills'
  | 'expertise'
  | 'projects'
  | 'certifications'
  | 'resume'
  | 'contact';

export type FontPairing =
  | 'editorial-grotesque'
  | 'architectural-serif'
  | 'modern-clean'
  | 'tech-space'
  | 'luxury-playfair'
  | 'cyber-orbitron'
  | 'anime-chakra'
  | 'regal-cinzel'
  | 'startup-poppins'
  | 'swiss-manrope'
  | 'avant-syne'
  | 'terminal-mono'
  | 'futurist-unbounded';
export type ThemeMode = 'dark' | 'light';
export type ProjectStatus = 'draft' | 'published';
export type SectionBgStyle = 'canvas' | 'surface' | 'subtle-grid' | 'image';

export interface ProfileData {
  fullName: string;
  title: string;
  location: string;
  availabilityNote: string;
  email: string;
  phone: string;
  website: string;
  bio: string;
  careerObjectives: string;
  avatarUrl: string;
  avatarMediaId: string;
  yearsExperience: string;
  shippedProducts: string;
  systemsUptime: string;
  openSourceStars: string;
  updatedAt?: Timestamp;
}

export interface HeroData {
  eyebrow: string;
  heading: string;
  highlightWord: string;
  subtitle: string;
  animatedRoles: string[];
  shortDescription: string;
  portraitUrl: string;
  portraitMediaId: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  animationsEnabled: boolean;
  updatedAt?: Timestamp;
}

export interface PersonalInfoRow {
  label: string;
  value: string;
}

export interface AboutData {
  heading: string;
  narrative: string;
  approach: string;
  personalInfo: PersonalInfoRow[];
  updatedAt?: Timestamp;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  location: string;
  description: string;
  order: number;
  updatedAt?: Timestamp;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  highlights: string[];
  order: number;
  updatedAt?: Timestamp;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  iconKey: string;
  iconMediaId: string;
  levelNote: string;
  order: number;
  enabled: boolean;
  updatedAt?: Timestamp;
}

export interface ExpertiseItem {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  technologies: string[];
  order: number;
  updatedAt?: Timestamp;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  category: string;
  coverUrl: string;
  coverMediaId: string;
  tags: string[];
  githubUrl: string;
  liveUrl: string;
  year: string;
  role: string;
  impactMetric: string;
  featured: boolean;
  status: ProjectStatus;
  order: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProjectImageItem {
  id: string;
  projectId: string;
  projectStatus: ProjectStatus;
  url: string;
  mediaId: string;
  caption: string;
  order: number;
  updatedAt?: Timestamp;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
  verificationUrl: string;
  imageUrl: string;
  imageMediaId: string;
  pdfMediaId: string;
  order: number;
  updatedAt?: Timestamp;
}

export interface ResumeData {
  title: string;
  summary: string;
  buttonLabel: string;
  fileName: string;
  pdfUrl: string;
  pdfMediaId: string;
  highlights: string[];
  updatedAt?: Timestamp;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  aiPriority?: '' | 'low' | 'medium' | 'high';
  aiCategory?: string;
  aiSummary?: string;
  aiDraftReply?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
  iconKey: string;
  order: number;
  enabled: boolean;
  updatedAt?: Timestamp;
}

export interface WebsiteSettingsData {
  siteTitle: string;
  brandWordmark: string;
  logoUrl: string;
  logoMediaId: string;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontPairing: FontPairing;
  defaultTheme: ThemeMode;
  seoTitle: string;
  metaDescription: string;
  footerText: string;
  copyrightText: string;
  updatedAt?: Timestamp;
}

export interface SectionSettingItem {
  key: SectionKey;
  label: string;
  visible: boolean;
  order: number;
  heading: string;
  description: string;
  backgroundStyle: SectionBgStyle;
  backgroundMediaId: string;
  backgroundImageUrl: string;
  updatedAt?: Timestamp;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  entity: string;
  summary: string;
  actorEmail: string;
  createdAt?: Timestamp;
}

export interface PortfolioSnapshot {
  profile: ProfileData;
  hero: HeroData;
  about: AboutData;
  education: EducationItem[];
  experience: ExperienceItem[];
  skills: SkillItem[];
  expertise: ExpertiseItem[];
  projects: ProjectItem[];
  projectImages: ProjectImageItem[];
  certifications: CertificationItem[];
  resume: ResumeData;
  socialLinks: SocialLinkItem[];
  settings: WebsiteSettingsData;
  sections: SectionSettingItem[];
}
