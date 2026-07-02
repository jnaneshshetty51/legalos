import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { addMessageSchema } from "@/lib/validations";
import { getCurrentUser, successResponse, errorResponse } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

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
        const conversation = db.conversations.findById(id);

        if (!conversation) {
            return errorResponse('Conversation not found', 404);
        }

        // Verify ownership
        if (conversation.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        return successResponse(conversation);

    } catch (error) {
        console.error('Get conversation error:', error);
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
        const conversation = db.conversations.findById(id);

        if (!conversation) {
            return errorResponse('Conversation not found', 404);
        }

        // Verify ownership
        if (conversation.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        // Delete conversation
        const deleted = db.conversations.delete(id);

        if (!deleted) {
            return errorResponse('Failed to delete conversation', 500);
        }

        // Note: Associated documents should be cleaned up via the documents API
        // by passing conversationId to the DELETE /api/chat/documents?conversationId=xxx

        return successResponse(null, 'Conversation deleted successfully');

    } catch (error) {
        console.error('Delete conversation error:', error);
        return errorResponse('Internal server error', 500);
    }
}

// Add message to conversation
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const conversation = db.conversations.findById(id);

        if (!conversation) {
            return errorResponse('Conversation not found', 404);
        }

        // Verify ownership
        if (conversation.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const body = await request.json();

        // Validate input
        const result = addMessageSchema.safeParse(body);
        if (!result.success) {
            return errorResponse(result.error.issues[0].message, 400);
        }

        // Create message with optional document references
        const message = {
            id: uuidv4(),
            role: 'user' as const,
            content: result.data.content,
            timestamp: new Date().toISOString(),
            attachments: result.data.attachments || [],
            // Optional document metadata stored with message
            documentRefs: body.documentRefs || [],
        };

        // Add message to conversation
        const updatedConversation = db.conversations.addMessage(id, message);

        if (!updatedConversation) {
            return errorResponse('Failed to add message', 500);
        }

        return successResponse(message, 'Message added successfully');

    } catch (error) {
        console.error('Add message error:', error);
        return errorResponse('Internal server error', 500);
    }
}

// Update conversation (e.g., to add document references)
export async function PATCH(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { id } = await params;
        const conversation = db.conversations.findById(id);

        if (!conversation) {
            return errorResponse('Conversation not found', 404);
        }

        // Verify ownership
        if (conversation.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        const body = await request.json();

        // Update conversation with document references
        const updates: Record<string, unknown> = {};

        if (body.title) {
            updates.title = body.title;
        }

        if (body.documentIds) {
            updates.documentIds = body.documentIds;
        }

        const updatedConversation = db.conversations.update(id, updates);

        if (!updatedConversation) {
            return errorResponse('Failed to update conversation', 500);
        }

        return successResponse(updatedConversation, 'Conversation updated successfully');

    } catch (error) {
        console.error('Update conversation error:', error);
        return errorResponse('Internal server error', 500);
    }
}
