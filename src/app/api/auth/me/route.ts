import { NextRequest } from 'next/server';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);

        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        return successResponse({
            id: user.id,
            email: user.email,
            name: user.name,
            emailVerified: user.emailVerified,
            createdAt: user.createdAt,
        });

    } catch (error) {
        console.error('Get current user error:', error);
        return errorResponse('Internal server error', 500);
    }
}
