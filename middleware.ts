import { NextRequest, NextResponse } from 'next/server';

// Define public and protected routes based on Navbar
const PUBLIC_PATHS = [
  '/',
  '/login',
  '/sign-up',
  '/forgot-password',
  '/all-listings',
];

const USER_PATHS = [
  '/',
  '/all-listings',
  '/my-listings',
  '/saved-listings',
  '/create-listing',
  '/user-messages',
  '/my-orders',
  '/settings',
];

const ADMIN_PATHS = [
  '/admin',
  '/admin/all-listings',
  '/admin/pending-approvals',
  '/admin/categories',
  '/admin/users',
  '/admin/manage-orders',
  '/admin/ads',
  '/admin/settings',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;
  const role = request.cookies.get('role')?.value;

  // Allow all public routes
  if (PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(path + '/'))) {
    return NextResponse.next();
  }

  // If not logged in, redirect to login for protected routes
  if (!token || !role) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // User role protection
  if (role === 'user') {
    if (!USER_PATHS.some((path) => pathname === path || pathname.startsWith(path + '/'))) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Admin role protection
  if (role === 'admin') {
    if (!ADMIN_PATHS.some((path) => pathname === path || pathname.startsWith(path + '/'))) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Otherwise, allow
  return NextResponse.next();
}

// export const config = {
//   matcher: [
//     '/((?!_next/static|_next/image|favicon.ico).*)',
//   ],
// }; 
export const config = {
  matcher: "/:path*",
};
// export const config = {
//   matcher: [
//     '/((?!api|_next|favicon.ico).*)',
//   ],
// };