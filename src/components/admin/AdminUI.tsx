import React, { useRef, useState } from 'react';
import { Loader2, Sparkles, Upload, X } from 'lucide-react';
import { deleteMediaFile, uploadMediaFile } from '../../lib/media';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../common/Toast';
import { SmartImage } from '../common/SmartImage';

export const inputClass =
  'w-full px-3.5 py-2 rounded-lg border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40';

export const labelClass = 'block text-xs font-medium text-ink-muted mb-1.5';

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-ink-muted">{label}</label>
        {hint && <span className="text-[11px] text-ink-subtle">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl border border-line bg-surface p-6 space-y-5 animate-soft-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-1.5">
          <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
          <p className="text-sm text-ink-muted leading-relaxed">{description}</p>
        </div>
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-line text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 disabled:opacity-60 transition-colors"
          >
            {busy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function MediaUploadField({
  label,
  url,
  mediaId,
  accept = 'image/*',
  isPdf = false,
  fileName,
  onChange,
}: {
  label: string;
  url: string;
  mediaId: string;
  accept?: string;
  isPdf?: boolean;
  fileName?: string;
  onChange: (next: { url: string; mediaId: string; fileName?: string }) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { notify } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const previousMediaId = mediaId;
      const res = await uploadMediaFile(file, 'public');
      onChange({ url: '', mediaId: res.mediaId, fileName: res.fileName });
      if (previousMediaId && previousMediaId !== res.mediaId) {
        void deleteMediaFile(previousMediaId);
      }
      notify(`Uploaded ${res.fileName}`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-ink-muted">{label}</label>
        {(url || mediaId) && (
          <button
            type="button"
            onClick={() => {
              if (mediaId) void deleteMediaFile(mediaId);
              onChange({ url: '', mediaId: '', fileName: '' });
            }}
            className="text-[11px] text-ink-subtle hover:text-rose-500 inline-flex items-center gap-1"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        {!isPdf && (url || mediaId) && (
          <div className="w-24 h-16 rounded-lg overflow-hidden border border-line bg-surface-muted shrink-0">
            <SmartImage src={url} mediaId={mediaId} alt={label} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="flex-1 w-full space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={url}
              onChange={(e) => onChange({ url: e.target.value, mediaId: '' })}
              placeholder={isPdf ? 'Optional direct PDF URL (https://...)' : 'Paste image URL or upload file...'}
              className={inputClass}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface-muted text-xs font-medium text-ink hover:bg-surface transition-colors whitespace-nowrap shrink-0"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>
          {mediaId && (
            <p className="text-[11px] font-mono-tabular text-ink-subtle truncate">
              Uploaded file stored in database{fileName ? ` · ${fileName}` : ` · ${mediaId}`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function AiWriteButton({
  fieldType,
  currentText,
  context,
  onApply,
  label = 'Refine with AI',
}: {
  fieldType:
    | 'bio'
    | 'hero_intro'
    | 'project_summary'
    | 'project_description'
    | 'expertise'
    | 'resume_summary'
    | 'career_objectives'
    | 'seo_description';
  currentText: string;
  context?: string;
  onApply: (text: string) => void;
  label?: string;
}) {
  const { getIdToken } = useAuth();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [instruction, setInstruction] = useState('');
  const [tone, setTone] = useState<'editorial' | 'concise' | 'technical' | 'warm'>('editorial');
  const [busy, setBusy] = useState(false);

  const run = async () => {
    const promptText = instruction.trim() || (currentText ? 'Polish clarity, rhythm, and editorial impact.' : 'Write compelling copy for this field.');
    setBusy(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/ai/write', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          fieldType,
          instruction: promptText,
          currentText,
          context: context || '',
          tone,
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok || !data.text) {
        notify(data.error || 'AI writing request failed.', 'error');
        return;
      }
      onApply(data.text);
      setOpen(false);
      setInstruction('');
      notify('AI draft applied. Review and click Save to publish.', 'info');
    } catch {
      notify('Unable to reach AI writing assistant.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:opacity-80 transition-opacity whitespace-nowrap"
      >
        <Sparkles className="h-3.5 w-3.5" />
        {label}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 z-40 w-80 max-w-[90vw] rounded-xl border border-line bg-surface p-4 shadow-xl space-y-3 animate-soft-rise">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink">AI Writing Assistant</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-ink-subtle hover:text-ink"
              aria-label="Close AI assistant"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <textarea
            rows={2}
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="e.g., Tighten into 2 sharp sentences highlighting scale..."
            className={`${inputClass} text-xs`}
          />
          <div className="flex items-center justify-between gap-2">
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as typeof tone)}
              className="px-2.5 py-1.5 rounded-md border border-line bg-canvas text-xs text-ink"
            >
              <option value="editorial">Editorial</option>
              <option value="concise">Concise</option>
              <option value="technical">Technical</option>
              <option value="warm">Warm</option>
            </select>
            <button
              type="button"
              disabled={busy}
              onClick={run}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent text-accent-contrast text-xs font-semibold disabled:opacity-60"
            >
              {busy && <Loader2 className="h-3 w-3 animate-spin" />}
              {busy ? 'Drafting...' : 'Generate'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
