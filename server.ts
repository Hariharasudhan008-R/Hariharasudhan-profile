import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ADMIN_EMAIL = 'sudhanramesh450@gmail.com';
const PORT = Number(process.env.PORT) || 3000;

// Load Firebase projectId from environment (verifyIdToken needs no IAM role)
const firebaseProjectId =
  process.env.VITE_FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || '';

const adminApp = getApps().length
  ? getApp()
  : initializeApp(firebaseProjectId ? { projectId: firebaseProjectId } : {});
const adminAuth = getAuth(adminApp);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function ensureGeminiConfigured(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
    });
    return false;
  }
  return true;
}

interface AuthedRequest extends Request {
  adminEmail?: string;
}

async function verifyAdmin(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in as admin.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: 'Missing bearer token.' });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email_verified || decoded.email !== ADMIN_EMAIL) {
      res.status(403).json({ error: 'Access denied. Verified administrator email required.' });
      return;
    }
    req.adminEmail = decoded.email;
    next();
  } catch (err) {
    console.error('verifyIdToken failed:', err instanceof Error ? err.message : String(err));
    res.status(401).json({ error: 'Invalid or expired authentication session.' });
  }
}

// Simple in-memory rate limiter for public chat endpoint
const chatRateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkChatRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = chatRateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    chatRateBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= 25) return false;
  bucket.count += 1;
  return true;
}

const writeSchema = z.object({
  fieldType: z.enum(['bio', 'hero_intro', 'project_summary', 'project_description', 'expertise', 'resume_summary', 'career_objectives', 'seo_description']),
  instruction: z.string().min(1).max(600),
  currentText: z.string().max(5000).optional().default(''),
  context: z.string().max(2000).optional().default(''),
  tone: z.enum(['editorial', 'concise', 'technical', 'warm']).optional().default('editorial'),
});

const triageSchema = z.object({
  senderName: z.string().min(1).max(120),
  senderEmail: z.string().min(3).max(160),
  subject: z.string().min(1).max(180),
  message: z.string().min(1).max(4000),
  ownerName: z.string().max(120).optional().default('HARIHARASUDHAN R'),
  ownerTitle: z.string().max(160).optional().default('Aspiring AI Engineer · B.Tech Artificial Intelligence and Data Science'),
});

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(1000),
      }),
    )
    .min(1)
    .max(12),
  portfolioContext: z.string().min(10).max(12000),
  language: z.string().min(1).max(60).optional(),
});

function extractGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return { status: 403, message: 'Gemini API key was rejected. Please verify your key in Settings > Secrets.' };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return { status: 429, message: 'Gemini quota temporarily exceeded. Please wait a moment and try again.' };
  }
  return { status: 500, message: `Gemini request failed: ${msg.slice(0, 220)}` };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, projectId: firebaseProjectId || null });
  });

  // Admin AI Copywriting Assistant
  app.post('/api/ai/write', verifyAdmin, async (req: AuthedRequest, res: Response) => {
    if (!ensureGeminiConfigured(res)) return;
    const parsed = writeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid writing request payload.', details: parsed.error.flatten() });
      return;
    }
    const { fieldType, instruction, currentText, context, tone } = parsed.data;
    try {
      const prompt = [
        `Field type: ${fieldType.replace(/_/g, ' ')}`,
        `Tone: ${tone}`,
        context ? `Portfolio context: ${context}` : '',
        currentText ? `Current draft:\n${currentText}` : 'Current draft: (empty)',
        `Instruction: ${instruction}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are a sharp editorial copywriter for a senior software engineer portfolio. Output ONLY the polished final copy ready to paste directly into the CMS field—no preamble, no markdown code fences, no quotation marks around the response, and no fabricated metrics.',
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const text = (interaction.output_text || '').trim();
      if (!text) {
        res.status(502).json({ error: 'Gemini returned an empty draft. Try refining your prompt.' });
        return;
      }
      res.json({ text });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Admin Smart Contact Message Triage & Reply Draft
  app.post('/api/ai/triage-message', verifyAdmin, async (req: AuthedRequest, res: Response) => {
    if (!ensureGeminiConfigured(res)) return;
    const parsed = triageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid triage payload.' });
      return;
    }
    const { senderName, senderEmail, subject, message, ownerName, ownerTitle } = parsed.data;
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: [
          `Portfolio Owner: ${ownerName} (${ownerTitle})`,
          `From: ${senderName} <${senderEmail}>`,
          `Subject: ${subject}`,
          `Message:\n${message}`,
          'Classify priority (low, medium, high), pick a concise category (e.g., Hiring, Consulting, Speaking, Open Source, General), summarize the ask in 1-2 sentences, and draft a courteous, professional reply from the portfolio owner.',
        ].join('\n\n'),
        system_instruction:
          'You triage inbound inquiries for a software engineer portfolio. Never fabricate dates, rates, or unverified commitments inside the draft reply. Keep the reply crisp, warm, and natural.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              priority: { type: 'string', enum: ['low', 'medium', 'high'] },
              category: { type: 'string' },
              summary: { type: 'string' },
              draftReply: { type: 'string' },
            },
            required: ['priority', 'category', 'summary', 'draftReply'],
          },
        },
      });

      const rawJson = (interaction.output_text || '').trim();
      const result = JSON.parse(rawJson) as {
        priority: 'low' | 'medium' | 'high';
        category: string;
        summary: string;
        draftReply: string;
      };
      res.json({
        priority: result.priority,
        category: result.category.slice(0, 60),
        summary: result.summary.slice(0, 500),
        draftReply: result.draftReply.slice(0, 2500),
      });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Public Portfolio Q&A Chat (grounded strictly in published content)
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    if (!ensureGeminiConfigured(res)) return;
    const ip = req.ip || req.socket.remoteAddress || 'anon';
    if (!checkChatRateLimit(ip)) {
      res.status(429).json({ error: 'Too many questions in a short period. Please try again in a minute.' });
      return;
    }
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid chat message payload.' });
      return;
    }
    const { messages, portfolioContext, language } = parsed.data;
    const responseLang = language || 'English';
    try {
      const transcript = messages
        .map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.content}`)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Published portfolio data:\n${portfolioContext}\n\nConversation:\n${transcript}\n\nAnswer the visitor's latest question concisely in ${responseLang} using ONLY the published portfolio data above.`,
        system_instruction:
          `You are the public portfolio assistant for the portfolio owner. Answer strictly from the provided published portfolio context—never invent projects, metrics, contact details, or unreleased drafts. Reply in ${responseLang}. If asked something outside the portfolio, say so politely and suggest reaching out through the Contact section. Keep replies concise (2-4 sentences or short bullets).`,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = (interaction.output_text || '').trim();
      res.json({
        reply:
          reply ||
          'I do not have enough details in the published portfolio to answer that. Please reach out through the Contact section.',
      });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
