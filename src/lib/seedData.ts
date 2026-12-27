import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, logActivity } from './firebase';
import type {
  AboutData,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ExpertiseItem,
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

export const ASSETS = {
  portrait: '/assets/aistudio/sudhan_49bb7121.png',
  observability: '/src/assets/images/project_observability_platform_1798342912867.jpg',
  collab: '/src/assets/images/project_realtime_collab_1798342915428.jpg',
  ledger: '/src/assets/images/project_fintech_ledger_1798342916697.jpg',
  commerce: '/src/assets/images/project_edge_commerce_1798342916739.jpg',
  cert: '/src/assets/images/cert_cloud_architect_1798342917003.jpg',
};

export const DEFAULT_PROFILE: ProfileData = {
  fullName: 'HARIHARASUDHAN R',
  title: 'Aspiring AI Engineer · B.Tech Artificial Intelligence and Data Science',
  location: 'Pudukkottai, Tamilnadu, India',
  availabilityNote: 'Aspiring AI Engineer · Open to internships & entry-level roles',
  email: 'sudhanramesh450@gmail.com',
  phone: '8608139630',
  website: 'https://github.com/Hariharasudhan008-R',
  bio: 'I am HARIHARASUDHAN R, pursuing B.Tech in Artificial Intelligence and Data Science at Jeppiaar Institute of Technology (2025 — 2029). As an aspiring AI Engineer, I am building strong foundations in HTML, CSS, Python, and SQL.\n\nI enjoy turning data and core programming concepts into practical web dashboards and intelligent software solutions.',
  careerObjectives:
    'Motivated Data Science student with a strong interest in Python, SQL, data analysis, and data-driven solutions. Seeking internship opportunities to apply technical knowledge, develop practical skills, and contribute to real-world projects while continuously learning emerging technologies.',
  avatarUrl: ASSETS.portrait,
  avatarMediaId: '',
  yearsExperience: 'B.Tech AI & DS',
  shippedProducts: '4 Core',
  systemsUptime: 'KKC',
  openSourceStars: 'AI Engineer',
};

export const DEFAULT_HERO: HeroData = {
  eyebrow: 'Pudukkottai, Tamilnadu, India · Aspiring AI Engineer',
  heading: 'Aspiring AI Engineer building with data & code.',
  highlightWord: 'data & code.',
  subtitle: 'HARIHARASUDHAN R — B.Tech Artificial Intelligence and Data Science',
  animatedRoles: [
    'Aspiring AI Engineer',
    'B.Tech Artificial Intelligence and Data Science',
    'Python & SQL Developer',
    'Web Developer (HTML & CSS)',
  ],
  shortDescription:
    'Building practical web applications and data-driven projects with HTML, CSS, Python, and SQL while growing toward a career in Artificial Intelligence engineering.',
  portraitUrl: ASSETS.portrait,
  portraitMediaId: '',
  primaryCtaLabel: 'View My Work',
  primaryCtaUrl: '#projects',
  secondaryCtaLabel: 'Contact Me',
  secondaryCtaUrl: '#contact',
  animationsEnabled: true,
};

export const DEFAULT_ABOUT: AboutData = {
  heading: 'Learning deeply and building practical AI & data-driven software.',
  narrative:
    'I am currently pursuing a B.Tech in Artificial Intelligence and Data Science from Pudukkottai, Tamilnadu, India. My goal is to become an AI Engineer capable of turning raw data and algorithms into clear, useful products.\n\nI work with HTML, CSS, Python, and SQL—combining clean frontend interfaces with structured data management and scripting.',
  approach:
    'Strengthen the fundamentals first: clean HTML & CSS interfaces, readable Python logic, well-structured SQL queries, and steady progress in AI and Data Science.',
  personalInfo: [
    { label: 'Location', value: 'Pudukkottai, Tamilnadu, India' },
    { label: 'Education', value: 'B.Tech Artificial Intelligence and Data Science' },
    { label: 'Career Goal', value: 'Aspiring AI Engineer' },
    { label: 'Core Skills', value: 'HTML, CSS, Python, SQL' },
    { label: 'Languages', value: 'English, Tamil' },
  ],
};

export const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: 'edu_nitk',
    degree: 'B.Tech Artificial Intelligence and Data Science',
    institution: 'Jeppiaar Institute of Technology',
    period: '2025 — 2029',
    location: 'Kunnam, Tamilnadu, India',
    description: 'CGPA: 7.56 / 10. Areas of interest: Data Science, Machine Learning, Data Analytics, Python, SQL, and Web Technologies.',
    order: 0,
  },
  {
    id: 'edu_hsc',
    degree: 'HSC(12th)',
    institution: 'State Board',
    period: 'Completed',
    location: 'Tamilnadu, India',
    description: 'Percentage: 65.17%.',
    order: 1,
  },
  {
    id: 'edu_sslc',
    degree: 'SSLC (10th)',
    institution: 'State Board',
    period: 'Completed',
    location: 'Tamilnadu, India',
    description: 'Percentage: 60.4%.',
    order: 2,
  },
];

export const DEFAULT_EXPERIENCE: ExperienceItem[] = [
  {
    id: 'exp_meridian',
    role: 'Aspiring AI Engineer & Student Developer',
    company: 'Academic & Personal Projects',
    period: 'Present',
    location: 'Pudukkottai, Tamilnadu, India',
    highlights: [
      'Built and deployed the KKC Village Dashboard project (live on Vercel and GitHub).',
      'Developing strong hands-on foundations in HTML, CSS, Python, and SQL.',
      'Pursuing B.Tech Artificial Intelligence and Data Science at Jeppiaar Institute of Technology (2025 — 2029).',
    ],
    order: 0,
  },
];

export const DEFAULT_SKILLS: SkillItem[] = [
  { id: 'sk_html', name: 'HTML', category: 'Web', iconKey: 'code', iconMediaId: '', levelNote: 'Core', order: 0, enabled: true },
  { id: 'sk_css', name: 'CSS', category: 'Web', iconKey: 'palette', iconMediaId: '', levelNote: 'Core', order: 1, enabled: true },
  { id: 'sk_py', name: 'Python', category: 'Programming & Data', iconKey: 'terminal', iconMediaId: '', levelNote: 'Core', order: 2, enabled: true },
  { id: 'sk_sql', name: 'SQL', category: 'Programming & Data', iconKey: 'database', iconMediaId: '', levelNote: 'Core', order: 3, enabled: true },
];

export const DEFAULT_EXPERTISE: ExpertiseItem[] = [
  {
    id: 'ext_ai',
    title: 'AI Engineering Foundations',
    description: 'Building toward an AI Engineer career by studying Artificial Intelligence, Data Science concepts, and practical Python workflows.',
    iconKey: 'sparkles',
    technologies: ['Python', 'Artificial Intelligence', 'Data Science'],
    order: 0,
  },
  {
    id: 'ext_frontend',
    title: 'Web Fundamentals',
    description: 'Creating clean, responsive web pages and dashboard layouts using semantic HTML and modern CSS.',
    iconKey: 'layers',
    technologies: ['HTML', 'CSS', 'Responsive Design'],
    order: 1,
  },
  {
    id: 'ext_systems',
    title: 'SQL & Data Handling',
    description: 'Structuring, querying, and organizing datasets reliably with SQL to power clear dashboards and data-driven applications.',
    iconKey: 'database',
    technologies: ['SQL', 'Python', 'Data Management'],
    order: 2,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'proj_kkc_village',
    title: 'KKC Village Dashboard',
    slug: 'kkc-village-dashboard',
    summary: 'Community information portal for Karuppukurichi village featuring bus timings, water supply schedules, post office details, events, alerts, and an admin panel.',
    description:
      'KKC (Karuppukurichi) Village Dashboard is a live community portal serving Poovalur Post Office, Avudaiyarkovil Taluk, Pudukkottai District.\n\nKey features include live TNSTC bus timing countdowns, daily drinking water supply schedules, post office hours and map access, emergency SOS ticker (112 / 108 / Police), village images & videos, events, news & alerts, voice notes, doubts & feedback, theme & style customization, multi-language support, and a built-in Admin dashboard.\n\nLive demo: https://kkc-village-dashboard-loard.vercel.app\nGitHub: https://github.com/Hariharasudhan008-R/kkc-village-dashboard',
    category: 'Dashboard',
    coverUrl: '/assets/aistudio/file_0000000018009211aa602ed550d7e380_561887e5.png',
    coverMediaId: '',
    tags: ['HTML', 'CSS', 'Python', 'SQL'],
    githubUrl: 'https://github.com/Hariharasudhan008-R/kkc-village-dashboard',
    liveUrl: 'https://kkc-village-dashboard-loard.vercel.app',
    year: '2026',
    role: 'Developer',
    impactMetric: 'Live on Vercel',
    featured: true,
    status: 'published',
    order: 0,
  },
  {
    id: 'proj_agri_ai',
    title: 'AI-Powered Agricultural Business Opportunity & Profit Prediction System',
    slug: 'ai-agricultural-profit-prediction',
    summary: 'An AI-based system designed to identify agricultural business opportunities and predict potential profit using market-related factors.',
    description:
      'Developing an AI-based system to identify agricultural business opportunities and predict potential profit.\n\nUses agricultural and market-related factors to support data-driven business decisions and help users compare opportunities to make informed agricultural investment decisions.',
    category: 'AI & Data Science',
    coverUrl: ASSETS.ledger,
    coverMediaId: '',
    tags: ['Python', 'Data Science', 'Machine Learning', 'SQL'],
    githubUrl: 'https://github.com/Hariharasudhan008-R',
    liveUrl: '',
    year: '2026',
    role: 'Developer',
    impactMetric: 'In Development',
    featured: false,
    status: 'published',
    order: 1,
  },
];

export const DEFAULT_PROJECT_IMAGES: ProjectImageItem[] = [];

export const DEFAULT_CERTIFICATIONS: CertificationItem[] = [];

export const DEFAULT_RESUME: ResumeData = {
  title: 'HARIHARASUDHAN R — Resume',
  summary:
    'Motivated Data Science student with a strong interest in Python, SQL, data analysis, and data-driven solutions. Seeking internship opportunities as an ML Engineer, Data Analyst, Data Scientist, or Data Science Intern.',
  buttonLabel: 'Download Resume PDF',
  fileName: 'HARIHARASUDHAN_R_Resume.pdf',
  pdfUrl: '/assets/aistudio/resume_b425bb91.pdf',
  pdfMediaId: '',
  highlights: [
    'B.Tech AI & Data Science — Jeppiaar Institute of Technology (2025 — 2029) · CGPA: 7.56 / 10',
    'Technical Skills: Python, SQL, HTML, CSS · Areas of Interest: Data Science, ML, Data Analytics',
    'Projects: KKC Village Dashboard (Vercel) & AI-Powered Agricultural Business Opportunity & Profit Prediction System',
    'Strengths: Problem Solving, Quick Learning, Teamwork, Logical Thinking, Adaptability',
  ],
};

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  { id: 'soc_github', platform: 'GitHub', label: 'GitHub', url: 'https://github.com/Hariharasudhan008-R', iconKey: 'github', order: 0, enabled: true },
  { id: 'soc_linkedin', platform: 'LinkedIn', label: 'LinkedIn', url: 'https://www.linkedin.com/in/hariharasudhan-r-850866379?utm_source=share_via&utm_content=profile&utm_medium=member_android', iconKey: 'linkedin', order: 1, enabled: true },
  { id: 'soc_x', platform: 'X', label: 'X (@HARIHARASU21589)', url: 'https://x.com/HARIHARASU21589', iconKey: 'x', order: 2, enabled: true },
  { id: 'soc_bluesky', platform: 'Bluesky', label: 'Bluesky (@sudhan008.bsky.social)', url: 'https://bsky.app/profile/sudhan008.bsky.social', iconKey: 'bluesky', order: 3, enabled: true },
  { id: 'soc_reddit', platform: 'Reddit', label: 'Reddit (u/sudhan0008)', url: 'https://www.reddit.com/user/sudhan0008/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button', iconKey: 'reddit', order: 4, enabled: true },
  { id: 'soc_email', platform: 'Email', label: 'Email', url: 'mailto:sudhanramesh450@gmail.com', iconKey: 'mail', order: 5, enabled: true },
];

export const DEFAULT_SETTINGS: WebsiteSettingsData = {
  siteTitle: 'Hariharaharasudhan',
  brandWordmark: 'HARIHARASUDHAN R',
  logoUrl: '',
  logoMediaId: '',
  faviconUrl: '',
  primaryColor: '#050505',
  secondaryColor: '#0f0f12',
  accentColor: '#f2b705',
  fontPairing: 'editorial-grotesque',
  defaultTheme: 'dark',
  seoTitle: 'HARIHARASUDHAN R — Aspiring AI Engineer | B.Tech AI & Data Science',
  metaDescription:
    'Portfolio of HARIHARASUDHAN R, aspiring AI Engineer pursuing B.Tech Artificial Intelligence and Data Science in Pudukkottai, Tamilnadu, India.',
  footerText: 'Pudukkottai, Tamilnadu, India.',
  copyrightText: '© 2026 HARIHARASUDHAN R. All rights reserved.',
};

export const DEFAULT_SECTIONS: SectionSettingItem[] = [
  { key: 'hero', label: 'Home', visible: true, order: 0, heading: '', description: '', backgroundStyle: 'canvas', backgroundMediaId: '', backgroundImageUrl: '' },
  { key: 'about', label: 'About', visible: true, order: 1, heading: 'About', description: 'Background, goals, education, and technical focus.', backgroundStyle: 'surface', backgroundMediaId: '', backgroundImageUrl: '' },
  { key: 'skills', label: 'Skills', visible: true, order: 2, heading: 'Technical Skills', description: 'Core web, programming, and database skills.', backgroundStyle: 'canvas', backgroundMediaId: '', backgroundImageUrl: '' },
  { key: 'expertise', label: 'Expertise', visible: true, order: 3, heading: 'Focus Areas', description: 'Foundations guiding my path as an aspiring AI Engineer.', backgroundStyle: 'surface', backgroundMediaId: '', backgroundImageUrl: '' },
  { key: 'projects', label: 'Projects', visible: true, order: 4, heading: 'Selected Projects', description: 'Featured work including KKC Village Dashboard on GitHub.', backgroundStyle: 'canvas', backgroundMediaId: '', backgroundImageUrl: '' },
  { key: 'certifications', label: 'Certifications', visible: true, order: 5, heading: 'Certifications', description: 'Verified learning credentials and certificates.', backgroundStyle: 'surface', backgroundMediaId: '', backgroundImageUrl: '' },
  { key: 'resume', label: 'Resume', visible: true, order: 6, heading: 'Resume', description: 'Concise overview and downloadable curriculum vitae.', backgroundStyle: 'canvas', backgroundMediaId: '', backgroundImageUrl: '' },
  { key: 'contact', label: 'Contact', visible: true, order: 7, heading: 'Start a Conversation', description: 'I am a student. Feel free to reach out for internships, projects, or collaboration.', backgroundStyle: 'surface', backgroundMediaId: '', backgroundImageUrl: '' },
];

export const DEFAULT_SNAPSHOT: PortfolioSnapshot = {
  profile: DEFAULT_PROFILE,
  hero: DEFAULT_HERO,
  about: DEFAULT_ABOUT,
  education: DEFAULT_EDUCATION,
  experience: DEFAULT_EXPERIENCE,
  skills: DEFAULT_SKILLS,
  expertise: DEFAULT_EXPERTISE,
  projects: DEFAULT_PROJECTS,
  projectImages: DEFAULT_PROJECT_IMAGES,
  certifications: DEFAULT_CERTIFICATIONS,
  resume: DEFAULT_RESUME,
  socialLinks: DEFAULT_SOCIAL_LINKS,
  settings: DEFAULT_SETTINGS,
  sections: DEFAULT_SECTIONS,
};

export async function seedPortfolioDatabase(adminEmail: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    const ts = serverTimestamp();

    batch.set(doc(db, 'system', 'bootstrap'), {
      seeded: true,
      seededBy: adminEmail,
      seededAt: ts,
    });

    batch.set(doc(db, 'profiles', 'main'), { ...DEFAULT_PROFILE, updatedAt: ts });
    batch.set(doc(db, 'hero_content', 'main'), { ...DEFAULT_HERO, updatedAt: ts });
    batch.set(doc(db, 'about_content', 'main'), { ...DEFAULT_ABOUT, updatedAt: ts });
    batch.set(doc(db, 'resume', 'main'), { ...DEFAULT_RESUME, updatedAt: ts });
    batch.set(doc(db, 'website_settings', 'main'), { ...DEFAULT_SETTINGS, updatedAt: ts });

    for (const item of DEFAULT_EDUCATION) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'education', id), { ...rest, updatedAt: ts });
    }
    for (const item of DEFAULT_EXPERIENCE) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'experience', id), { ...rest, updatedAt: ts });
    }
    for (const item of DEFAULT_SKILLS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'skills', id), { ...rest, updatedAt: ts });
    }
    for (const item of DEFAULT_EXPERTISE) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'expertise', id), { ...rest, updatedAt: ts });
    }
    for (const item of DEFAULT_PROJECTS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'projects', id), { ...rest, createdAt: ts, updatedAt: ts });
    }
    for (const item of DEFAULT_PROJECT_IMAGES) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'project_images', id), { ...rest, updatedAt: ts });
    }
    for (const item of DEFAULT_CERTIFICATIONS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'certifications', id), { ...rest, updatedAt: ts });
    }
    for (const item of DEFAULT_SOCIAL_LINKS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'social_links', id), { ...rest, updatedAt: ts });
    }
    // Remove legacy placeholder docs from earlier seed if present
    batch.delete(doc(db, 'social_links', 'soc_instagram'));
    batch.delete(doc(db, 'social_links', 'soc_youtube'));
    batch.delete(doc(db, 'education', 'edu_systems_cert'));
    batch.delete(doc(db, 'experience', 'exp_kinetik'));
    batch.delete(doc(db, 'experience', 'exp_northstar'));
    for (const oldSkillId of [
      'sk_ts',
      'sk_go',
      'sk_react',
      'sk_next',
      'sk_node',
      'sk_tailwind',
      'sk_firestore',
      'sk_pg',
      'sk_redis',
      'sk_k8s',
      'sk_git',
      'sk_docker',
      'sk_figma',
      'sk_otel',
    ]) {
      batch.delete(doc(db, 'skills', oldSkillId));
    }
    batch.delete(doc(db, 'expertise', 'ext_cms'));
    for (const oldProjId of [
      'proj_pulse_trace',
      'proj_atelier_canvas',
      'proj_meridian_ledger',
      'proj_forma_commerce',
    ]) {
      batch.delete(doc(db, 'projects', oldProjId));
    }
    batch.delete(doc(db, 'project_images', 'pimg_pulse_1'));
    batch.delete(doc(db, 'project_images', 'pimg_pulse_2'));
    for (const oldCertId of ['cert_gcp_pca', 'cert_cka', 'cert_aws_sa']) {
      batch.delete(doc(db, 'certifications', oldCertId));
    }

    for (const item of DEFAULT_SECTIONS) {
      batch.set(doc(db, 'section_settings', item.key), { ...item, updatedAt: ts });
    }

    await batch.commit();
    await logActivity('seed', 'system', 'Synced portfolio content for HARIHARASUDHAN R');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'system/bootstrap');
  }
}
