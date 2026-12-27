import React, { useRef, useState, useEffect } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useLanguage } from '../../context/LanguageContext';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  'What projects showcase distributed systems?',
  'Which technologies does HARIHARASUDHAN R specialize in?',
  'Summarize his education and experience.',
];

export function PortfolioChatDrawer() {
  const { data, getPublishedContextText } = usePortfolio();
  const { t, currentMeta } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const greetingText = t.askAiGreeting.replace('{name}', data.profile.fullName);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content: greetingText,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) => (prev.length === 1 && prev[0].role === 'assistant' ? [{ role: 'assistant', content: greetingText }] : prev));
  }, [greetingText]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const nextMessages: ChatMsg[] = [...messages, { role: 'user', content }];
    setMessages(nextMessages);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.slice(-10),
          portfolioContext: getPublishedContextText(),
          language: currentMeta.englishName,
        }),
      });
      const payload = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: payload.error || 'Unable to answer right now. Please try again shortly.' },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: payload.reply || 'I could not find that detail in the portfolio.' },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection error while contacting the portfolio assistant.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-line bg-surface text-ink text-xs font-semibold shadow-lg hover:border-accent/60 transition-colors"
        aria-label={t.askAi}
      >
        {open ? <X className="h-4 w-4" /> : <MessageSquare className="h-4 w-4 text-accent" />}
        <span className="whitespace-nowrap">{open ? t.close : t.askAi}</span>
      </button>

      {open && (
        <div
          className="fx-popup fx-card fixed bottom-20 right-5 z-30 w-[calc(100vw-2.5rem)] max-w-sm h-[460px] rounded-2xl border border-line bg-surface text-ink shadow-2xl flex flex-col overflow-hidden"
          role="dialog"
          aria-label={t.askAi}
        >
          <div className="px-4 py-3 border-b border-line flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold leading-tight">{t.askAi}</p>
              <p className="text-[11px] text-ink-subtle">{t.askAiSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-md text-ink-subtle hover:text-ink"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-accent text-accent-contrast font-medium'
                      : 'bg-surface-muted text-ink border border-line/60'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="pt-2 space-y-1.5">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="block w-full text-left text-xs text-ink-muted hover:text-ink px-3 py-2 rounded-lg border border-line/80 hover:border-accent/50 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2 rounded-xl bg-surface-muted border border-line/60 text-xs text-ink-subtle">
                  {t.thinking}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-line flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder={t.askAiPlaceholder}
              className="flex-1 px-3 py-2 rounded-lg border border-line bg-canvas text-xs sm:text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-9 h-9 rounded-lg bg-accent text-accent-contrast inline-flex items-center justify-center disabled:opacity-50 hover:opacity-90 transition-opacity shrink-0"
              aria-label="Send question"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
