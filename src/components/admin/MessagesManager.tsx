import React, { useEffect, useMemo, useState } from 'react';
import { deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Copy, Loader2, Mail, MailOpen, MessageSquare, Search, Sparkles, Star, Trash2 } from 'lucide-react';
import { db, formatReadableError, logActivity } from '../../lib/firebase';
import { fetchPublicComments, type PublicComment } from '../../lib/supabaseComments';
import { useAuth } from '../../context/AuthContext';
import { usePortfolio } from '../../context/PortfolioContext';
import type { ContactMessageItem } from '../../types/portfolio';
import { useToast } from '../common/Toast';
import { ConfirmModal } from './AdminUI';

export function MessagesManager({ messages }: { messages: ContactMessageItem[] }) {
  const { getIdToken } = useAuth();
  const { data } = usePortfolio();
  const { notify } = useToast();

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | '7d' | '30d'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(messages[0]?.id || null);
  const [triaging, setTriaging] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageItem | null>(null);
  const [sbComments, setSbComments] = useState<PublicComment[]>([]);

  useEffect(() => {
    fetchPublicComments(100)
      .then(setSbComments)
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const now = Date.now();
    return messages.filter((m) => {
      if (dateFilter !== 'all' && m.createdAt) {
        const ms = m.createdAt.toMillis();
        const maxAge = dateFilter === '7d' ? 7 * 86_400_000 : 30 * 86_400_000;
        if (now - ms > maxAge) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.subject.toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [messages, search, dateFilter]);

  const active = filtered.find((m) => m.id === selectedId) || filtered[0] || null;

  const toggleRead = async (msg: ContactMessageItem) => {
    try {
      await updateDoc(doc(db, 'contact_messages', msg.id), {
        read: !msg.read,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const runAiTriage = async (msg: ContactMessageItem) => {
    setTriaging(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/ai/triage-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          senderName: msg.name,
          senderEmail: msg.email,
          subject: msg.subject,
          message: msg.message,
          ownerName: data.profile.fullName,
          ownerTitle: data.profile.title,
        }),
      });
      const result = (await res.json()) as {
        priority?: 'low' | 'medium' | 'high';
        category?: string;
        summary?: string;
        draftReply?: string;
        error?: string;
      };
      if (!res.ok || !result.priority) {
        notify(result.error || 'AI triage failed.', 'error');
        return;
      }
      await updateDoc(doc(db, 'contact_messages', msg.id), {
        aiPriority: result.priority,
        aiCategory: result.category || '',
        aiSummary: result.summary || '',
        aiDraftReply: result.draftReply || '',
        updatedAt: serverTimestamp(),
      });
      notify('AI triage and draft reply saved.', 'success');
    } catch {
      notify('Unable to reach AI triage service.', 'error');
    } finally {
      setTriaging(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDoc(doc(db, 'contact_messages', deleteTarget.id));
      await logActivity('delete', 'contact_messages', `Deleted message from ${deleteTarget.name}`);
      notify('Message deleted.', 'success');
      if (selectedId === deleteTarget.id) setSelectedId(null);
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const copyDraft = (text: string) => {
    navigator.clipboard.writeText(text);
    notify('Draft reply copied to clipboard.', 'info');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender, subject, or body..."
            className="pl-9 pr-3 py-2 rounded-lg border border-line bg-surface text-xs text-ink placeholder:text-ink-subtle w-64"
          />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-muted border border-line">
          {([
            ['all', 'All time'],
            ['7d', 'Last 7 days'],
            ['30d', 'Last 30 days'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setDateFilter(val)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                dateFilter === val ? 'bg-surface text-ink' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface p-12 text-center text-sm text-ink-muted">
          No contact messages found.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Inbox List */}
          <div className="lg:col-span-5 rounded-xl border border-line bg-surface divide-y divide-line overflow-hidden max-h-[640px] overflow-y-auto">
            {filtered.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => setSelectedId(msg.id)}
                className={`w-full text-left p-4 space-y-1 transition-colors ${
                  active?.id === msg.id ? 'bg-surface-muted' : 'hover:bg-surface-muted/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs truncate ${msg.read ? 'text-ink-muted' : 'text-ink font-semibold'}`}>
                    {msg.name}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-ink-subtle shrink-0">
                    {msg.createdAt ? msg.createdAt.toDate().toLocaleDateString() : 'Now'}
                  </span>
                </div>
                <p className={`text-sm truncate ${msg.read ? 'text-ink-muted' : 'text-ink font-medium'}`}>
                  {msg.subject}
                </p>
                <p className="text-[11px] text-ink-subtle truncate">
                  {msg.read ? 'Read' : 'Unread'}
                  {msg.aiPriority ? ` · Priority: ${msg.aiPriority}` : ''}
                  {msg.aiCategory ? ` · ${msg.aiCategory}` : ''}
                </p>
              </button>
            ))}
          </div>

          {/* Reader & AI Triage Panel */}
          {active && (
            <div className="lg:col-span-7 rounded-xl border border-line bg-surface p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-line">
                <div className="space-y-1 min-w-0">
                  <h3 className="font-display text-xl font-semibold leading-snug">{active.subject}</h3>
                  <p className="text-xs text-ink-muted">
                    From <span className="text-ink font-medium">{active.name}</span> &lt;{active.email}&gt;
                  </p>
                  {active.createdAt && (
                    <p className="text-[11px] font-mono-tabular text-ink-subtle">
                      {active.createdAt.toDate().toLocaleString()}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleRead(active)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line text-xs text-ink-muted hover:text-ink"
                  >
                    {active.read ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                    {active.read ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(active)}
                    className="p-2 rounded-lg border border-line text-ink-subtle hover:text-rose-500"
                    aria-label="Delete message"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-sm text-ink-muted leading-relaxed whitespace-pre-line">{active.message}</div>

              {/* AI Triage & Draft Reply */}
              <div className="pt-5 border-t border-line space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-semibold text-ink">Smart Triage &amp; Reply Draft</h4>
                    <p className="text-[11px] text-ink-subtle">Classify intent and draft a tailored response using Gemini.</p>
                  </div>
                  <button
                    type="button"
                    disabled={triaging}
                    onClick={() => runAiTriage(active)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 disabled:opacity-60"
                  >
                    {triaging ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    {triaging ? 'Analyzing...' : active.aiDraftReply ? 'Re-run Triage' : 'Analyze with AI'}
                  </button>
                </div>

                {active.aiSummary && (
                  <div className="p-4 rounded-lg border border-line bg-canvas space-y-3">
                    <div className="text-xs font-mono-tabular text-ink-muted">
                      Priority: <span className="text-ink font-semibold uppercase">{active.aiPriority || 'medium'}</span>
                      {active.aiCategory && (
                        <>
                          <span className="mx-2 text-ink-subtle">·</span>
                          <span>{active.aiCategory}</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-ink leading-relaxed">{active.aiSummary}</p>
                    {active.aiDraftReply && (
                      <div className="pt-3 border-t border-line space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-medium text-ink-subtle">Suggested Reply Draft</span>
                          <button
                            type="button"
                            onClick={() => copyDraft(active.aiDraftReply || '')}
                            className="inline-flex items-center gap-1 text-[11px] text-accent hover:opacity-80"
                          >
                            <Copy className="h-3 w-3" />
                            Copy Draft
                          </button>
                        </div>
                        <p className="text-xs text-ink-muted whitespace-pre-line leading-relaxed">{active.aiDraftReply}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="rounded-xl border border-line bg-surface p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-accent" />
            <h3 className="font-display text-base font-semibold">Supabase Public Comments ({sbComments.length})</h3>
          </div>
          <span className="text-[11px] font-mono-tabular text-ink-subtle">public.profile_feedback</span>
        </div>
        {sbComments.length === 0 ? (
          <p className="text-xs text-ink-muted">No public comments in Supabase yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
            {sbComments.map((c) => (
              <div key={c.id} className="rounded-lg border border-line bg-canvas p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink truncate">{c.name}</span>
                  <span className="inline-flex items-center gap-0.5 text-accent text-[11px] shrink-0">
                    {Array.from({ length: c.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3 w-3 fill-accent text-accent" />
                    ))}
                  </span>
                </div>
                <p className="text-xs text-ink-muted whitespace-pre-wrap">{c.message}</p>
                <p className="text-[10px] font-mono-tabular text-ink-subtle">{new Date(c.created_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete inquiry?"
        description="This permanently deletes the contact message from your inbox."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
