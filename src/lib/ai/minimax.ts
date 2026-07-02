// Server-only client for the MiniMax OpenAI-compatible chat completions API.
// https://platform.minimax.io/docs/api-reference/text-openai-api

const MINIMAX_BASE_URL = process.env.MINIMAX_BASE_URL || "https://api.minimax.io/v1";
const MINIMAX_MODEL = process.env.MINIMAX_MODEL || "MiniMax-M3";

export interface ChatMessage {
    role: "system" | "user" | "assistant";
    content: string;
}

interface MinimaxChatOptions {
    temperature?: number;
}

function getApiKey(): string {
    const key = process.env.MINIMAX_API_KEY;
    if (!key) {
        throw new Error("MINIMAX_API_KEY is not set. Add it to legalos/.env.local");
    }
    return key;
}

async function requestCompletion(messages: ChatMessage[], options: MinimaxChatOptions, stream: boolean) {
    const response = await fetch(`${MINIMAX_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getApiKey()}`,
        },
        body: JSON.stringify({
            model: MINIMAX_MODEL,
            messages,
            temperature: options.temperature ?? 0.7,
            stream,
            // MiniMax-M3 is a reasoning model; we only want the final answer, not
            // <think>...</think> traces mixed into the content our UI renders.
            thinking: { type: "disabled" },
        }),
    });

    if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`MiniMax API error (${response.status}): ${text}`);
    }

    return response;
}

// Non-streaming completion — returns the full response text.
export async function minimaxChat(messages: ChatMessage[], options: MinimaxChatOptions = {}): Promise<string> {
    const response = await requestCompletion(messages, options, false);
    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? "";
}

// Streaming completion — returns a plain-text token stream decoded from MiniMax's SSE format.
export async function minimaxChatStream(
    messages: ChatMessage[],
    options: MinimaxChatOptions = {}
): Promise<ReadableStream<Uint8Array>> {
    const response = await requestCompletion(messages, options, true);
    if (!response.body) {
        throw new Error("MiniMax API returned no response body for streaming request");
    }

    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    let buffer = "";

    return response.body.pipeThrough(
        new TransformStream<Uint8Array, Uint8Array>({
            transform(chunk, controller) {
                buffer += decoder.decode(chunk, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";

                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed.startsWith("data:")) continue;
                    const payload = trimmed.slice(5).trim();
                    if (!payload || payload === "[DONE]") continue;

                    try {
                        const json = JSON.parse(payload);
                        const delta: string = json.choices?.[0]?.delta?.content ?? "";
                        if (delta) controller.enqueue(encoder.encode(delta));
                    } catch {
                        // Ignore malformed/partial SSE chunks
                    }
                }
            },
        })
    );
}
