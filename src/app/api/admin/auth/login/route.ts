import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  authenticateAdmin,
  checkLoginRateLimit,
  isAdminAuthConfigured,
  resetLoginRateLimit,
  signSessionToken,
} from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    if (!isAdminAuthConfigured()) {
      return NextResponse.json(
        { error: 'Admin authentication secret is not configured on the server.' },
        { status: 503 }
      );
    }

    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const rate = checkLoginRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `অনেকবার ভুল চেষ্টা করা হয়েছে। ${rate.retryAfterSeconds} সেকেন্ড পর আবার চেষ্টা করুন।` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const email = String(body.email ?? '').trim();
    const password = String(body.password ?? '');

    if (!email || !password) {
      return NextResponse.json({ error: 'ইমেইল এবং পাসওয়ার্ড দিন।' }, { status: 400 });
    }

    const admin = await authenticateAdmin(email, password);
    if (!admin) {
      return NextResponse.json({ error: 'ভুল ইমেইল অথবা পাসওয়ার্ড।' }, { status: 401 });
    }

    resetLoginRateLimit(ip);

    const token = signSessionToken({
      userId: admin.id,
      email: admin.email,
      name: admin.name,
      role: 'admin',
    });

    const response = NextResponse.json({
      ok: true,
      user: { email: admin.email, name: admin.name, role: admin.role },
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error('Admin login error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'লগইন করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
