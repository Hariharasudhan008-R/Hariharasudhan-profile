import React, { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  Award,
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  Film,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Palette,
  Share2,
  Sparkles,
  Type,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { usePortfolio } from '../../context/PortfolioContext';
import type { ActivityLogItem, ContactMessageItem } from '../../types/portfolio';
import { AdminOverview } from './AdminOverview';
import { ProfileManager } from './ProfileManager';
import { HeroManager } from './HeroManager';
import { SkillsManager } from './SkillsManager';
import { ExpertiseManager } from './ExpertiseManager';
import { ProjectsManager } from './ProjectsManager';
import { CertificationsManager } from './CertificationsManager';
import { ResumeManager } from './ResumeManager';
import { MessagesManager } from './MessagesManager';
import { SocialSettingsManager } from './SocialSettingsManager';
import { WebsiteSettingsManager } from './WebsiteSettingsManager';
import { SectionManager } from './SectionManager';
import { StudioEffectsManager } from './StudioEffectsManager';

interface Props {
  onViewSite: () => void;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Bio', icon: User },
  { id: 'hero', label: 'Hero Section', icon: Sparkles },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'expertise', label: 'Expertise', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'social', label: 'Social Links', icon: Share2 },
  { id: 'sections', label: 'Sections & Order', icon: LayoutGrid },
  { id: 'color-themes', label: 'Color Themes', icon: Palette },
  { id: 'scroll-effects', label: 'Scroll Effects', icon: Wand2 },
  { id: 'popup-effects', label: 'Popup Effects', icon: Sparkles },
  { id: 'style-effects', label: 'Style Effects', icon: Layers },
  { id: 'fonts-studio', label: 'Fonts Studio', icon: Type },
  { id: 'motion-bg', label: 'Motion BG', icon: Film },
  { id: 'settings', label: 'Website Settings', icon: Palette },
] as const;

export function AdminDashboard({ onViewSite }: Props) {
  const { user, signOut, isAdmin, remainingMinutes } = useAuth();
  const { data } = usePortfolio();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [activities, setActivities] = useState<ActivityLogItem[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    const msgUnsub = onSnapshot(
      query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(100)),
      (snap) => {
        setMessages(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessageItem, 'id'>) })));
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'contact_messages');
        } catch {
          // Handled via error logging
        }
      },
    );

    const actUnsub = onSnapshot(
      query(collection(db, 'activity_logs'), orderBy('createdAt', 'desc'), limit(25)),
      (snap) => {
        setActivities(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLogItem, 'id'>) })));
      },
      (err) => {
        console.warn('activity_logs listener:', err.message);
      },
    );

    return () => {
      msgUnsub();
      actUnsub();
    };
  }, [isAdmin]);

  const unreadCount = messages.filter((m) => !m.read).length;
  const currentNav = NAV_ITEMS.find((i) => i.id === activeTab) || NAV_ITEMS[0];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverview messages={messages} activities={activities} onNavigateTab={setActiveTab} />;
      case 'profile':
        return <ProfileManager />;
      case 'hero':
        return <HeroManager />;
      case 'skills':
        return <SkillsManager />;
      case 'expertise':
        return <ExpertiseManager />;
      case 'projects':
        return <ProjectsManager />;
      case 'certifications':
        return <CertificationsManager />;
      case 'resume':
        return <ResumeManager />;
      case 'messages':
        return <MessagesManager messages={messages} />;
      case 'social':
        return <SocialSettingsManager />;
      case 'sections':
        return <SectionManager />;
      case 'color-themes':
        return <StudioEffectsManager section="themes" />;
      case 'scroll-effects':
        return <StudioEffectsManager section="scroll" />;
      case 'popup-effects':
        return <StudioEffectsManager section="popup" />;
      case 'style-effects':
        return <StudioEffectsManager section="style" />;
      case 'fonts-studio':
        return <StudioEffectsManager section="fonts" />;
      case 'motion-bg':
        return <StudioEffectsManager section="video" />;
      case 'settings':
        return <WebsiteSettingsManager />;
      default:
        return <AdminOverview messages={messages} activities={activities} onNavigateTab={setActiveTab} />;
    }
  };

  const sidebarNav = (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 border-b border-line flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <Layers className="h-4 w-4 text-accent shrink-0" />
          <span className="font-display text-sm font-semibold truncate">{data.settings.brandWordmark} CMS</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-ink-subtle hover:text-ink"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? 'bg-accent text-accent-contrast'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'messages' && unreadCount > 0 && (
                <span className={`font-mono-tabular text-[11px] ${active ? 'text-accent-contrast' : 'text-accent'}`}>
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-line space-y-3">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink truncate">{user?.displayName || 'Administrator'}</p>
            <p className="text-[11px] text-ink-subtle truncate">{user?.email}</p>
          </div>
          <span
            className="text-[10px] font-mono-tabular px-2 py-0.5 rounded-full border border-line text-ink-subtle shrink-0"
            title="Admin session automatically locks after 30 minutes of inactivity"
          >
            Lock {remainingMinutes}m
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onViewSite}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-line text-xs text-ink-muted hover:text-ink"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Site
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-line text-xs text-ink-muted hover:text-rose-500"
            aria-label="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-line bg-surface sticky top-0 h-screen">
        {sidebarNav}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 max-w-[82vw] h-full bg-surface border-r border-line z-10">
            {sidebarNav}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-line bg-canvas/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-line text-ink"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-ink-subtle hidden sm:inline">Admin</span>
              <span className="text-ink-subtle hidden sm:inline">/</span>
              <span className="font-display font-semibold text-ink truncate">{currentNav.label}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onViewSite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line text-xs font-medium text-ink hover:bg-surface transition-colors whitespace-nowrap shrink-0"
          >
            View Live Portfolio
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
