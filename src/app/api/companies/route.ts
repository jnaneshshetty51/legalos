import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { companySchema, paginationSchema } from '@/lib/validations';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { searchParams } = new URL(request.url);
        const pagination = paginationSchema.safeParse(Object.fromEntries(searchParams));
        const page = pagination.success ? pagination.data.page : 1;
        const pageSize = pagination.success ? pagination.data.pageSize : 20;

        const companies = await db.companies.findByUserId(user.id);

        // Paginate
        const start = (page - 1) * pageSize;
        const paginatedCompanies = companies.slice(start, start + pageSize);

        return successResponse({
            data: paginatedCompanies,
            total: companies.length,
            page,
            pageSize,
            totalPages: Math.ceil(companies.length / pageSize),
        });

    } catch (error) {
        console.error('Get companies error:', error);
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
        const result = companySchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const companyData = result.data;

        // Create company
        const company = await db.companies.create({
            userId: user.id,
            name: companyData.name,
            legalName: companyData.legalName,
            brandName: companyData.brandName,
            companyType: companyData.companyType,
            gstin: companyData.gstin || undefined,
            pan: companyData.pan || undefined,
            cin: companyData.cin || undefined,
            state: companyData.state,
            address: companyData.address,
            city: companyData.city,
            pincode: companyData.pincode,
            industry: companyData.industry,
            size: companyData.size,
            dateOfIncorporation: companyData.foundedDate ? new Date(companyData.foundedDate) : undefined,
            aiPreferences: companyData.aiPreferences || {
                defaultJurisdiction: 'Delhi',
                defaultArbitrationCity: 'New Delhi',
                standardNoticePeriod: '30 days',
                preferredClauses: [],
                approvedTemplates: [],
            },
        });

        return successResponse(company, 'Company created successfully');

    } catch (error) {
        console.error('Create company error:', error);
        return errorResponse('Internal server error', 500);
    }
}
