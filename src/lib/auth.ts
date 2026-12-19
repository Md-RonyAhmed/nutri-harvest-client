import crypto from 'node:crypto';
import { io } from 'next/cache';
import { cookies } from 'next/headers';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { AdminSessionPayload, AdminUser } from '@/types/admin';

export const ADMIN_COOKIE_NAME = 'nh_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const loginRateLimitMap = new Map<string, RateLimitEntry>();
const MAX_LOGIN_ATTEMPTS = 10;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error('ADMIN_SESSION_SECRET is missing or too short.');
  }
  return secret;
}

export function isAdminAuthConfigured(): boolean {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  return Boolean(secret && secret.length >= 16);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function signSessionToken(payload: Omit<AdminSessionPayload, 'exp'>): string {
  const secret = getSessionSecret();
  const fullPayload: AdminSessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

export async function verifySessionToken(token: string): Promise<AdminSessionPayload | null> {
  await io();

  try {
    const secret = getSessionSecret();
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, signature] = parts;
    const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminSessionPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (decoded.role !== 'admin' || !decoded.email) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const existing = loginRateLimitMap.get(ip);
  if (!existing || existing.resetAt <= now) {
    loginRateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }
  if (existing.count >= MAX_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
    };
  }
  existing.count += 1;
  return { allowed: true };
}

export function resetLoginRateLimit(ip: string): void {
  loginRateLimitMap.delete(ip);
}

export async function authenticateAdmin(email: string, password: string): Promise<AdminUser | null> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) return null;

  if (isDatabaseConfigured()) {
    const db = await getDb();
    const usersCol = db.collection<AdminUser>('users');
    let user: AdminUser | null = await usersCol.findOne({ email: normalizedEmail, role: 'admin' });

    // Bootstrap first admin from environment variables if no admin exists in DB yet
    if (!user) {
      const adminCount = await usersCol.countDocuments({ role: 'admin' });
      const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const envPassHash = process.env.ADMIN_PASSWORD_HASH?.trim();
      const envPassPlain = process.env.ADMIN_PASSWORD?.trim();

      if (adminCount === 0 && envEmail && normalizedEmail === envEmail && (envPassHash || envPassPlain)) {
        const passwordHash = envPassHash || hashPassword(envPassPlain!);
        const newAdmin: AdminUser = {
          id: crypto.randomUUID(),
          email: envEmail,
          name: 'NutriHarvest Admin',
          role: 'admin',
          passwordHash,
          createdAt: new Date().toISOString(),
        };
        await usersCol.insertOne(newAdmin);
        user = newAdmin;
      }
    }

    if (!user) return null;
    if (!verifyPassword(password, user.passwordHash)) return null;
    return user;
  }

  // Fallback if MongoDB is not configured yet: verify against env credentials only
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const envPassPlain = process.env.ADMIN_PASSWORD?.trim();
  if (!envEmail || normalizedEmail !== envEmail) return null;

  if (envPassHash) {
    if (!verifyPassword(password, envPassHash)) return null;
  } else if (envPassPlain) {
    const a = Buffer.from(password, 'utf8');
    const b = Buffer.from(envPassPlain, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  } else {
    return null;
  }

  return {
    id: 'env-admin',
    email: envEmail,
    name: 'NutriHarvest Admin',
    role: 'admin',
    passwordHash: '',
    createdAt: new Date().toISOString(),
  };
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  if (!isAdminAuthConfigured()) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return await verifySessionToken(token);
}

export async function requireAdmin(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error('UNAUTHORIZED');
  }
  return session;
}
