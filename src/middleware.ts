import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_ORIGINS = new Set([
  'https://newtown-express.web.app',
  'https://newtown-express.firebaseapp.com',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
]);

function isAllowedOrigin(origin: string | null): boolean {
  // Same-origin, native app container, curl, or internal fetch without Origin header
  if (!origin) return true;

  if (ALLOWED_ORIGINS.has(origin)) return true;

  // Android Trusted Web Activity (TWA) app origin
  if (origin.startsWith('android-app://')) {
    return true;
  }

  return false;
}

export function middleware(req: NextRequest) {
  const origin = req.headers.get('origin');
  const isApiRoute = req.nextUrl.pathname.startsWith('/api/');

  if (!isApiRoute) {
    return NextResponse.next();
  }

  const allowed = isAllowedOrigin(origin);

  // Handle CORS Preflight
  if (req.method === 'OPTIONS') {
    if (!allowed) {
      return new NextResponse(null, { status: 403 });
    }

    const preflightHeaders = new Headers();
    preflightHeaders.set('Access-Control-Allow-Origin', origin || '*');
    preflightHeaders.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    preflightHeaders.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    preflightHeaders.set('Access-Control-Max-Age', '86400');
    preflightHeaders.set('Vary', 'Origin');

    return new NextResponse(null, {
      status: 204,
      headers: preflightHeaders,
    });
  }

  // Handle Standard API requests
  const response = NextResponse.next();

  if (allowed && origin) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    response.headers.set('Vary', 'Origin');
  }

  return response;
}

export const config = {
  matcher: '/api/:path*',
};
