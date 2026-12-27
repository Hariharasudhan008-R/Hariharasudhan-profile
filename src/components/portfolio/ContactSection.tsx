import React, { useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Mail, MapPin, MessageSquare, Send, Star } from 'lucide-react';
import { db, isFirebaseConfigured, formatReadableError } from '../../lib/firebase';
import { fetchPublicComments, submitSupabaseFeedback, type PublicComment } from '../../lib/supabaseComments';
import { renderSocialIcon } from '../../lib/icons';
import type { ProfileData, SectionSettingItem, SocialLinkItem } from '../../types/portfolio';
import { useToast } from '../common/Toast';
import { useLanguage } from '../../context/LanguageContext';

interface Props {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  section?: SectionSettingItem;
}

export function ContactSection({ profile, socialLinks, section }: Props) {
  const { notify } = useToast();
  const { t, translateSectionHeading, translateSectionDescription } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  // Public Comments (stored in Supabase)
  const [comments, setComments] = useState<PublicComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentRating, setCommentRating] = useState(5);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchPublicComments(50)
      .then((rows) => {
        if (mounted) setComments(rows);
      })
      .catch(() => {
        // Silent fallback if offline
      })
      .finally(() => {
        if (mounted) setCommentsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError('');
    const trimmedName = commentName.trim();
    const trimmedText = commentText.trim();
    if (!trimmedName || trimmedName.length > 120) {
      setCommentError('Please enter your name (up to 120 characters).');
      return;
    }
    if (trimmedText.length < 2 || trimmedText.length > 4000) {
      setCommentError('Please write a comment between 2 and 4000 characters.');
      return;
    }

    setCommentSubmitting(true);
    try {
      await submitSupabaseFeedback({
        name: trimmedName,
        message: trimmedText,
        rating: commentRating,
        type: 'comment',
      });
      setCommentName('');
      setCommentText('');
      setCommentRating(5);
      const updated = await fetchPublicComments(50);
      setComments(updated);
      notify('Comment published to Supabase!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to post comment.';
      setCommentError(msg);
      notify(msg, 'error');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || trimmedName.length > 120) {
      setFormError('Please enter your name (up to 120 characters).');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail) || trimmedEmail.length > 160) {
      setFormError('Please provide a valid email address.');
      return;
    }
    if (!trimmedSubject || trimmedSubject.length > 180) {
      setFormError('Please include a concise subject line.');
      return;
    }
    if (trimmedMessage.length < 5 || trimmedMessage.length > 4000) {
      setFormError('Please write a message between 5 and 4000 characters.');
      return;
    }

    setSubmitting(true);
    try {
      let savedSomewhere = false;
      let lastError: unknown = null;

      if (isFirebaseConfigured && db) {
        try {
          await addDoc(collection(db, 'contact_messages'), {
            name: trimmedName,
            email: trimmedEmail,
            subject: trimmedSubject,
            message: trimmedMessage,
            read: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          savedSomewhere = true;
        } catch (fbErr) {
          lastError = fbErr;
          console.warn('Firestore contact insert failed, falling back to Supabase:', fbErr);
        }
      }

      try {
        await submitSupabaseFeedback({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
          rating: 5,
          type: 'contact',
        });
        savedSomewhere = true;
      } catch (sbErr) {
        if (!savedSomewhere) lastError = sbErr;
        console.warn('Supabase contact insert failed:', sbErr);
      }

      if (!savedSomewhere) {
        throw lastError || new Error('Failed to send message.');
      }

      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setSubmitted(true);
      notify('Message received. Thank you for reaching out!', 'success');
    } catch (err) {
      const readable = formatReadableError(err);
      setFormError(readable);
      notify(readable, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
              {translateSectionHeading('contact', section?.heading || t.contactHeading)}
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {translateSectionDescription('contact', section?.description || t.contactDescription)}
            </p>
          </div>

          <div className="space-y-3 pt-2 text-sm text-ink-muted border-t border-line">
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="flex items-center gap-3 hover:text-ink transition-colors pt-4"
              >
                <Mail className="h-4 w-4 text-accent shrink-0" />
                <span>{profile.email}</span>
              </a>
            )}
            {profile.location && (
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-ink-subtle shrink-0" />
                <span>{profile.location}</span>
              </div>
            )}
          </div>

          {socialLinks.length > 0 && (
            <div className="pt-4 flex flex-wrap items-center gap-3">
              {socialLinks.map((link) => {
                const isEmail = link.url.startsWith('mailto:');
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target={isEmail ? undefined : '_blank'}
                    rel={isEmail ? undefined : 'noopener noreferrer'}
                    title={link.label}
                    aria-label={link.label}
                    className="w-10 h-10 rounded-xl border border-line bg-surface inline-flex items-center justify-center text-ink-muted hover:text-accent hover:border-accent/50 hover:scale-105 transition-all"
                  >
                    {renderSocialIcon(link.iconKey, 'h-[18px] w-[18px]')}
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 border border-line rounded-2xl bg-surface p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="h-9 w-9 text-accent mx-auto" />
              <h3 className="font-display text-xl font-semibold">{t.inquiryDelivered}</h3>
              <p className="text-sm text-ink-muted max-w-md mx-auto">
                {t.inquirySavedNote}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 rounded-lg border border-line text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
              >
                {t.sendAnotherMessage}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-ink-muted">{t.nameLabel}</span>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-ink-muted">{t.emailLabel}</span>
                  <input
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                </label>
              </div>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">{t.subjectLabel}</span>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t.subjectPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">{t.messageLabel}</span>
                <textarea
                  required
                  rows={5}
                  maxLength={4000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.messagePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40 resize-y"
                />
              </label>
              {formError && <p className="text-xs text-rose-500">{formError}</p>}
              <div className="pt-1 flex items-center justify-between gap-4">
                <span className="text-xs text-ink-subtle">{t.storedSecurely}</span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-accent-contrast text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity whitespace-nowrap"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? t.sending : t.sendMessage}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Public Community Comments (Supabase) */}
      <div className="mt-14 pt-12 border-t border-line grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 fx-card liquid-glass border border-line rounded-2xl bg-surface p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="h-5 w-5 text-accent shrink-0" />
            <div>
              <h3 className="font-display text-lg font-semibold">Leave a Public Comment</h3>
              <p className="text-xs text-ink-muted">Stored live in Supabase &amp; shown in the comments list.</p>
            </div>
          </div>

          <form onSubmit={handleCommentSubmit} className="space-y-3.5" noValidate>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">{t.nameLabel}</span>
              <input
                type="text"
                required
                maxLength={120}
                value={commentName}
                onChange={(e) => setCommentName(e.target.value)}
                placeholder={t.namePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Rating</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setCommentRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1 rounded-md hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= commentRating ? 'fill-accent text-accent' : 'text-ink-subtle'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Comment</span>
              <textarea
                required
                rows={3}
                maxLength={4000}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share your thoughts, feedback, or a quick hello..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40 resize-y"
              />
            </label>

            {commentError && <p className="text-xs text-rose-500">{commentError}</p>}

            <button
              type="submit"
              disabled={commentSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-contrast text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              <Send className="h-4 w-4" />
              {commentSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 fx-card liquid-glass border border-line rounded-2xl bg-surface p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold">
              Comments ({comments.length})
            </h3>
            <span className="text-[11px] font-mono-tabular text-ink-subtle">Supabase Live</span>
          </div>

          {commentsLoading ? (
            <p className="text-sm text-ink-muted py-6 text-center">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-sm text-ink-muted py-6 text-center">
              No comments yet. Be the first to leave one!
            </p>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-line bg-canvas/60 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink truncate">{c.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-0.5 text-accent text-xs">
                        {Array.from({ length: c.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3 w-3 fill-accent text-accent" />
                        ))}
                      </span>
                      <span className="text-[11px] text-ink-subtle font-mono-tabular">
                        {new Date(c.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-wrap">{c.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
