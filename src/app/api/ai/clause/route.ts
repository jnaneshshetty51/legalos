import { NextRequest } from "next/server";
import { minimaxChat } from "@/lib/ai/minimax";

const SYSTEM_PROMPT =
    "You are a legal drafting assistant specializing in Indian contract law and the LegalOS clause library. Do not use markdown formatting symbols like ** or #; respond in plain text with '-' for bullet points.";

const JSON_SYSTEM_PROMPT =
    "You are a legal drafting assistant. You respond with strictly valid JSON only — no markdown code fences, no commentary.";

interface ClauseInput {
    title: string;
    summary?: string;
    content: string;
    riskLevel?: string;
}

function stripCodeFence(raw: string): string {
    return raw.trim().replace(/^```(json)?\s*/i, "").replace(/```\s*$/i, "");
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { mode, clause, style } = body as { mode?: string; clause?: ClauseInput; style?: string };

        if (!mode || !clause?.content) {
            return Response.json({ success: false, error: "mode and clause.content are required" }, { status: 400 });
        }

        if (mode === "rewrite") {
            const prompt = `Rewrite the following contract clause titled "${clause.title}" in a "${style}" style, keeping it legally valid under Indian law while adjusting tone and protection level to match the requested style. Return ONLY the rewritten clause text, no preamble.\n\nOriginal clause:\n"""${clause.content}"""`;
            const result = await minimaxChat([
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: prompt },
            ]);
            return Response.json({ success: true, data: { result } });
        }

        if (mode === "explain") {
            const prompt = `Explain the contract clause titled "${clause.title}" (risk level: ${clause.riskLevel ?? "unknown"}) for a founder without legal training. Cover: what it does, key components, risk assessment, relevant Indian law, and recommendations. Use clear section headers in plain text and "-" for bullets.\n\nClause:\n"""${clause.content}"""`;
            const result = await minimaxChat([
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: prompt },
            ]);
            return Response.json({ success: true, data: { result } });
        }

        if (mode === "variables") {
            const prompt = `Analyze the contract clause titled "${clause.title}" and suggest 3-6 customizable variables (e.g. durations, jurisdictions, monetary caps) that should be templated when this clause is reused across contracts.\n\nClause:\n"""${clause.content}"""\n\nRespond with ONLY a JSON array, no other text, matching this exact shape: [{"name": "snake_case_id", "label": "Human Label", "type": "select" | "text" | "number" | "date", "description": "short description"}]`;
            const raw = await minimaxChat(
                [
                    { role: "system", content: JSON_SYSTEM_PROMPT },
                    { role: "user", content: prompt },
                ],
                { temperature: 0.3 }
            );

            try {
                const suggestions = JSON.parse(stripCodeFence(raw));
                return Response.json({ success: true, data: { suggestions } });
            } catch {
                console.error("Failed to parse AI variable suggestions:", raw);
                return Response.json({ success: false, error: "Failed to parse AI variable suggestions" }, { status: 502 });
            }
        }

        return Response.json({ success: false, error: `Unsupported mode: ${mode}` }, { status: 400 });
    } catch (error) {
        console.error("Clause AI error:", error);
        return Response.json({ success: false, error: "Failed to generate AI response" }, { status: 500 });
    }
}
