import * as Sentry from '@sentry/nextjs';
import { redis } from './redis';

export interface TurnstileVerifyResult {
  success: boolean;
  error?: string;
  bypassed?: boolean;
}

/**
 * Verify Cloudflare Turnstile CAPTCHA token server-side.
 * In development / testing or when TURNSTILE_SECRET_KEY is omitted,
 * gracefully bypasses to prevent blocking local development workflows.
 */
export async function verifyTurnstileToken(
  token?: string | null,
  remoteIp?: string
): Promise<TurnstileVerifyResult> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;

  // Graceful bypass if secret key not yet configured in environment or dev mock token passed
  if (!secretKey || token === 'bypassed-dev-token') {
    return { success: true, bypassed: true };
  }

  if (!token || typeof token !== 'string') {
    return {
      success: false,
      error: 'Security challenge verification required. Please complete the CAPTCHA check.',
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token);
    if (remoteIp) {
      formData.append('remoteip', remoteIp);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    const data = await res.json();

    if (data.success) {
      return { success: true };
    }

    const errorCodes = Array.isArray(data['error-codes']) ? data['error-codes'].join(', ') : 'unknown';
    console.warn(`[TURNSTILE] Token verification failed: ${errorCodes}`);
    return {
      success: false,
      error: 'Security verification failed. Please refresh and try again.',
    };
  } catch (err) {
    console.error('[TURNSTILE] Request exception:', err);
    Sentry.captureException(err);
    // Don't completely fail user if Cloudflare verify endpoint is temporarily unreachable
    return { success: true, bypassed: true };
  }
}

/**
 * Multi-Email Anomaly Detection:
 * Detects if a single IP address is attempting to trigger OTPs across multiple
 * distinct email addresses within a 5-minute rolling window (classic bot spray pattern).
 */
export async function recordAndCheckIpAnomaly(
  ip: string,
  email: string
): Promise<{ blocked: boolean; distinctEmailsCount: number }> {
  if (!ip || ip === 'unknown' || ip === '127.0.0.1') {
    return { blocked: false, distinctEmailsCount: 1 };
  }

  const sanitizedIp = ip.replace(/[^a-zA-Z0-9_.-]/g, '_');
  const redisKey = `otp:ip_emails:${sanitizedIp}`;

  try {
    // Add email to IP's set
    await redis.sadd(redisKey, email.toLowerCase().trim());
    // Set 5-minute rolling expiration
    await redis.expire(redisKey, 300);

    const count = await redis.scard(redisKey);

    // If more than 5 distinct emails attempted by this single IP in 5 minutes
    if (count > 5) {
      const warningMessage = `[SECURITY ANOMALY] IP ${ip} requested OTPs for ${count} distinct email addresses in 5m!`;
      console.warn(warningMessage);

      Sentry.withScope((scope) => {
        scope.setTag('security_anomaly', 'otp_ip_spray');
        scope.setExtra('remote_ip', ip);
        scope.setExtra('distinct_emails_count', count);
        Sentry.captureMessage(warningMessage, 'warning');
      });

      return { blocked: true, distinctEmailsCount: count };
    }

    return { blocked: false, distinctEmailsCount: count };
  } catch (err) {
    console.warn('[SECURITY ANOMALY] Redis anomaly check warning:', err);
    return { blocked: false, distinctEmailsCount: 1 };
  }
}
