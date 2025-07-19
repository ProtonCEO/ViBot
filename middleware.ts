import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { jwtVerify } from 'jose';

const PUBLIC_PATHS = [
  '/login',
  '/signup',
  '/favicon.ico',
  '/api/login',
  '/api/signup',
  '/api/auth',
  '/creator-login',
  '/onboarding',
];

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  if (PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  let userPayload: any = null;

  const nextAuthToken = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (nextAuthToken) {
    console.log('✅ NextAuth token found', nextAuthToken);
    userPayload = nextAuthToken;
  }

  if (!userPayload) {
    const cookieToken = req.cookies.get('token')?.value;
    if (!cookieToken) {
      console.log('❌ No token found — redirecting to login');
      return NextResponse.redirect(new URL('/login', req.url));
    }

    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(cookieToken, secret);
      console.log('✅ Custom JWT payload:', payload);
      userPayload = payload;
    } catch (err) {
      console.error('❌ JWT verification failed — redirecting to login:', err);
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }

  // Creator dashboard role check
  if (pathname.startsWith('/creator-dashboard')) {
    const promote = searchParams.get('promote');
    const reload = searchParams.get('reload');

    if (promote === 'true' || reload === 'true') {
      return NextResponse.next();
    }

    if (userPayload.role !== 'CREATOR') {
      console.log('❌ Not a creator — redirecting');
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }

  // Onboarding check
  if (!userPayload.hasOnboarded && pathname !== '/onboarding') {
    console.log('🚧 User has not completed onboarding — redirecting');
    return NextResponse.redirect(new URL('/onboarding', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/explore',
    '/creator-dashboard/:path*',
    '/api/me',
  ],
};
 