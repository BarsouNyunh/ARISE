import { NextResponse } from 'next/server';
import { ensureSchema } from '@/lib/db';
import { DEFAULT_CMS } from '@/lib/default-cms';

export async function GET() {
  try {
    const sql = await ensureSchema();
    if (sql) {
      const rows = await sql`SELECT data FROM cms_cache WHERE key = 'bundle' LIMIT 1`;
      if (rows.length > 0) {
        return NextResponse.json(rows[0].data);
      }
    }
  } catch (err) {
    console.error('CMS read fallback:', err);
  }
  return NextResponse.json(DEFAULT_CMS);
}
