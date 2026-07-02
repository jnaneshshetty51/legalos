import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { complianceTaskSchema, paginationSchema } from '@/lib/validations';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get('companyId');
        const type = searchParams.get('type');
        const status = searchParams.get('status');

        const pagination = paginationSchema.safeParse(Object.fromEntries(searchParams));
        const page = pagination.success ? pagination.data.page : 1;
        const pageSize = pagination.success ? pagination.data.pageSize : 20;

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

        let tasks = db.compliance.findByCompanyId(companyId);

        // Filter by type if provided
        if (type) {
            tasks = tasks.filter(t => t.type === type);
        }

        // Filter by status if provided
        if (status) {
            tasks = tasks.filter(t => t.status === status);
        }

        // Sort by deadline (soonest first)
        tasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

        // Paginate
        const start = (page - 1) * pageSize;
        const paginatedTasks = tasks.slice(start, start + pageSize);

        return successResponse({
            data: paginatedTasks,
            total: tasks.length,
            page,
            pageSize,
            totalPages: Math.ceil(tasks.length / pageSize),
        });

    } catch (error) {
        console.error('Get compliance tasks error:', error);
        return errorResponse('Internal server error', 500);
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const body = await request.json();

        // Validate input
        const result = complianceTaskSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const taskData = result.data;

        // Verify company access
        const company = db.companies.findById(taskData.companyId);
        if (!company) {
            return errorResponse('Company not found', 404);
        }
        if (company.userId !== user.id) {
            return errorResponse('Access denied to this company', 403);
        }

        // Create compliance task
        const task = db.compliance.create({
            companyId: taskData.companyId,
            type: taskData.type,
            title: taskData.title,
            description: taskData.description,
            deadline: taskData.deadline,
            status: 'pending',
            documentsRequired: taskData.documentsRequired || [],
            governmentLink: taskData.governmentLink,
            responsibleUserId: taskData.responsibleUserId,
        });

        return successResponse(task, 'Compliance task created successfully');

    } catch (error) {
        console.error('Create compliance task error:', error);
        return errorResponse('Internal server error', 500);
    }
}
