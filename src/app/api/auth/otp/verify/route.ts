import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { verifyOtpSchema } from '@/lib/validations';
import {
    verifyOtp,
    isOtpExpired,
    otpAttemptsExceeded,
    createResetToken,
    successResponse,
    errorResponse,
} from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const result = verifyOtpSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const { email, otp } = result.data;
        const user = await db.users.findByEmail(email);

        if (!user || !user.otpCodeHash || !user.otpExpiresAt) {
            return errorResponse('Invalid or expired code', 400);
        }

        if (otpAttemptsExceeded(user.otpAttempts)) {
            return errorResponse('Too many attempts. Request a new code.', 429);
        }

        if (isOtpExpired(user.otpExpiresAt)) {
            return errorResponse('This code has expired. Request a new one.', 400);
        }

        const isValid = await verifyOtp(otp, user.otpCodeHash);
        if (!isValid) {
            await db.users.update(user.id, { otpAttempts: (user.otpAttempts ?? 0) + 1 });
            return errorResponse('Invalid code', 400);
        }

        // Code is single-use — clear it so it can't be replayed.
        await db.users.update(user.id, {
            otpCodeHash: null,
            otpExpiresAt: null,
            otpAttempts: 0,
        });

        const resetToken = await createResetToken(user.id);

        return successResponse({ resetToken }, 'Code verified');

    } catch (error) {
        console.error('Verify OTP error:', error);
        return errorResponse('Internal server error', 500);
    }
}
