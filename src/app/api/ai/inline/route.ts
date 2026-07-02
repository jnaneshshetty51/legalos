import { NextRequest } from "next/server";
import { minimaxChat } from "@/lib/ai/minimax";

const SYSTEM_PROMPT =
    "You are a legal drafting assistant specializing in Indian contract law, embedded in the LegalOS contract editor. Do not use markdown formatting symbols like ** or #; respond in plain text. Unless told otherwise, return ONLY the requested text with no preamble or commentary.";

const ACTION_PROMPTS: Record<string, (text: string, extra?: string) => string> = {
    explain: (text) =>
        `Explain the following contract clause in plain English for a non-lawyer founder. Be concise (3-5 sentences).\n\nClause:\n"""${text}"""`,
    rewrite: (text) =>
        `Rewrite the following contract clause to be clearer and legally sound, preserving its intent. Return ONLY the rewritten clause text.\n\nClause:\n"""${text}"""`,
    shorten: (text) =>
        `Shorten the following contract clause while preserving its legal meaning. Return ONLY the shortened clause text.\n\nClause:\n"""${text}"""`,
    formal: (text) =>
        `Rewrite the following contract clause using more formal legal language typical of Indian commercial contracts. Return ONLY the rewritten clause text.\n\nClause:\n"""${text}"""`,
    simplify: (text) =>
        `Rewrite the following contract clause in simple, plain language a layperson can understand, while preserving its legal meaning. Return ONLY the rewritten text.\n\nClause:\n"""${text}"""`,
    translate: (text, lang) =>
        `Translate the following contract clause into ${lang || "Hindi"}. Return ONLY the translation.\n\nClause:\n"""${text}"""`,
    add_clause: (text, clauseName) =>
        `Draft a standard "${clauseName || "related"}" clause for an Indian commercial contract, consistent in tone with this existing clause:\n"""${text}"""\nReturn ONLY the new clause text.`,
};

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { action, selectedText, extra } = body as { action?: string; selectedText?: string; extra?: string };

        if (!action || !selectedText) {
            return Response.json({ success: false, error: "action and selectedText are required" }, { status: 400 });
        }

        const buildPrompt = ACTION_PROMPTS[action];
        if (!buildPrompt) {
            return Response.json({ success: false, error: `Unsupported action: ${action}` }, { status: 400 });
        }

        const result = await minimaxChat([
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: buildPrompt(selectedText, extra) },
        ]);

        return Response.json({ success: true, data: { result } });
    } catch (error) {
        console.error("Inline AI error:", error);
        return Response.json({ success: false, error: "Failed to generate AI response" }, { status: 500 });
    }
}
