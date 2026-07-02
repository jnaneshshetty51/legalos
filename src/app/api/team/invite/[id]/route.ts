import { NextRequest } from 'next/server';
import { randomUUID } from 'crypto';
import { db } from '@/lib/db';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

interface RouteParams {
    params: Promise<{ id: string }>;
}

async function canManageTeam(userId: string, companyId: string): Promise<boolean> {
    const company = await db.companies.findById(companyId);
    if (!company) return false;
    if (company.userId === userId) return true;

    const memberships = await db.teamMembers.findByUserId(userId);
    return memberships.some((m) => m.companyId === companyId && m.status === 'active' && m.role === 'admin');
}

// Cancel a pending invite
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const invite = await db.teamMembers.findById(id);
        if (!invite || invite.status !== 'pending') {
            return errorResponse('Invite not found', 404);
        }

        if (!(await canManageTeam(user.id, invite.companyId))) {
            return errorResponse('Access denied', 403);
        }

        await db.teamMembers.delete(id);
        return successResponse(null, 'Invitation cancelled');

    } catch (error) {
        console.error('Cancel invite error:', error);
        return errorResponse('Internal server error', 500);
    }
}

// Resend a pending invite: refresh its token and invitedAt (extends expiry)
export async function PATCH(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const invite = await db.teamMembers.findById(id);
        if (!invite || invite.status !== 'pending') {
            return errorResponse('Invite not found', 404);
        }

        if (!(await canManageTeam(user.id, invite.companyId))) {
            return errorResponse('Access denied', 403);
        }

        const inviteToken = randomUUID();
        const updated = await db.teamMembers.update(id, {
            inviteToken,
            invitedAt: new Date(),
        });

        return successResponse({ id, token: inviteToken, invitedAt: updated?.invitedAt }, 'Invitation resent');

    } catch (error) {
        console.error('Resend invite error:', error);
        return errorResponse('Internal server error', 500);
    }
}
