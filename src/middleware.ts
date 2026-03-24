import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Basit auth kontrolü: 'vocalis_session' cookie'si var mı?
  const session = request.cookies.get('vocalis_session');
  const { pathname } = request.nextUrl;

  // Login sayfasındaysa ve session varsa dashboard'a yönlendir
  if (pathname === '/' && session) {
    return NextResponse.redirect(new URL('/contacts', request.url));
  }

  // Dashboard veya çağrı sayfasındaysa ve session yoksa login'e yönlendir
  if ((pathname.startsWith('/contacts') || pathname.startsWith('/call')) && !session) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/contacts/:path*', '/call/:path*'],
};
