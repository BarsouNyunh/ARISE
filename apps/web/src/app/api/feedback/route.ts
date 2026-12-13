import { NextRequest, NextResponse } from 'next/server';
import { ensureSchema } from '@/lib/db';
import { createNotionFeedback } from '@/lib/notion';

// Simple in-memory rate limit per warm instance (max 2 feedbacks/day per hunterId)
const rateMap = new Map<string, { day: string; count: number }>();

export async function POST(req: NextRequest) {
  try {
    const { hunterId, subject, message, lang, appVersion } = await req.json();
    if (!subject || !message || typeof subject !== 'string' || typeof message !== 'string') {
      return NextResponse.json({ error: 'Subject and message required' }, { status: 400 });
    }

    const key = String(hunterId || 'anon');
    const today = new Date().toISOString().slice(0, 10);
    const entry = rateMap.get(key);
    if (entry && entry.day === today && entry.count >= 2) {
      return NextResponse.json({ error: 'Daily feedback limit reached (2/day)' }, { status: 429 });
    }
    rateMap.set(key, { day: today, count: entry && entry.day === today ? entry.count + 1 : 1 });

    // Ensure DB is warm if available, and forward to Notion
    await ensureSchema().catch(() => null);
    await createNotionFeedback({
      subject,
      message,
      lang: lang === 'ko' || lang === 'mn' ? lang : 'fr',
      appVersion: String(appVersion || '1.0.0'),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Feedback error:', err);
    return NextResponse.json({ error: 'Failed to submit feedback' }, { status: 500 });
  }
}
