import * as Sentry from '@sentry/nextjs';
import { UserRole } from '@/types';

export function setTelemetryUser(user: { uid: string; email?: string | null; role?: UserRole } | null) {
  if (!user || !user.uid) {
    Sentry.setUser(null);
    return;
  }

  const maskedEmail = user.email
    ? `${user.email.charAt(0)}***@${user.email.split('@')[1] || 'domain.com'}`
    : undefined;

  Sentry.setUser({
    id: user.uid,
    email: maskedEmail,
  });

  if (user.role) {
    Sentry.setTag('user_role', user.role);
  }
}

export function logOrderBreadcrumb(
  orderId: string,
  action: string,
  data?: Record<string, unknown>
) {
  Sentry.addBreadcrumb({
    category: 'order',
    message: `Order #${orderId.slice(-4)}: ${action}`,
    level: 'info',
    data: {
      orderId,
      ...data,
    },
  });
}

export function logSeatBreadcrumb(
  seatCode: string,
  action: 'claim' | 'release' | 'view',
  data?: Record<string, unknown>
) {
  Sentry.addBreadcrumb({
    category: 'seat',
    message: `Seat ${seatCode}: ${action}`,
    level: 'info',
    data: {
      seatCode,
      ...data,
    },
  });
}

export function logKitchenStatusBreadcrumb(
  isOpen: boolean,
  message?: string | null
) {
  Sentry.addBreadcrumb({
    category: 'kitchen',
    message: `Kitchen status changed: ${isOpen ? 'OPEN' : 'CLOSED'}`,
    level: 'info',
    data: {
      isOpen,
      reason: message || undefined,
    },
  });
}

export function logAuthBreadcrumb(
  action: 'send_otp' | 'verify_otp' | 'sign_out' | 'rate_limited',
  email?: string,
  extra?: Record<string, unknown>
) {
  const domain = email && email.includes('@') ? email.split('@')[1] : undefined;
  Sentry.addBreadcrumb({
    category: 'auth',
    message: `Auth: ${action} (${domain || 'unknown domain'})`,
    level: action === 'rate_limited' ? 'warning' : 'info',
    data: extra,
  });
}
