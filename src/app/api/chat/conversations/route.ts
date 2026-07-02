import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { createConversationSchema, paginationSchema } from '@/lib/validations';
import { getCurrentUser, successResponse, errorResponse } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get('companyId');

        const pagination = paginationSchema.safeParse(Object.fromEntries(searchParams));
        const page = pagination.success ? pagination.data.page : 1;
        const pageSize = pagination.success ? pagination.data.pageSize : 20;

        let conversations = db.conversations.findByUserId(user.id);

        // Filter by company if provided
        if (companyId) {
            conversations = conversations.filter(c => c.companyId === companyId);
        }

        // Sort by updated date (most recent first)
        conversations.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

        // Paginate
        const start = (page - 1) * pageSize;
        const paginatedConversations = conversations.slice(start, start + pageSize);

        // Return conversations without full message history for list view
        const listView = paginatedConversations.map(c => ({
            id: c.id,
            userId: c.userId,
            companyId: c.companyId,
            title: c.title,
            contextType: c.contextType,
            contextId: c.contextId,
            messageCount: c.messages.length,
            summary: c.summary,
            createdAt: c.createdAt,
            updatedAt: c.updatedAt,
        }));

        return successResponse({
            data: listView,
            total: conversations.length,
            page,
            pageSize,
            totalPages: Math.ceil(conversations.length / pageSize),
        });

    } catch (error) {
        console.error('Get conversations error:', error);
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
        const result = createConversationSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        const { companyId, title, contextType, contextId } = result.data;

        // Verify company access
        const company = db.companies.findById(companyId);
        if (!company) {
            return errorResponse('Company not found', 404);
        }
        if (company.userId !== user.id) {
            return errorResponse('Access denied to this company', 403);
        }

        // Create conversation
        const conversation = db.conversations.create({
            userId: user.id,
            companyId,
            title,
            contextType,
            contextId,
            messages: [],
        });

        return successResponse(conversation, 'Conversation created successfully');

    } catch (error) {
        console.error('Create conversation error:', error);
        return errorResponse('Internal server error', 500);
    }
}
