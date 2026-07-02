import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get('companyId');
        const days = parseInt(searchParams.get('days') || '30', 10);

        if (!companyId) {
            return errorResponse('Company ID is required', 400);
        }

        // Verify company access
        const company = db.companies.findById(companyId);
        if (!company) {
            return errorResponse('Company not found', 404);
        }
        if (company.userId !== user.id) {
            return errorResponse('Access denied to this company', 403);
        }

        const upcomingTasks = db.compliance.findUpcoming(companyId, days);

        return successResponse({
            data: upcomingTasks,
            total: upcomingTasks.length,
            days,
        });

    } catch (error) {
        console.error('Get upcoming compliance error:', error);
        return errorResponse('Internal server error', 500);
    }
}
