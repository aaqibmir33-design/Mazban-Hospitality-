import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq, sql } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AppUserRecord {
  id: number;
  uid: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  appUser?: AppUserRecord;
}

const DEFAULT_ADMIN_EMAIL = 'aaqibmir33@gmail.com';

function isConfiguredAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === DEFAULT_ADMIN_EMAIL) return true;
  const envAdmins = (process.env['ADMIN_EMAILS'] ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return envAdmins.includes(normalized);
}

export async function syncAppUser(decoded: DecodedIdToken): Promise<AppUserRecord> {
  const uid = decoded.uid;
  const email = (decoded.email ?? '').trim().toLowerCase();
  const name = (decoded.name ?? email.split('@')[0] ?? 'User').trim();

  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const current = existing[0];
      const shouldUpgrade = current.role !== 'admin' && isConfiguredAdminEmail(email);
      if (shouldUpgrade || current.email !== email || current.name !== name) {
        const updated = await db
          .update(users)
          .set({
            email,
            name,
            role: shouldUpgrade ? 'admin' : current.role,
          })
          .where(eq(users.uid, uid))
          .returning();
        return updated[0];
      }
      return current;
    }

    const adminCountRes = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.role, 'admin'));
    const hasAnyAdmin = (adminCountRes[0]?.count ?? 0) > 0;
    const assignedRole = isConfiguredAdminEmail(email) || !hasAnyAdmin ? 'admin' : 'viewer';

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        name,
        role: assignedRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, name },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database user sync failed:', error);
    throw new Error('Authentication synchronization failed.', { cause: error });
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.appUser = await syncAppUser(decoded);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.appUser || req.appUser.role !== 'admin') {
    res.status(403).json({
      error: 'Forbidden: Administrator privileges are required to access this resource.',
    });
    return;
  }
  next();
};
