import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { markComplianceSchema } from '@/lib/validations';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const task = db.compliance.findById(id);

        if (!task) {
            return errorResponse('Compliance task not found', 404);
        }

        // Verify company access
        const company = db.companies.findById(task.companyId);
        if (!company || company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        return successResponse(task);

    } catch (error) {
        console.error('Get compliance task error:', error);
        return errorResponse('Internal server error', 500);
    }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const task = db.compliance.findById(id);

        if (!task) {
            return errorResponse('Compliance task not found', 404);
        }

        // Verify company access
        const company = db.companies.findById(task.companyId);
        if (!company || company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const body = await request.json();

        // Update task
        const updatedTask = db.compliance.update(id, body);

        if (!updatedTask) {
            return errorResponse('Failed to update compliance task', 500);
        }

        return successResponse(updatedTask, 'Compliance task updated successfully');

    } catch (error) {
        console.error('Update compliance task error:', error);
        return errorResponse('Internal server error', 500);
    }
}

// Mark compliance task (mark as filed/completed)
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const task = db.compliance.findById(id);

        if (!task) {
            return errorResponse('Compliance task not found', 404);
        }

        // Verify company access
        const company = db.companies.findById(task.companyId);
        if (!company || company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const body = await request.json();

        // Validate input
        const result = markComplianceSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const updates: Record<string, unknown> = {
            status: result.data.status,
        };

        if (result.data.status === 'completed') {
            updates.completedAt = new Date().toISOString();
        }

        if (result.data.proofUrl) {
            updates.proofUrl = result.data.proofUrl;
        }

        // Update task
        const updatedTask = db.compliance.update(id, updates);

        if (!updatedTask) {
            return errorResponse('Failed to update compliance task', 500);
        }

        return successResponse(updatedTask, 'Compliance task marked successfully');

    } catch (error) {
        console.error('Mark compliance task error:', error);
        return errorResponse('Internal server error', 500);
    }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const task = db.compliance.findById(id);

        if (!task) {
            return errorResponse('Compliance task not found', 404);
        }

        // Verify company access
        const company = db.companies.findById(task.companyId);
        if (!company || company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        // Delete task
        const deleted = db.compliance.delete(id);

        if (!deleted) {
            return errorResponse('Failed to delete compliance task', 500);
        }

        return successResponse(null, 'Compliance task deleted successfully');

    } catch (error) {
        console.error('Delete compliance task error:', error);
        return errorResponse('Internal server error', 500);
    }
}
