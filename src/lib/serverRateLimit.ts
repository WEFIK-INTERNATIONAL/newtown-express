import { getAdminDb, isFirebaseAdminConfigured } from '@/lib/firebaseAdmin';
import { redis } from '@/lib/redis';

export interface RateLimitResult {
  success: boolean;
  retryAfterSeconds?: number;
}

/**
 * Server-side rate limiter for privileged API routes.
 * Uses Redis if available with fallback to Firestore transactions.
 * Default: 20 requests per 60 seconds per user key.
 */
export async function checkRateLimit(
  key: string,
  limit: number = 20,
  windowSeconds: number = 60
): Promise<RateLimitResult> {
  const sanitizedKey = key.replace(/[^a-zA-Z0-9_:-]/g, '_');

  // 1. Try Redis first (fastest, atomic)
  try {
    const redisKey = `ratelimit:${sanitizedKey}`;
    const count = await redis.incr(redisKey);
    if (count === 1) {
      await redis.expire(redisKey, windowSeconds);
    }

    if (count > limit) {
      const ttl = await redis.ttl(redisKey);
      return {
        success: false,
        retryAfterSeconds: ttl > 0 ? ttl : windowSeconds,
      };
    }

    return { success: true };
  } catch (redisErr) {
    // Redis offline / warning, fallback to Firestore transaction
    console.warn('[RATE-LIMIT] Redis check bypassed, falling back to Firestore:', redisErr);
  }

  // 2. Firestore Transaction-based Rate Limiter (durable fallback)
  if (!isFirebaseAdminConfigured()) {
    return { success: true };
  }

  try {
    const adminDb = getAdminDb();
    const docRef = adminDb.collection('apiRateLimits').doc(sanitizedKey);
    const now = Date.now();
    const windowMs = windowSeconds * 1000;

    const result = await adminDb.runTransaction(async (transaction) => {
      const snap = await transaction.get(docRef);

      if (!snap.exists) {
        transaction.set(docRef, {
          count: 1,
          windowStart: now,
          updatedAt: now,
        });
        return { success: true };
      }

      const data = snap.data();
      const windowStart = Number(data?.windowStart || 0);
      const currentCount = Number(data?.count || 0);

      // Window expired, reset counter
      if (now - windowStart > windowMs) {
        transaction.update(docRef, {
          count: 1,
          windowStart: now,
          updatedAt: now,
        });
        return { success: true };
      }

      // Limit exceeded
      if (currentCount >= limit) {
        const remainingSeconds = Math.ceil((windowStart + windowMs - now) / 1000);
        return {
          success: false,
          retryAfterSeconds: remainingSeconds > 0 ? remainingSeconds : windowSeconds,
        };
      }

      // Increment count
      transaction.update(docRef, {
        count: currentCount + 1,
        updatedAt: now,
      });

      return { success: true };
    });

    return result;
  } catch (fsErr) {
    console.warn('[RATE-LIMIT] Firestore rate check warning:', fsErr);
    // Fail open to avoid locking legitimate users if database transaction fails
    return { success: true };
  }
}
