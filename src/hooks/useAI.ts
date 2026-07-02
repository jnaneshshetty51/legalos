"use client";

import { useState, useCallback, useRef } from "react";

export type AIActionMode =
    | "ask"
    | "research"
    | "review"
    | "draft"
    | "summarize"
    | "rewrite"
    | "compare"
    | "explain"
    | "generate"
    | "analyze"
    | "negotiate"
    | "checklist";

export interface ChatMessage {
    role: "user" | "assistant";
    content: string;
}

export interface UseAIChatOptions {
    actionMode?: AIActionMode;
    onToken?: (token: string) => void;
}

export interface UseAIChatReturn {
    messages: ChatMessage[];
    isStreaming: boolean;
    error: string | null;
    sendMessage: (content: string) => Promise<void>;
    reset: () => void;
    abortStream: () => void;
}

// Hook for streaming chat with LegalOS AI
export function useAIChat(options: UseAIChatOptions = {}): UseAIChatReturn {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    const sendMessage = useCallback(
        async (content: string) => {
            setError(null);
            const userMessage: ChatMessage = { role: "user", content };
            const nextMessages: ChatMessage[] = [...messages, userMessage];
            setMessages(nextMessages);

            setIsStreaming(true);
            const controller = new AbortController();
            abortRef.current = controller;

            let assistantText = "";
            setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

            try {
                const response = await fetch("/api/ai/chat", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ messages: nextMessages, actionMode: options.actionMode ?? "ask" }),
                    signal: controller.signal,
                });

                if (!response.ok || !response.body) {
                    throw new Error(`AI request failed: ${response.status}`);
                }

                const reader = response.body.getReader();
                const decoder = new TextDecoder();

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    const token = decoder.decode(value, { stream: true });
                    assistantText += token;
                    options.onToken?.(token);
                    setMessages((prev) => {
                        const updated = [...prev];
                        updated[updated.length - 1] = { role: "assistant", content: assistantText };
                        return updated;
                    });
                }
            } catch (err) {
                if ((err as Error).name === "AbortError") return;
                const message = err instanceof Error ? err.message : "Unknown error";
                setError(message);
                setMessages((prev) => prev.slice(0, -1));
            } finally {
                setIsStreaming(false);
                abortRef.current = null;
            }
        },
        [messages, options]
    );

    const reset = useCallback(() => {
        setMessages([]);
        setError(null);
    }, []);

    const abortStream = useCallback(() => {
        abortRef.current?.abort();
    }, []);

    return { messages, isStreaming, error, sendMessage, reset, abortStream };
}

// --------------------------------------------------------------------------
// Clause actions (rewrite / explain / variables)
// --------------------------------------------------------------------------

export interface ClauseInput {
    title: string;
    content: string;
    riskLevel?: string;
    summary?: string;
}

export interface UseClauseAIReturn {
    result: string | null;
    isLoading: boolean;
    error: string | null;
    rewrite: (clause: ClauseInput, style: string) => Promise<string | null>;
    explain: (clause: ClauseInput) => Promise<string | null>;
    getVariables: (clause: ClauseInput) => Promise<VariableSuggestion[] | null>;
}

export interface VariableSuggestion {
    name: string;
    label: string;
    type: "select" | "text" | "number" | "date";
    description: string;
}

export function useClauseAI(): UseClauseAIReturn {
    const [result, setResult] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const call = useCallback(
        async (mode: string, clause: ClauseInput, extra?: Record<string, unknown>) => {
            setIsLoading(true);
            setError(null);
            try {
                const response = await fetch("/api/ai/clause", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ mode, clause, ...extra }),
                });
                const json = await response.json();
                if (!json.success) throw new Error(json.error);
                return json.data;
            } catch (err) {
                const message = err instanceof Error ? err.message : "Unknown error";
                setError(message);
                return null;
            } finally {
                setIsLoading(false);
            }
        },
        []
    );

    const rewrite = useCallback(
        async (clause: ClauseInput, style: string) => {
            const data = await call("rewrite", clause, { style });
            const text = data?.result ?? null;
            setResult(text);
            return text;
        },
        [call]
    );

    const explain = useCallback(
        async (clause: ClauseInput) => {
            const data = await call("explain", clause);
            const text = data?.result ?? null;
            setResult(text);
            return text;
        },
        [call]
    );

    const getVariables = useCallback(
        async (clause: ClauseInput): Promise<VariableSuggestion[] | null> => {
            const data = await call("variables", clause);
            return data?.suggestions ?? null;
        },
        [call]
    );

    return { result, isLoading, error, rewrite, explain, getVariables };
}

// --------------------------------------------------------------------------
// Inline editor actions (explain / rewrite / shorten / formal / simplify / translate / add_clause)
// --------------------------------------------------------------------------

export type InlineAction = "explain" | "rewrite" | "shorten" | "formal" | "simplify" | "translate" | "add_clause";

export interface UseInlineAIReturn {
    result: string | null;
    isLoading: boolean;
    error: string | null;
    run: (action: InlineAction, selectedText: string, extra?: string) => Promise<string | null>;
}

export function useInlineAI(): UseInlineAIReturn {
    const [result, setResult] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const run = useCallback(async (action: InlineAction, selectedText: string, extra?: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch("/api/ai/inline", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action, selectedText, extra }),
            });
            const json = await response.json();
            if (!json.success) throw new Error(json.error);
            const text: string = json.data?.result ?? null;
            setResult(text);
            return text;
        } catch (err) {
            const message = err instanceof Error ? err.message : "Unknown error";
            setError(message);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { result, isLoading, error, run };
}
