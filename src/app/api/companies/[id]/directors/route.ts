import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { directorSchema } from '@/lib/validations';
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
        const company = db.companies.findById(id);
        if (!company) {
            return errorResponse('Company not found', 404);
        }

        if (company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const directors = db.directors.findByCompanyId(id);
        return successResponse(directors);

    } catch (error) {
        console.error('List directors error:', error);
        return errorResponse('Internal server error', 500);
    }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const company = db.companies.findById(id);
        if (!company) {
            return errorResponse('Company not found', 404);
        }

        if (company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const body = await request.json();

        // Validate input
        const result = directorSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const directorData = result.data;

        // DIN must be unique within the company
        const existingDirectors = db.directors.findByCompanyId(id);
        if (existingDirectors.some((d) => d.din === directorData.din)) {
            return errorResponse('A director with this DIN already exists for this company', 400);
        }

        const director = db.directors.create({
            companyId: id,
            ...directorData,
        });

        return successResponse(director, 'Director added successfully');

    } catch (error) {
        console.error('Create director error:', error);
        return errorResponse('Internal server error', 500);
    }
}
