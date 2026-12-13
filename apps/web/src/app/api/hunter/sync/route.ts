import { NextRequest, NextResponse } from 'next/server';
import { ensureSchema } from '@/lib/db';
import { extractGeo } from '@/lib/geo';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const hunter = body?.hunter;
    if (!hunter || typeof hunter.id !== 'string' || hunter.id.length < 8) {
      return NextResponse.json({ error: 'Invalid hunter id' }, { status: 400 });
    }

    const sql = await ensureSchema();
    if (!sql) {
      return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 });
    }

    const { country, city } = extractGeo(req);
    const logs = Array.isArray(body.logs) ? body.logs.slice(0, 50) : [];

    await sql`
      INSERT INTO hunters (
        id, lang, name, level, xp, rank_code, streak, stasis_until,
        injured_zones, stats, equipment, build_type, goal, days_per_week, elixirs,
        mana_boost, titles, active_title, ref_source, country, city,
        device_model, app_version, last_active_at
      )
      VALUES (
        ${hunter.id},
        ${hunter.lang || 'fr'},
        ${String(hunter.name || 'Hunter').slice(0, 40)},
        ${Number(hunter.level) || 1},
        ${Number(hunter.xp) || 0},
        ${String(hunter.rankCode || 'E').slice(0, 4)},
        ${Number(hunter.streak) || 0},
        ${hunter.stasisUntil ? new Date(hunter.stasisUntil).toISOString() : null},
        ${JSON.stringify(hunter.injuredZones || [])}::jsonb,
        ${JSON.stringify(hunter.stats || { str: 10, agi: 10, vit: 10, end: 10, freePoints: 0 })}::jsonb,
        ${String(hunter.equipment || 'bodyweight')},
        ${String(hunter.buildType || 'warrior')},
        ${String(hunter.goal || 'strength')},
        ${Number(hunter.daysPerWeek) || 3},
        ${Math.min(2, Math.max(0, Number(hunter.elixirs) || 0))},
        ${Boolean(hunter.manaBoost)},
        ${JSON.stringify(hunter.titles || [])}::jsonb,
        ${hunter.activeTitle ? String(hunter.activeTitle) : null},
        ${String(hunter.refSource || 'direct').slice(0, 64)},
        ${country},
        ${city},
        ${String(hunter.deviceModel || 'Android').slice(0, 64)},
        ${String(hunter.appVersion || '1.0.0').slice(0, 24)},
        NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        lang = EXCLUDED.lang,
        name = EXCLUDED.name,
        level = EXCLUDED.level,
        xp = EXCLUDED.xp,
        rank_code = EXCLUDED.rank_code,
        streak = EXCLUDED.streak,
        stasis_until = EXCLUDED.stasis_until,
        injured_zones = EXCLUDED.injured_zones,
        stats = EXCLUDED.stats,
        equipment = EXCLUDED.equipment,
        build_type = EXCLUDED.build_type,
        goal = EXCLUDED.goal,
        days_per_week = EXCLUDED.days_per_week,
        elixirs = EXCLUDED.elixirs,
        mana_boost = EXCLUDED.mana_boost,
        titles = EXCLUDED.titles,
        active_title = EXCLUDED.active_title,
        country = EXCLUDED.country,
        city = EXCLUDED.city,
        device_model = EXCLUDED.device_model,
        app_version = EXCLUDED.app_version,
        last_active_at = NOW()
    `;

    for (const log of logs) {
      await sql`
        INSERT INTO workout_logs (hunter_id, exercise_key, sets, reps, weight_kg, xp_earned, is_pr)
        VALUES (
          ${hunter.id},
          ${String(log.exerciseKey || 'unknown').slice(0, 64)},
          ${Number(log.sets) || 1},
          ${Number(log.reps) || 0},
          ${Number(log.weightKg) || 0},
          ${Number(log.xpEarned) || 0},
          ${Boolean(log.isPr)}
        )
      `;
    }

    return NextResponse.json({ ok: true, syncedLogs: logs.length });
  } catch (err) {
    console.error('Hunter sync error:', err);
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 });
  }
}
