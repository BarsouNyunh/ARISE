import { NextRequest, NextResponse } from 'next/server';
import { ensureSchema } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { email, code, hunterId } = await req.json();
    if (typeof email !== 'string' || typeof code !== 'string' || typeof hunterId !== 'string') {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const sql = await ensureSchema();
    if (!sql) return NextResponse.json({ error: 'Database not configured' }, { status: 503 });

    const normalizedEmail = email.trim().toLowerCase();
    const rows = await sql`
      SELECT code, expires_at FROM email_otps WHERE email = ${normalizedEmail} LIMIT 1
    `;
    if (rows.length === 0 || rows[0].code !== code.trim() || new Date(rows[0].expires_at) < new Date()) {
      return NextResponse.json({ error: 'Invalid or expired code' }, { status: 400 });
    }

    await sql`DELETE FROM email_otps WHERE email = ${normalizedEmail}`;

    // If an account already exists with this email, restore it!
    const existing = await sql`SELECT * FROM hunters WHERE email = ${normalizedEmail} LIMIT 1`;
    if (existing.length > 0) {
      return NextResponse.json({ ok: true, restoredHunter: existing[0] });
    }

    await sql`
      UPDATE hunters SET email = ${normalizedEmail} WHERE id = ${hunterId}
    `;

    return NextResponse.json({ ok: true, email: normalizedEmail });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
