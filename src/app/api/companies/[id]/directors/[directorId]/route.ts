import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { updateDirectorSchema } from '@/lib/validations';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

interface RouteParams {
    params: Promise<{ id: string; directorId: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id, directorId } = await params;
        const company = db.companies.findById(id);
        if (!company) {
            return errorResponse('Company not found', 404);
        }

        if (company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const director = db.directors.findById(directorId);
        if (!director || director.companyId !== id) {
            return errorResponse('Director not found', 404);
        }

        return successResponse(director);

    } catch (error) {
        console.error('Get director error:', error);
        return errorResponse('Internal server error', 500);
    }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id, directorId } = await params;
        const company = db.companies.findById(id);
        if (!company) {
            return errorResponse('Company not found', 404);
        }

        if (company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const director = db.directors.findById(directorId);
        if (!director || director.companyId !== id) {
            return errorResponse('Director not found', 404);
        }

        const body = await request.json();

        // Validate input
        const result = updateDirectorSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const updates = result.data;

        // DIN must remain unique within the company
        if (updates.din && updates.din !== director.din) {
            const duplicate = db.directors
                .findByCompanyId(id)
                .some((d) => d.id !== directorId && d.din === updates.din);
            if (duplicate) {
                return errorResponse('A director with this DIN already exists for this company', 400);
            }
        }

        const updatedDirector = db.directors.update(directorId, updates);

        if (!updatedDirector) {
            return errorResponse('Failed to update director', 500);
        }

        return successResponse(updatedDirector, 'Director updated successfully');

    } catch (error) {
        console.error('Update director error:', error);
        return errorResponse('Internal server error', 500);
    }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id, directorId } = await params;
        const company = db.companies.findById(id);
        if (!company) {
            return errorResponse('Company not found', 404);
        }

        if (company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const director = db.directors.findById(directorId);
        if (!director || director.companyId !== id) {
            return errorResponse('Director not found', 404);
        }

        const deleted = db.directors.delete(directorId);

        if (!deleted) {
            return errorResponse('Failed to delete director', 500);
        }

        return successResponse(null, 'Director removed successfully');

    } catch (error) {
        console.error('Delete director error:', error);
        return errorResponse('Internal server error', 500);
    }
}
