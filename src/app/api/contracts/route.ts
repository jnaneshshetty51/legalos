import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { contractSchema, paginationSchema } from '@/lib/validations';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get('companyId');
        const status = searchParams.get('status');
        const type = searchParams.get('type');

        const pagination = paginationSchema.safeParse(Object.fromEntries(searchParams));
        const page = pagination.success ? pagination.data.page : 1;
        const pageSize = pagination.success ? pagination.data.pageSize : 20;

        let contracts = db.contracts.findByCompanyId(companyId || '');

        // Filter by status if provided
        if (status) {
            contracts = contracts.filter(c => c.status === status);
        }

        // Filter by type if provided
        if (type) {
            contracts = contracts.filter(c => c.type === type);
        }

        // Paginate
        const start = (page - 1) * pageSize;
        const paginatedContracts = contracts.slice(start, start + pageSize);

        return successResponse({
            data: paginatedContracts,
            total: contracts.length,
            page,
            pageSize,
            totalPages: Math.ceil(contracts.length / pageSize),
        });

    } catch (error) {
        console.error('Get contracts error:', error);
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
        const result = contractSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const contractData = result.data;

        // Verify company ownership
        const company = db.companies.findById(contractData.companyId);
        if (!company) {
            return errorResponse('Company not found', 404);
        }
        if (company.userId !== user.id) {
            return errorResponse('Access denied to this company', 403);
        }

        // Create initial version first
        const initialVersionId = uuidv4();

        // Create contract
        const contract = db.contracts.create({
            companyId: contractData.companyId,
            name: contractData.name,
            type: contractData.type,
            status: contractData.status || 'draft',
            parties: contractData.parties,
            value: contractData.value,
            riskScore: contractData.riskScore,
            expiryDate: contractData.expiryDate,
            owner: contractData.owner,
            tags: contractData.tags || [],
            currentVersionId: initialVersionId,
        });

        // Create initial version
        db.contractVersions.create({
            contractId: contract.id,
            versionNumber: '1.0',
            content: '',
            clauses: [],
            createdBy: user.id,
        });

        return successResponse(contract, 'Contract created successfully');

    } catch (error) {
        console.error('Create contract error:', error);
        return errorResponse('Internal server error', 500);
    }
}
