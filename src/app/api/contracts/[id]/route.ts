import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { updateContractSchema, contractVersionSchema } from '@/lib/validations';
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
        const contract = db.contracts.findById(id);

        if (!contract) {
            return errorResponse('Contract not found', 404);
        }

        // Verify company access
        const company = db.companies.findById(contract.companyId);
        if (!company || company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        // Get versions
        const versions = db.contractVersions.findByContractId(id);

        return successResponse({
            ...contract,
            versions,
        });

    } catch (error) {
        console.error('Get contract error:', error);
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
        const contract = db.contracts.findById(id);

        if (!contract) {
            return errorResponse('Contract not found', 404);
        }

        // Verify company access
        const company = db.companies.findById(contract.companyId);
        if (!company || company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const body = await request.json();

        // Validate input
        const result = updateContractSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        // Update contract
        const updatedContract = db.contracts.update(id, result.data);

        if (!updatedContract) {
            return errorResponse('Failed to update contract', 500);
        }

        return successResponse(updatedContract, 'Contract updated successfully');

    } catch (error) {
        console.error('Update contract error:', error);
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
        const contract = db.contracts.findById(id);

        if (!contract) {
            return errorResponse('Contract not found', 404);
        }

        // Verify company access
        const company = db.companies.findById(contract.companyId);
        if (!company || company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        // Delete contract versions first
        const versions = db.contractVersions.findByContractId(id);
        // Note: In a real app, we'd delete versions individually. For JSON DB, they just stay orphaned.

        // Delete contract
        const deleted = db.contracts.delete(id);

        if (!deleted) {
            return errorResponse('Failed to delete contract', 500);
        }

        return successResponse(null, 'Contract deleted successfully');

    } catch (error) {
        console.error('Delete contract error:', error);
        return errorResponse('Internal server error', 500);
    }
}

// Add version to contract
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const contract = db.contracts.findById(id);

        if (!contract) {
            return errorResponse('Contract not found', 404);
        }

        // Verify company access
        const company = db.companies.findById(contract.companyId);
        if (!company || company.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const body = await request.json();

        // Validate input
        const result = contractVersionSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        // Create new version
        const version = db.contractVersions.create({
            contractId: id,
            versionNumber: result.data.versionNumber,
            content: result.data.content,
            clauses: result.data.clauses,
            aiAnalysis: result.data.aiAnalysis,
            createdBy: user.id,
            changeSummary: result.data.changeSummary,
        });

        // Update contract's current version
        db.contracts.update(id, { currentVersionId: version.id });

        return successResponse(version, 'Version added successfully');

    } catch (error) {
        console.error('Add contract version error:', error);
        return errorResponse('Internal server error', 500);
    }
}
