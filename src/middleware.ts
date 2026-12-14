import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';
import { CHANGE_PASSWORD_ROUTE } from './shared/constants/auth.constants';
import { ADMIN_ROLES } from './shared/constants/user.constants';

const ADMIN_LOGIN_PATH = '/admin/dang-nhap';
const CLIENT_LOGIN_PATH = '/dang-nhap';

const authPages = ['/dang-nhap', '/dang-ky'];

const protectedClientRoutes = [
  '/thong-tin',
  '/don-hang-cua-toi',
  '/yeu-thich',
  ...CHANGE_PASSWORD_ROUTE.map(r => '/password' + (r.startsWith('/') ? r : '/' + r))
];

const isStartsWith = (pathname: string, routes: string[]) => {
  return routes.some(route => pathname === route || pathname.startsWith(`${route}/`));
};

const redirectTo = (path: string, request: NextRequest) => {
  return NextResponse.redirect(new URL(path, request.url));
};

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET
  });

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isAdminLoginPage = pathname === ADMIN_LOGIN_PATH;
  const isAuthPage = isStartsWith(pathname, authPages);
  const isProtectedClientRoute = isStartsWith(pathname, protectedClientRoutes);

  if (isAdminLoginPage) {
    if (!token) return NextResponse.next();

    const role = token.role as string;

    if (ADMIN_ROLES.includes(role as (typeof ADMIN_ROLES)[number])) {
      return redirectTo('/admin', request);
    }

    return redirectTo('/', request);
  }

  if (isAdminRoute) {
    if (!token) {
      const loginUrl = new URL(ADMIN_LOGIN_PATH, request.url);
      loginUrl.searchParams.set('callbackUrl', pathname + search);

      return NextResponse.redirect(loginUrl);
    }

    const role = token.role as string;

    if (!ADMIN_ROLES.includes(role as (typeof ADMIN_ROLES)[number])) {
      return redirectTo('/unauthorized', request);
    }

    return NextResponse.next();
  }

  if (isAuthPage) {
    if (token) {
      return redirectTo('/', request);
    }

    return NextResponse.next();
  }

  if (isProtectedClientRoute) {
    if (!token) {
      const loginUrl = new URL(CLIENT_LOGIN_PATH, request.url);
      loginUrl.searchParams.set('callbackUrl', pathname + search);

      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/thong-tin/:path*',
    '/don-hang-cua-toi/:path*',
    '/yeu-thich/:path*',
    '/dang-nhap',
    '/dang-ky'
  ]
};
