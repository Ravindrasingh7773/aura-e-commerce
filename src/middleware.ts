import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { isRateLimited } from '@/lib/rate-limiter';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'aura_luxury_jwt_secret_key_2026_super_secure'
);

export async function middleware(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
  const url = req.nextUrl.clone();
  
  // 1. Rate Limiting on API routes
  if (url.pathname.startsWith('/api/')) {
    if (isRateLimited(ip)) {
      return new NextResponse(
        JSON.stringify({ message: 'Too many requests. Please try again later.' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  // 2. CSRF Protection for API mutation routes (POST, PUT, DELETE)
  if (
    url.pathname.startsWith('/api/') &&
    ['POST', 'PUT', 'DELETE'].includes(req.method)
  ) {
    const origin = req.headers.get('origin');
    const host = req.headers.get('host');
    
    if (origin && host) {
      const originHost = origin.replace(/^https?:\/\//, '');
      if (originHost !== host) {
        return new NextResponse(
          JSON.stringify({ message: 'CSRF validation failed: Origin mismatch' }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }
  }

  // 3. User Authentication & Authorization Checking
  const accessToken = req.cookies.get('accessToken')?.value;
  
  let userPayload: any = null;
  if (accessToken) {
    try {
      const { payload } = await jwtVerify(accessToken, JWT_SECRET);
      userPayload = payload;
    } catch (e) {
      // Access token invalid or expired. Allow normal route flow.
    }
  }

  const isAdminRoute = url.pathname.startsWith('/admin') || url.pathname.startsWith('/api/admin');
  const isUserRoute =
    url.pathname.startsWith('/dashboard') ||
    url.pathname.startsWith('/profile') ||
    url.pathname.startsWith('/orders') ||
    url.pathname.startsWith('/checkout') ||
    url.pathname.startsWith('/addresses') ||
    url.pathname.startsWith('/security');
  
  const isAuthRoute = url.pathname.startsWith('/login') || url.pathname.startsWith('/signup');

  // Admin routes access control
  if (isAdminRoute) {
    if (!userPayload || userPayload.role !== 'ADMIN') {
      if (url.pathname.startsWith('/api/')) {
        return new NextResponse(
          JSON.stringify({ message: 'Forbidden: Admin access required' }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
  }

  // Regular logged-in user routes access control
  if (isUserRoute) {
    if (!userPayload) {
      if (url.pathname.startsWith('/api/')) {
        return new NextResponse(
          JSON.stringify({ message: 'Unauthorized' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }
      url.pathname = '/login';
      url.searchParams.set('callbackUrl', req.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
  }

  // Auth pages (login/signup) redirect if already authenticated
  if (isAuthRoute && userPayload) {
    url.pathname = userPayload.role === 'ADMIN' ? '/admin' : '/dashboard';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/dashboard/:path*',
    '/profile/:path*',
    '/orders/:path*',
    '/checkout/:path*',
    '/addresses/:path*',
    '/security/:path*',
    '/login',
    '/signup',
    '/api/:path*',
  ],
};
