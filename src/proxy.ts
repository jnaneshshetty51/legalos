import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// JWT_SECRET must be set explicitly — falling back to a hardcoded default would let
// anyone forge valid session tokens using a secret visible in the source code.
if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not set. Add it to .env.local (see .env.example).');
}
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

// Routes that require authentication
const protectedRoutes = ['/dashboard', '/contracts', '/chat', '/compliance', '/vault', '/settings'];
// Routes that should redirect to dashboard if already authenticated
const authRoutes = ['/login', '/signup', '/forgot-password'];

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Get token from cookie
    const token = request.cookies.get('legalos-auth-token')?.value;

    let isAuthenticated = false;
    let user = null;

    if (token) {
        try {
            const { payload } = await jwtVerify(token, JWT_SECRET);
            isAuthenticated = true;
            user = payload;
        } catch {
            // Token invalid, proceed as unauthenticated
        }
    }

    // Check if it's a protected route
    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
    const isAuthRoute = authRoutes.some(route => pathname.startsWith(route));

    // Redirect to login if accessing protected route without auth
    if (isProtectedRoute && !isAuthenticated) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Redirect to dashboard if accessing auth route while authenticated
    if (isAuthRoute && isAuthenticated) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Add user info to headers for API routes
    if (pathname.startsWith('/api') && isAuthenticated && user) {
        const requestHeaders = new Headers(request.headers);
        requestHeaders.set('x-user-id', user.userId as string);
        requestHeaders.set('x-user-email', user.email as string);

        return NextResponse.next({
            request: {
                headers: requestHeaders,
            },
        });
    }

    return NextResponse.next();
}

// Configure which routes the proxy runs on
export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (public folder)
         */
        '/((?!_next/static|_next/image|favicon.ico|public).*)',
    ],
};
