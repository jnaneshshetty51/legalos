import { NextRequest } from "next/server";
import { minimaxChatStream, type ChatMessage } from "@/lib/ai/minimax";
import { AI_ACTION_MODE_HINTS, LEGALOS_SYSTEM_PROMPT } from "@/lib/ai/prompts";

// Document extraction prompt enhancement
const DOCUMENT_CONTEXT_PROMPT = `
When answering questions about uploaded documents, follow these guidelines:
- Reference specific sections, clauses, or paragraphs from the document
- Quote relevant text from the document to support your analysis
- If the document references specific laws (GST, TDS, Companies Act, etc.), mention the relevant section
- Use ₹ (INR) for any financial values mentioned
- Always indicate when your answer is based on the uploaded document content

For Indian legal compliance questions:
- Indian Contract Act 1872: Sections 1-75 cover contract formation and performance
- Companies Act 2013: Section 180 (powers), Section 188 (related party transactions)
- GST Act 2017: Input tax credit under Section 16-17, returns under Section 39
- Income Tax Act 1961: TDS provisions under Sections 194A, 194C, 194H, 194J
- Labour Codes: Industrial Relations Code 2020, Occupational Safety Code 2020

When analyzing uploaded contracts:
- Identify key parties and their obligations
- Flag any unusual or concerning terms
- Note compliance requirements
- Suggest improvements where needed
`;

// Simulated document text extraction (in production, use proper PDF/DOC parsing)
async function extractTextFromDocument(
    documentContent: string,
    documentName: string,
    documentType: string
): Promise<string> {
    // In production, this would use a proper document parsing library
    // For now, we simulate extracting text from base64 encoded documents

    try {
        // If document content is base64 encoded, decode it
        if (documentContent) {
            try {
                const decoded = Buffer.from(documentContent, 'base64').toString('utf-8');
                // Limit text to first 10000 chars to avoid token limits
                return decoded.slice(0, 10000);
            } catch {
                return documentContent;
            }
        }
        return "";
    } catch (error) {
        console.error("Error extracting document text:", error);
        return "";
    }
}

// Format document context for AI prompt
function formatDocumentContext(
    documents: Array<{
        id: string;
        name: string;
        type: string;
        content?: string;
    }>
): string {
    if (!documents || documents.length === 0) return "";

    let context = "\n\n--- UPLOADED DOCUMENTS ---\n";

    for (const doc of documents) {
        context += `\nDocument: ${doc.name} (${doc.type})\n`;
        if (doc.content) {
            // Truncate content to avoid token limits
            const truncatedContent = doc.content.length > 8000
                ? doc.content.slice(0, 8000) + "... [content truncated]"
                : doc.content;
            context += `Content:\n${truncatedContent}\n`;
            context += "---\n";
        }
    }

    context += "--- END OF DOCUMENTS ---\n\n";
    return context;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const messages: ChatMessage[] = Array.isArray(body.messages) ? body.messages : [];
        const actionMode: string = typeof body.actionMode === "string" ? body.actionMode : "ask";

        // Handle document attachments
        const documents: Array<{
            id: string;
            name: string;
            type: string;
            content?: string;
        }> = Array.isArray(body.documents) ? body.documents : [];

        if (messages.length === 0) {
            return Response.json({ success: false, error: "messages is required" }, { status: 400 });
        }

        const modeHint = AI_ACTION_MODE_HINTS[actionMode] ?? AI_ACTION_MODE_HINTS.ask;

        // Build system prompt with document context
        let systemPrompt = LEGALOS_SYSTEM_PROMPT;

        if (documents.length > 0) {
            systemPrompt += "\n\n" + DOCUMENT_CONTEXT_PROMPT;

            // Extract and format document text
            const extractedDocs = await Promise.all(
                documents.map(async (doc) => ({
                    ...doc,
                    content: await extractTextFromDocument(doc.content || "", doc.name, doc.type),
                }))
            );

            const documentContext = formatDocumentContext(extractedDocs);
            systemPrompt += documentContext;
        }

        const stream = await minimaxChatStream([
            { role: "system", content: systemPrompt },
            { role: "system", content: modeHint },
            ...messages,
        ]);

        return new Response(stream, {
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "no-cache",
            },
        });
    } catch (error) {
        console.error("AI chat error:", error);
        return Response.json({ success: false, error: "Failed to generate AI response" }, { status: 500 });
    }
}
