import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { loginSchema } from '@/lib/validations';
import { hashPassword, verifyPassword, createToken, setAuthCookie, successResponse, errorResponse } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate input
        const result = loginSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const { email, password } = result.data;

        // Find user by email
        const user = await db.users.findByEmail(email);
        if (!user) {
            return errorResponse('Invalid email or password', 401);
        }

        // Verify password
        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) {
            return errorResponse('Invalid email or password', 401);
        }

        // Create JWT token
        const token = await createToken({
            userId: user.id,
            email: user.email,
        });

        // Set auth cookie
        await setAuthCookie(token);

        // Return user data (without password)
        return successResponse({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                emailVerified: user.emailVerified,
            },
            token,
        }, 'Login successful');

    } catch (error) {
        console.error('Login error:', error);
        return errorResponse('Internal server error', 500);
    }
}
