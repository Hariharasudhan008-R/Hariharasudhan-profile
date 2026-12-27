import React, { useState } from 'react';
import { ArrowRight, Database, Loader2 } from 'lucide-react';
import type { ActivityLogItem, ContactMessageItem } from '../../types/portfolio';
import { usePortfolio } from '../../context/PortfolioContext';
import { useAuth } from '../../context/AuthContext';
import { seedPortfolioDatabase } from '../../lib/seedData';
import { formatReadableError } from '../../lib/firebase';
import { useToast } from '../common/Toast';

interface Props {
  messages: ContactMessageItem[];
  activities: ActivityLogItem[];
  onNavigateTab: (tab: string) => void;
}

export function AdminOverview({ messages, activities, onNavigateTab }: Props) {
  const { data, hasLiveData } = usePortfolio();
  const { user } = useAuth();
  const { notify } = useToast();
  const [seeding, setSeeding] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const publishedCount = data.projects.filter((p) => p.status === 'published').length;
  const draftCount = data.projects.filter((p) => p.status === 'draft').length;
  const unreadMessages = messages.filter((m) => !m.read).length;

  const handleSeed = async () => {
    if (!user?.email) return;
    setSeeding(true);
    try {
      await seedPortfolioDatabase(user.email);
      setBannerDismissed(true);
      notify('Portfolio updates synced to Firestore!', 'success');
    } catch (err) {
      notify(formatReadableError(err) || 'Failed to sync portfolio data.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const kpis = [
    { label: 'Total Projects', value: data.projects.length, sub: `${publishedCount} published · ${draftCount} draft`, tab: 'projects' },
    { label: 'Total Skills', value: data.skills.length, sub: `${data.skills.filter((s) => s.enabled).length} visible`, tab: 'skills' },
    { label: 'Certifications', value: data.certifications.length, sub: 'Verified credentials', tab: 'certifications' },
    { label: 'Contact Messages', value: messages.length, sub: `${unreadMessages} unread`, tab: 'messages' },
  ];

  return (
    <div className="space-y-8">
      {!bannerDismissed &&
        (!hasLiveData ||
        data.profile.fullName.toLowerCase().includes('arjun') ||
        data.skills.some((s) => s.id === 'sk_go') ||
        data.projects.some((p) => p.id === 'proj_pulse_trace') ||
        data.projects.some((p) => p.id === 'proj_kkc_village' && (!p.liveUrl || !p.coverUrl.includes('file_0000000018009211aa602ed550d7e380'))) ||
        !data.resume.pdfUrl ||
        (!data.hero.portraitMediaId && !data.hero.portraitUrl.includes('sudhan_49bb7121.png')) ||
        data.education.some((e) => e.id === 'edu_nitk' && (e.period !== '2025 — 2029' || !e.location.includes('Kunnam'))) ||
        data.education.some((e) => (e.id === 'edu_hsc' && !e.description.includes('65.17%')) || (e.id === 'edu_sslc' && !e.description.includes('60.4%'))) ||
        data.settings.footerText.includes('Designed and engineered') ||
        !data.socialLinks.some((s) => s.id === 'soc_bluesky') ||
        !data.socialLinks.some((s) => s.id === 'soc_x') ||
        !data.socialLinks.some((s) => s.id === 'soc_reddit') ||
        data.sections.some((s) => s.key === 'contact' && s.description.toLowerCase().includes('staff engineering leadership'))) && (
        <div className="p-5 rounded-xl border border-accent/40 bg-accent/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
              <Database className="h-4 w-4 text-accent" />
              {hasLiveData ? 'Optional: Sync Latest Updates to Firestore' : 'Initialize Your Persistent Database'}
            </h3>
            <p className="text-xs text-ink-muted">
              {hasLiveData
                ? 'Your newest updates (X, Bluesky, and Reddit social links or updated profile details) are already visible live. Click Sync once to save them permanently into Firestore.'
                : 'Populate Firestore with your portfolio once so every edit saves cleanly to the database.'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {hasLiveData && (
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                className="px-3 py-2 rounded-lg border border-line text-xs font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap"
              >
                Dismiss
              </button>
            )}
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
            >
              {seeding && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {seeding ? 'Syncing...' : hasLiveData ? 'Sync to Database' : 'Initialize Portfolio'}
            </button>
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => onNavigateTab(k.tab)}
            className="text-left p-5 rounded-xl border border-line bg-surface hover:border-ink/30 transition-colors space-y-2"
          >
            <p className="text-xs text-ink-subtle">{k.label}</p>
            <p className="font-mono-tabular text-3xl font-semibold text-ink">{k.value}</p>
            <p className="text-xs text-ink-muted">{k.sub}</p>
          </button>
        ))}
      </div>

      {/* Published vs Draft breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-line bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recent Messages</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('messages')}
              className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
            >
              Open Inbox
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          {messages.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-subtle">
              No visitor inquiries yet. Messages submitted from your portfolio Contact section appear here live.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {messages.slice(0, 5).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onNavigateTab('messages')}
                  className="w-full text-left px-5 py-3.5 hover:bg-surface-muted/60 transition-colors flex items-start justify-between gap-4"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className={`text-sm truncate ${m.read ? 'text-ink-muted' : 'text-ink font-semibold'}`}>
                      {m.subject}
                    </p>
                    <p className="text-xs text-ink-subtle truncate">
                      {m.name} · {m.email}
                      {m.aiPriority ? ` · Priority: ${m.aiPriority}` : ''}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono-tabular text-ink-subtle shrink-0">
                    {m.read ? 'Read' : 'Unread'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-line bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recent Content Updates</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('sections')}
              className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
            >
              Manage Sections
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          {activities.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-subtle">
              Edits saved in the CMS will be logged here automatically.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="px-5 py-3 space-y-0.5">
                  <p className="text-xs text-ink">{act.summary}</p>
                  <p className="text-[11px] font-mono-tabular text-ink-subtle">
                    {act.entity} · {act.action}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
