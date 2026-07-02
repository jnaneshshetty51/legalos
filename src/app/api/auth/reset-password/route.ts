import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { resetPasswordSchema } from '@/lib/validations';
import { verifyResetToken, hashPassword, createToken, setAuthCookie, successResponse, errorResponse } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const result = resetPasswordSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const { token, password } = result.data;

        const payload = await verifyResetToken(token);
        if (!payload) {
            return errorResponse('This reset link is invalid or has expired', 400);
        }

        const user = await db.users.findById(payload.userId);
        if (!user) {
            return errorResponse('This reset link is invalid or has expired', 400);
        }

        const passwordHash = await hashPassword(password);
        await db.users.update(user.id, { passwordHash });

        // Log the user straight in so they land in the app after resetting.
        const sessionToken = await createToken({ userId: user.id, email: user.email });
        await setAuthCookie(sessionToken);

        return successResponse({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                emailVerified: user.emailVerified,
            },
        }, 'Password reset successfully');

    } catch (error) {
        console.error('Reset password error:', error);
        return errorResponse('Internal server error', 500);
    }
}
