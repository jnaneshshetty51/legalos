import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { forgotPasswordSchema } from '@/lib/validations';
import { generateOtp, hashOtp, otpExpiryDate, successResponse, errorResponse } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const result = forgotPasswordSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const { email } = result.data;
        const user = await db.users.findByEmail(email);

        // Always respond with success so the endpoint can't be used to
        // enumerate which emails have accounts.
        if (user) {
            const otp = generateOtp();
            const otpCodeHash = await hashOtp(otp);

            await db.users.update(user.id, {
                otpCodeHash,
                otpExpiresAt: otpExpiryDate(),
                otpAttempts: 0,
            });

            // No transactional email provider is configured yet — log the
            // code so it can be used in local/dev testing.
            console.log(`[forgot-password] OTP for ${user.email}: ${otp}`);
        }

        return successResponse({ email }, 'If an account exists for that email, a verification code has been sent.');

    } catch (error) {
        console.error('Forgot password error:', error);
        return errorResponse('Internal server error', 500);
    }
}
