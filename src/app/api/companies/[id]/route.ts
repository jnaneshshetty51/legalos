import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { updateCompanySchema } from '@/lib/validations';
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
        const company = await db.companies.findById(id);

        if (!company) {
            return errorResponse('Company not found', 404);
        }

        // Check ownership or active team membership
        const teamMemberships = await db.teamMembers.findByUserId(user.id);
        const isMember = teamMemberships.some((m) => m.companyId === id && m.status === 'active');
        if (company.userId !== user.id && !isMember) {
            return errorResponse('Access denied', 403);
        }

        return successResponse(company);

    } catch (error) {
        console.error('Get company error:', error);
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
        const company = await db.companies.findById(id);

        if (!company) {
            return errorResponse('Company not found', 404);
        }

        // Check ownership
        if (company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const body = await request.json();

        // Validate input
        const result = updateCompanySchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        // Update company
        const updatedCompany = await db.companies.update(id, result.data);

        if (!updatedCompany) {
            return errorResponse('Failed to update company', 500);
        }

        return successResponse(updatedCompany, 'Company updated successfully');

    } catch (error) {
        console.error('Update company error:', error);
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
        const company = await db.companies.findById(id);

        if (!company) {
            return errorResponse('Company not found', 404);
        }

        // Check ownership
        if (company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        // Delete company
        const deleted = await db.companies.delete(id);

        if (!deleted) {
            return errorResponse('Failed to delete company', 500);
        }

        return successResponse(null, 'Company deleted successfully');

    } catch (error) {
        console.error('Delete company error:', error);
        return errorResponse('Internal server error', 500);
    }
}
