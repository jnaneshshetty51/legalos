import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { acceptInviteSchema } from '@/lib/validations';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

const INVITE_EXPIRY_DAYS = 7;

function isExpired(invitedAt: Date): boolean {
    return invitedAt.getTime() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000 < Date.now();
}

// Public preview of an invite — lets the accept page show who/what it's for
// before the visitor has logged in.
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const token = searchParams.get('token');
        if (!token) {
            return errorResponse('token is required', 400);
        }

        const invite = await db.teamMembers.findByToken(token);
        if (!invite) {
            return errorResponse('This invite link is invalid', 404);
        }

        const company = await db.companies.findById(invite.companyId);
        if (!company) {
            return errorResponse('This invite link is invalid', 404);
        }

        return successResponse({
            email: invite.email,
            role: invite.role,
            companyName: company.name,
            status: invite.status,
            expired: invite.status === 'pending' && isExpired(invite.invitedAt),
        });

    } catch (error) {
        console.error('Preview invite error:', error);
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
        const result = acceptInviteSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const invite = await db.teamMembers.findByToken(result.data.token);
        if (!invite) {
            return errorResponse('This invite link is invalid', 404);
        }

        if (invite.status !== 'pending') {
            return errorResponse('This invite has already been used or revoked', 400);
        }

        if (isExpired(invite.invitedAt)) {
            return errorResponse('This invite has expired. Ask an admin to resend it.', 400);
        }

        if (invite.email.toLowerCase() !== user.email.toLowerCase()) {
            return errorResponse(`This invite was sent to ${invite.email}, not ${user.email}`, 403);
        }

        const accepted = await db.teamMembers.update(invite.id, {
            status: 'active',
            userId: user.id,
            name: user.name,
            joinedAt: new Date(),
            inviteToken: null,
        });

        const company = await db.companies.findById(invite.companyId);

        return successResponse(
            { companyId: invite.companyId, companyName: company?.name, member: accepted },
            'You have joined the team'
        );

    } catch (error) {
        console.error('Accept invite error:', error);
        return errorResponse('Internal server error', 500);
    }
}
