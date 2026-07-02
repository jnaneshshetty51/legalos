import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, successResponse, errorResponse } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

const DOCUMENTS_DIR = path.join(process.cwd(), 'data', 'chat-documents');

// Ensure documents directory exists
function ensureDocumentsDir() {
    const fs = require('fs');
    if (!fs.existsSync(DOCUMENTS_DIR)) {
        fs.mkdirSync(DOCUMENTS_DIR, { recursive: true });
    }
}

// Store document metadata and file
async function storeDocument(
    userId: string,
    conversationId: string,
    file: { name: string; type: string; size: number; content: string }
): Promise<{ id: string; name: string; type: string; size: number; storedAt: string }> {
    const fs = require('fs');
    ensureDocumentsDir();

    const docId = uuidv4();
    const docData = {
        id: docId,
        userId,
        conversationId,
        name: file.name,
        type: file.type,
        size: file.size,
        content: file.content, // Base64 encoded content
        storedAt: new Date().toISOString(),
    };

    const docPath = path.join(DOCUMENTS_DIR, `${docId}.json`);
    fs.writeFileSync(docPath, JSON.stringify(docData, null, 2));

    return {
        id: docId,
        name: file.name,
        type: file.type,
        size: file.size,
        storedAt: docData.storedAt,
    };
}

// Get document by ID
async function getDocument(docId: string): Promise<{ id: string; userId: string; conversationId: string; name: string; type: string; size: number; content: string; storedAt: string } | null> {
    const fs = require('fs');
    const docPath = path.join(DOCUMENTS_DIR, `${docId}.json`);

    if (!fs.existsSync(docPath)) {
        return null;
    }

    try {
        const data = fs.readFileSync(docPath, 'utf-8');
        return JSON.parse(data);
    } catch {
        return null;
    }
}

// Delete document
async function deleteDocument(docId: string): Promise<boolean> {
    const fs = require('fs');
    const docPath = path.join(DOCUMENTS_DIR, `${docId}.json`);

    if (fs.existsSync(docPath)) {
        fs.unlinkSync(docPath);
        return true;
    }
    return false;
}

// Delete all documents for a conversation
async function deleteConversationDocuments(conversationId: string): Promise<number> {
    const fs = require('fs');
    ensureDocumentsDir();

    const files = fs.readdirSync(DOCUMENTS_DIR);
    let deletedCount = 0;

    for (const file of files) {
        if (file.endsWith('.json')) {
            const filePath = path.join(DOCUMENTS_DIR, file);
            try {
                const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
                if (data.conversationId === conversationId) {
                    fs.unlinkSync(filePath);
                    deletedCount++;
                }
            } catch {
                // Skip invalid files
            }
        }
    }

    return deletedCount;
}

import path from "path";

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { searchParams } = new URL(request.url);
        const documentId = searchParams.get('id');

        if (documentId) {
            // Get specific document
            const document = await getDocument(documentId);
            if (!document) {
                return errorResponse('Document not found', 404);
            }
            return successResponse(document);
        }

        return errorResponse('Document ID required', 400);

    } catch (error) {
        console.error('Get document error:', error);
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
        const { conversationId, file } = body;

        if (!conversationId || !file) {
            return errorResponse('conversationId and file are required', 400);
        }

        // Verify conversation ownership
        const conversation = db.conversations.findById(conversationId);
        if (!conversation) {
            return errorResponse('Conversation not found', 404);
        }
        if (conversation.userId !== user.id) {
            return errorResponse('Access denied', 403);
        }

        // Validate file
        const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
        if (file.size > MAX_FILE_SIZE) {
            return errorResponse('File too large. Maximum size is 10MB', 400);
        }

        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
        const ext = file.name.split('.').pop()?.toLowerCase();
        const allowedExts = ['pdf', 'doc', 'docx', 'txt'];

        if (!allowedExts.includes(ext || '') && !allowedTypes.includes(file.type)) {
            return errorResponse('Invalid file type. Allowed: PDF, DOC, DOCX, TXT', 400);
        }

        const document = await storeDocument(user.id, conversationId, file);
        return successResponse(document, 'Document uploaded successfully');

    } catch (error) {
        console.error('Upload document error:', error);
        return errorResponse('Internal server error', 500);
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return errorResponse('Not authenticated', 401);
        }

        const { searchParams } = new URL(request.url);
        const documentId = searchParams.get('id');
        const conversationId = searchParams.get('conversationId');

        if (documentId) {
            // Delete specific document
            const document = await getDocument(documentId);
            if (!document) {
                return errorResponse('Document not found', 404);
            }
            if (document.userId !== user.id) {
                return errorResponse('Access denied', 403);
            }

            await deleteDocument(documentId);
            return successResponse(null, 'Document deleted successfully');
        }

        if (conversationId) {
            // Delete all documents for a conversation
            const conversation = db.conversations.findById(conversationId);
            if (!conversation) {
                return errorResponse('Conversation not found', 404);
            }
            if (conversation.userId !== user.id) {
                return errorResponse('Access denied', 403);
            }

            const deletedCount = await deleteConversationDocuments(conversationId);
            return successResponse({ deletedCount }, 'Documents deleted successfully');
        }

        return errorResponse('Document ID or conversation ID required', 400);

    } catch (error) {
        console.error('Delete document error:', error);
        return errorResponse('Internal server error', 500);
    }
}
