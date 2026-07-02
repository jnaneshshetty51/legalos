import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { signupSchema } from '@/lib/validations';
import { hashPassword, createToken, setAuthCookie, successResponse, errorResponse } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate input
        const result = signupSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const { email, password, name } = result.data;

        // Check if user already exists
        const existingUser = await db.users.findByEmail(email);
        if (existingUser) {
            return errorResponse('User with this email already exists', 409);
        }

        // Hash password
        const passwordHash = await hashPassword(password);

        // Create user
        const user = await db.users.create({
            email,
            passwordHash,
            name,
            emailVerified: false, // Would be set via email verification in production
        });

        // Create JWT token
        const token = await createToken({
            userId: user.id,
            email: user.email,
        });

        // Set auth cookie
        await setAuthCookie(token);

        // Return user data
        return successResponse({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                emailVerified: user.emailVerified,
            },
            token,
        }, 'Account created successfully');

    } catch (error) {
        console.error('Signup error:', error);
        return errorResponse('Internal server error', 500);
    }
}
