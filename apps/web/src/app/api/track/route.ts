import { NextRequest, NextResponse } from 'next/server';
import { ensureSchema } from '@/lib/db';
import { extractGeo } from '@/lib/geo';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const eventType = typeof body.eventType === 'string' ? body.eventType : 'page_view';
    const refSource = typeof body.ref === 'string' && body.ref.trim() ? body.ref.trim().slice(0, 64) : 'direct';
    const lang = typeof body.lang === 'string' ? body.lang.slice(0, 8) : 'fr';
    const { country, city } = extractGeo(req);

    const sql = await ensureSchema();
    if (sql) {
      await sql`
        INSERT INTO visit_events (event_type, ref_source, country, city, lang)
        VALUES (${eventType}, ${refSource}, ${country}, ${city}, ${lang})
      `;
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Track error:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
