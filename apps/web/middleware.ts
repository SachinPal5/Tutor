import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_ROUTES = [
  '/',
  '/auth/login',
  '/auth/signup',
  '/auth/verify-email',
  '/auth/error',
  '/staff/login',
  '/admissions',
  '/courses',
  '/study',
  '/notes',
];

const ADMIN_ROUTES = ['/admin'];
const TEACHER_ROUTES = ['/teacher'];
const STUDENT_ROUTES = ['/student'];

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (PUBLIC_ROUTES.some(r => pathname === r || pathname.startsWith(r + '/'))) {
    return NextResponse.next();
  }

  const token = request.cookies.get('auth-token')?.value;

  if (!token) {
    const isStaffRoute = ADMIN_ROUTES.some(r => pathname.startsWith(r)) ||
                         TEACHER_ROUTES.some(r => pathname.startsWith(r));
    const redirectTo = isStaffRoute ? '/staff/login' : '/auth/login';
    return NextResponse.redirect(new URL(redirectTo, request.url));
  }

  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
    const role = payload.role as string;

    // Admin routes — admin only
    if (ADMIN_ROUTES.some(r => pathname.startsWith(r))) {
      if (role !== 'admin') {
        return NextResponse.redirect(new URL('/staff/login', request.url));
      }
    }

    // Teacher routes — teacher or admin
    if (TEACHER_ROUTES.some(r => pathname.startsWith(r))) {
      if (!['admin', 'teacher'].includes(role)) {
        return NextResponse.redirect(new URL('/staff/login', request.url));
      }
    }

    // Student routes — student only
    if (STUDENT_ROUTES.some(r => pathname.startsWith(r))) {
      if (role !== 'student') {
        return NextResponse.redirect(new URL('/auth/login', request.url));
      }
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
