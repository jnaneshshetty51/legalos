import { NextRequest } from 'next/server';
import { randomUUID } from 'crypto';
import { db } from '@/lib/db';
import { inviteTeamMembersSchema } from '@/lib/validations';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

const INVITE_EXPIRY_DAYS = 7;

// Owner of the company, or an active admin team member, may manage invites.
async function canManageTeam(userId: string, companyId: string): Promise<boolean> {
    const company = await db.companies.findById(companyId);
    if (!company) return false;
    if (company.userId === userId) return true;

    const memberships = await db.teamMembers.findByUserId(userId);
    return memberships.some((m) => m.companyId === companyId && m.status === 'active' && m.role === 'admin');
}

function withExpiry(invitedAt: Date) {
    const expiresAt = new Date(invitedAt.getTime() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
    return { expiresAt, expired: expiresAt.getTime() < Date.now() };
}

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get('companyId');
        if (!companyId) {
            return errorResponse('companyId is required', 400);
        }

        if (!(await canManageTeam(user.id, companyId))) {
            return errorResponse('Access denied', 403);
        }

        const members = await db.teamMembers.findByCompanyId(companyId);
        const invitations = members
            .filter((m) => m.status === 'pending')
            .map((m) => ({
                id: m.id,
                email: m.email,
                name: m.name,
                role: m.role,
                invitedAt: m.invitedAt,
                ...withExpiry(m.invitedAt),
            }));

        return successResponse(invitations);

    } catch (error) {
        console.error('List invites error:', error);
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
        const result = inviteTeamMembersSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }
        const { companyId, emails, role } = result.data;

        if (!(await canManageTeam(user.id, companyId))) {
            return errorResponse('Access denied', 403);
        }

        const existingMembers = await db.teamMembers.findByCompanyId(companyId);
        const invited: Array<{ id: string; email: string; role: string; token: string }> = [];
        const skipped: Array<{ email: string; reason: string }> = [];

        for (const rawEmail of emails) {
            const email = rawEmail.toLowerCase();
            const existing = existingMembers.find((m) => m.email.toLowerCase() === email);

            if (existing?.status === 'active') {
                skipped.push({ email, reason: 'Already an active team member' });
                continue;
            }

            const inviteToken = randomUUID();

            if (existing) {
                // Refresh the existing pending row instead of violating the
                // @@unique([companyId, email]) constraint with a duplicate insert.
                const updated = await db.teamMembers.update(existing.id, {
                    role,
                    inviteToken,
                    invitedAt: new Date(),
                    status: 'pending',
                });
                if (updated) {
                    invited.push({ id: updated.id, email: updated.email, role: updated.role, token: inviteToken });
                }
            } else {
                const invite = await db.teamMembers.create({
                    companyId,
                    email,
                    name: email.split('@')[0],
                    role,
                    status: 'pending',
                    inviteToken,
                    userId: null,
                    joinedAt: null,
                });
                invited.push({ id: invite.id, email: invite.email, role: invite.role, token: inviteToken });
            }
        }

        return successResponse(
            { invited, skipped },
            `Sent ${invited.length} invitation${invited.length === 1 ? '' : 's'}`
        );

    } catch (error) {
        console.error('Create invite error:', error);
        return errorResponse('Internal server error', 500);
    }
}
