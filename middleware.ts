import createMiddleware from 'next-intl/middleware';
import { routing } from './src/i18n/routing';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware(routing);

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Skip /admin routes for next-intl
  if (pathname.startsWith('/admin')) {
    const isLoginPage = pathname === '/admin/login' || pathname === '/admin/signup';
    const hasAuth = req.cookies.get('admin_token');

    // Simple auth check
    if (!hasAuth && !isLoginPage) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }

    if (hasAuth && isLoginPage) {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url));
    }

    return NextResponse.next();
  }

  // 2. Apply next-intl for all other routes
  return intlMiddleware(req);
}

export const config = {
  // Match all pathnames except for static files and api
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
