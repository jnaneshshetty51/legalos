import { clearAuthCookie, successResponse } from '@/lib/auth';

export async function POST() {
    try {
        await clearAuthCookie();
        return successResponse(null, 'Logged out successfully');
    } catch (error) {
        console.error('Logout error:', error);
        return Response.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
