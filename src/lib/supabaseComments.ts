export interface PublicComment {
  id: string;
  name: string;
  message: string;
  rating: number;
  created_at: string;
}

export interface SubmitFeedbackPayload {
  name: string;
  email?: string;
  subject?: string;
  message: string;
  rating?: number;
  type: 'comment' | 'contact';
}

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://zmnwmtxbqurayhxsmsrz.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InptbndtdHhicXVyYXloeHNtc3J6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyOTA3MTYsImV4cCI6MjExMzg2NjcxNn0.Evu_I935t-z96NeifS_FCVdCbdHgCMraw0MS3DTteNs';

function getHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  };
}

export async function fetchPublicComments(limitCount = 50): Promise<PublicComment[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_public_comments`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ limit_count: limitCount }),
  });
  if (!res.ok) {
    throw new Error(`Failed to load comments (${res.status})`);
  }
  const data = (await res.json()) as PublicComment[];
  return Array.isArray(data) ? data : [];
}

export async function submitSupabaseFeedback(payload: SubmitFeedbackPayload): Promise<void> {
  const sourceUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://hariharasudhan-profile.vercel.app';

  const res = await fetch(`${SUPABASE_URL}/rest/v1/profile_feedback`, {
    method: 'POST',
    headers: {
      ...getHeaders(),
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      name: payload.name.trim().slice(0, 120),
      email: (payload.email || '').trim().slice(0, 160),
      subject: (payload.subject || '').trim().slice(0, 180),
      message: payload.message.trim().slice(0, 4000),
      rating: Math.min(5, Math.max(1, Math.round(payload.rating ?? 5))),
      type: payload.type,
      app_version: 'v3.2.0',
      source_url: sourceUrl,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || `Failed to save to Supabase (${res.status})`);
  }
}
