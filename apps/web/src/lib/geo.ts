import type { NextRequest } from 'next/server';

export function extractGeo(req: NextRequest) {
  const country = req.headers.get('x-vercel-ip-country') || 'Unknown';
  const rawCity = req.headers.get('x-vercel-ip-city') || 'Unknown';
  let city = rawCity;
  try {
    city = decodeURIComponent(rawCity);
  } catch {
    city = rawCity;
  }
  return { country, city };
}

export function isAdminAuthorized(req: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const auth = req.headers.get('x-admin-password') || req.headers.get('authorization')?.replace('Bearer ', '');
  return auth === expected;
}
