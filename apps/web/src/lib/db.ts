import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

let sqlClient: NeonQueryFunction<false, false> | null = null;
let schemaReady = false;

export function getDb() {
  if (!process.env.DATABASE_URL) return null;
  if (!sqlClient) {
    sqlClient = neon(process.env.DATABASE_URL);
  }
  return sqlClient;
}

export async function ensureSchema() {
  const sql = getDb();
  if (!sql || schemaReady) return sql;

  await sql`
    CREATE TABLE IF NOT EXISTS hunters (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      lang TEXT NOT NULL DEFAULT 'fr',
      name TEXT NOT NULL DEFAULT 'Hunter',
      level INT NOT NULL DEFAULT 1,
      xp INT NOT NULL DEFAULT 0,
      rank_code TEXT NOT NULL DEFAULT 'E',
      streak INT NOT NULL DEFAULT 0,
      stasis_until TIMESTAMPTZ,
      injured_zones JSONB NOT NULL DEFAULT '[]'::jsonb,
      stats JSONB NOT NULL DEFAULT '{"str":10,"agi":10,"vit":10,"end":10,"freePoints":0}'::jsonb,
      equipment TEXT NOT NULL DEFAULT 'bodyweight',
      build_type TEXT NOT NULL DEFAULT 'warrior',
      goal TEXT NOT NULL DEFAULT 'strength',
      days_per_week INT NOT NULL DEFAULT 3,
      elixirs INT NOT NULL DEFAULT 0,
      mana_boost BOOLEAN NOT NULL DEFAULT FALSE,
      titles JSONB NOT NULL DEFAULT '[]'::jsonb,
      active_title TEXT,
      ref_source TEXT DEFAULT 'direct',
      country TEXT DEFAULT 'Unknown',
      city TEXT DEFAULT 'Unknown',
      device_model TEXT DEFAULT 'Unknown',
      app_version TEXT DEFAULT '1.0.0',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS workout_logs (
      id SERIAL PRIMARY KEY,
      hunter_id TEXT NOT NULL REFERENCES hunters(id) ON DELETE CASCADE,
      exercise_key TEXT NOT NULL,
      sets INT NOT NULL DEFAULT 1,
      reps INT NOT NULL DEFAULT 0,
      weight_kg REAL NOT NULL DEFAULT 0,
      xp_earned INT NOT NULL DEFAULT 0,
      is_pr BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS visit_events (
      id SERIAL PRIMARY KEY,
      event_type TEXT NOT NULL,
      ref_source TEXT DEFAULT 'direct',
      country TEXT DEFAULT 'Unknown',
      city TEXT DEFAULT 'Unknown',
      lang TEXT DEFAULT 'fr',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS email_otps (
      email TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      hunter_id TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS cms_cache (
      key TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  schemaReady = true;
  return sql;
}
