import { NextRequest, NextResponse } from 'next/server';
import { ensureSchema } from '@/lib/db';
import { isAdminAuthorized } from '@/lib/geo';
import { fetchNotionCms } from '@/lib/notion';

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const bundle = await fetchNotionCms();
    const sql = await ensureSchema();
    if (sql) {
      await sql`
        INSERT INTO cms_cache (key, data, updated_at)
        VALUES ('bundle', ${JSON.stringify(bundle)}::jsonb, NOW())
        ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
      `;
    }
    return NextResponse.json({
      ok: true,
      exercises: bundle.exercises.length,
      ranks: bundle.ranks.length,
      rewards: bundle.rewards.length,
      syncedAt: bundle.syncedAt,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Sync failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
