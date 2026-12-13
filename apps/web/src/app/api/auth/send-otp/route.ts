import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { ensureSchema } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { email, hunterId } = await req.json();
    if (typeof email !== 'string' || !email.includes('@') || typeof hunterId !== 'string') {
      return NextResponse.json({ error: 'Invalid email or hunterId' }, { status: 400 });
    }

    const sql = await ensureSchema();
    if (!sql) return NextResponse.json({ error: 'Database not configured' }, { status: 503 });

    const gmailUser = process.env.GMAIL_USER;
    const gmailPass = process.env.GMAIL_APP_PASSWORD;
    if (!gmailUser || !gmailPass) {
      return NextResponse.json({ error: 'Email service not configured' }, { status: 503 });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const normalizedEmail = email.trim().toLowerCase();

    await sql`
      INSERT INTO email_otps (email, code, hunter_id, expires_at)
      VALUES (${normalizedEmail}, ${code}, ${hunterId}, NOW() + INTERVAL '15 minutes')
      ON CONFLICT (email) DO UPDATE SET
        code = EXCLUDED.code,
        hunter_id = EXCLUDED.hunter_id,
        expires_at = EXCLUDED.expires_at
    `;

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: gmailUser, pass: gmailPass },
    });

    await transporter.sendMail({
      from: `"ARISE SYSTEM" <${gmailUser}>`,
      to: normalizedEmail,
      subject: `[SYSTEM] Code d'accès Chasseur : ${code}`,
      text: `Votre code de vérification ARISE SYSTEM est : ${code}\nValable 15 minutes.`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Send OTP error:', err);
    return NextResponse.json({ error: 'Failed to send code' }, { status: 500 });
  }
}
