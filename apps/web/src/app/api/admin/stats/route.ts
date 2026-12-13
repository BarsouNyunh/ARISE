import { NextRequest, NextResponse } from 'next/server';
import { ensureSchema } from '@/lib/db';
import { isAdminAuthorized } from '@/lib/geo';

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const sql = await ensureSchema();
  if (!sql) {
    return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 });
  }

  const [
    visitsRes,
    downloadsRes,
    huntersRes,
    dauRes,
    mauRes,
    workoutsRes,
    countriesRes,
    citiesRes,
    sourcesRes,
    langsRes,
    recentHuntersRes,
  ] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count FROM visit_events WHERE event_type = 'page_view'`,
    sql`SELECT COUNT(*)::int AS count FROM visit_events WHERE event_type = 'apk_download'`,
    sql`SELECT COUNT(*)::int AS count, COUNT(email)::int AS verified FROM hunters`,
    sql`SELECT COUNT(*)::int AS count FROM hunters WHERE last_active_at >= NOW() - INTERVAL '1 day'`,
    sql`SELECT COUNT(*)::int AS count FROM hunters WHERE last_active_at >= NOW() - INTERVAL '30 days'`,
    sql`SELECT COUNT(*)::int AS count FROM workout_logs`,
    sql`SELECT country, COUNT(*)::int AS count FROM hunters GROUP BY country ORDER BY count DESC LIMIT 10`,
    sql`SELECT city, country, COUNT(*)::int AS count FROM hunters GROUP BY city, country ORDER BY count DESC LIMIT 12`,
    sql`SELECT ref_source, COUNT(*)::int AS visits FROM visit_events GROUP BY ref_source ORDER BY visits DESC LIMIT 10`,
    sql`SELECT lang, COUNT(*)::int AS count FROM hunters GROUP BY lang ORDER BY count DESC`,
    sql`
      SELECT id, name, email, lang, level, rank_code, streak, country, city, ref_source, device_model, app_version, created_at, last_active_at
      FROM hunters
      ORDER BY created_at DESC
      LIMIT 30
    `,
  ]);

  const totalVisits = visitsRes[0]?.count || 0;
  const totalDownloads = downloadsRes[0]?.count || 0;
  const totalHunters = huntersRes[0]?.count || 0;

  return NextResponse.json({
    kpis: {
      totalVisits,
      totalDownloads,
      totalHunters,
      verifiedHunters: huntersRes[0]?.verified || 0,
      dau: dauRes[0]?.count || 0,
      mau: mauRes[0]?.count || 0,
      totalWorkouts: workoutsRes[0]?.count || 0,
      conversionRate: totalVisits > 0 ? Math.round((totalHunters / totalVisits) * 1000) / 10 : 0,
    },
    countries: countriesRes,
    cities: citiesRes,
    sources: sourcesRes,
    langs: langsRes,
    recentHunters: recentHuntersRes,
  });
}
