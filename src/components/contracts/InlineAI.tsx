"use client";

import React, { useState, useRef, useEffect } from "react";
import {
    Sparkles, RefreshCw, Minimize2, Maximize2, Languages, Plus, Minus,
    HelpCircle, Check, Loader2, ArrowRight, BookOpen, Scale, FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type AIAction = "explain" | "rewrite" | "shorten" | "formal" | "simplify" | "translate" | "add_clause" | "remove";

interface InlineAIProps {
    selectedText: string;
    position: { x: number; y: number };
    onAction: (action: AIAction, result: string) => void;
    onClose: () => void;
}

const AI_ACTIONS: { action: AIAction; label: string; icon: React.ReactNode; description: string }[] = [
    { action: "explain", label: "Explain", icon: <HelpCircle className="h-4 w-4" />, description: "Get plain English explanation" },
    { action: "rewrite", label: "Rewrite", icon: <RefreshCw className="h-4 w-4" />, description: "Get an improved version" },
    { action: "shorten", label: "Shorten", icon: <Minimize2 className="h-4 w-4" />, description: "Make it more concise" },
    { action: "formal", label: "More Formal", icon: <Scale className="h-4 w-4" />, description: "Use formal legal language" },
    { action: "simplify", label: "Simplify", icon: <Maximize2 className="h-4 w-4" />, description: "Use simple plain language" },
    { action: "translate", label: "Translate", icon: <Languages className="h-4 w-4" />, description: "Translate to another language" },
    { action: "add_clause", label: "Add Clause", icon: <Plus className="h-4 w-4" />, description: "Add a related clause" },
    { action: "remove", label: "Remove", icon: <Minus className="h-4 w-4" />, description: "Remove this section" },
];

const TRANSLATION_LANGUAGES = [
    { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
    { code: "mr", name: "Marathi", nativeName: "मराठी" },
    { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
    { code: "te", name: "Telugu", nativeName: "తెలుగు" },
    { code: "bn", name: "Bengali", nativeName: "বাংলা" },
    { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
    { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
    { code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
    { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
];

export function InlineAI({ selectedText, position, onAction, onClose }: InlineAIProps) {
    const popupRef = useRef<HTMLDivElement>(null);
    const [activeAction, setActiveAction] = useState<AIAction | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [showTranslateOptions, setShowTranslateOptions] = useState(false);
    const [showClauseOptions, setShowClauseOptions] = useState(false);
    const [hoveredAction, setHoveredAction] = useState<string | null>(null);

    // Clause suggestions based on common contract sections
    const CLAUSE_SUGGESTIONS = [
        { name: "Confidentiality", description: "Protect sensitive information" },
        { name: "Non-Compete", description: "Prevent competition during and after term" },
        { name: "Indemnification", description: "Compensation for losses or damages" },
        { name: "Force Majeure", description: "Handle extraordinary events" },
        { name: "Dispute Resolution", description: "Resolve disagreements" },
        { name: "Termination", description: "End the agreement" },
        { name: "Limitation of Liability", description: "Cap potential damages" },
        { name: "Intellectual Property", description: "Protect IP rights" },
    ];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    const callInlineAI = async (action: AIAction, extra?: string): Promise<string> => {
        const response = await fetch("/api/ai/inline", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action, selectedText, extra }),
        });
        const body = await response.json();
        if (!response.ok || !body.success) {
            throw new Error(body.error || `AI request failed with status ${response.status}`);
        }
        return body.data.result as string;
    };

    const processAction = async (action: AIAction, extra?: string) => {
        setActiveAction(action);
        setIsProcessing(true);
        setResult(null);

        if (action === "remove") {
            setResult("");
            setIsProcessing(false);
            return;
        }

        try {
            const processedResult = await callInlineAI(action, extra);
            setResult(processedResult);
        } catch (error) {
            console.error("Inline AI error:", error);
            setResult("Sorry, I couldn't reach the AI service. Please check the MINIMAX_API_KEY configuration and try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleApply = () => {
        if (result !== null) {
            onAction(activeAction!, result);
        }
    };

    const handleClauseSelect = (clauseName: string) => {
        setShowClauseOptions(false);
        processAction("add_clause", clauseName);
    };

    const popupStyle = {
        position: "fixed" as const,
        left: `${Math.min(position.x, window.innerWidth - 400)}px`,
        top: `${position.y - 10}px`,
        transform: "translateY(-100%)",
    };

    return (
        <div
            ref={popupRef}
            className="inline-ai-popup z-50 bg-background border rounded-lg shadow-lg p-2 w-auto"
            style={popupStyle}
        >
            {/* Main Action Buttons */}
            {!activeAction && !showTranslateOptions && !showClauseOptions && (
                <div className="flex flex-wrap gap-1 max-w-lg">
                    {AI_ACTIONS.map(({ action, label, icon }) => (
                        <button
                            key={action}
                            onClick={() => {
                                if (action === "translate") {
                                    setShowTranslateOptions(true);
                                } else if (action === "add_clause") {
                                    setShowClauseOptions(true);
                                } else {
                                    processAction(action);
                                }
                            }}
                            onMouseEnter={() => setHoveredAction(action)}
                            onMouseLeave={() => setHoveredAction(null)}
                            className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted hover:bg-primary hover:text-primary-foreground transition-colors text-sm"
                        >
                            {icon}
                            <span>{label}</span>
                        </button>
                    ))}
                </div>
            )}

            {/* Translation Options */}
            {showTranslateOptions && (
                <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-2">
                        <Languages className="h-4 w-4" />
                        <span className="text-sm font-medium">Select Language</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 max-h-48 overflow-y-auto">
                        {TRANSLATION_LANGUAGES.map((lang) => (
                            <button
                                key={lang.code}
                                onClick={() => {
                                    setShowTranslateOptions(false);
                                    processAction("translate", lang.name);
                                }}
                                className="flex flex-col items-start px-2 py-1.5 rounded hover:bg-muted text-left text-sm"
                            >
                                <span className="font-medium">{lang.name}</span>
                                <span className="text-xs text-muted-foreground">{lang.nativeName}</span>
                            </button>
                        ))}
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowTranslateOptions(false)}
                        className="w-full"
                    >
                        Cancel
                    </Button>
                </div>
            )}

            {/* Clause Options */}
            {showClauseOptions && (
                <div className="space-y-2 w-72">
                    <div className="flex items-center gap-2 mb-2">
                        <Plus className="h-4 w-4" />
                        <span className="text-sm font-medium">Add Related Clause</span>
                    </div>
                    <div className="space-y-1 max-h-64 overflow-y-auto">
                        {CLAUSE_SUGGESTIONS.map((clause) => (
                            <button
                                key={clause.name}
                                onClick={() => handleClauseSelect(clause.name)}
                                className="flex flex-col items-start w-full px-2 py-2 rounded hover:bg-muted text-left"
                            >
                                <span className="font-medium text-sm">{clause.name}</span>
                                <span className="text-xs text-muted-foreground">{clause.description}</span>
                            </button>
                        ))}
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowClauseOptions(false)}
                        className="w-full"
                    >
                        Cancel
                    </Button>
                </div>
            )}

            {/* Processing State */}
            {isProcessing && (
                <div className="flex items-center gap-2 px-4 py-3">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">AI is processing...</span>
                    <Sparkles className="h-4 w-4 animate-pulse" />
                </div>
            )}

            {/* Result */}
            {result !== null && !isProcessing && (
                <div className="space-y-3 w-96">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Sparkles className="h-3 w-3" />
                        <span>AI Result</span>
                    </div>
                    <div className="p-3 bg-muted rounded-md max-h-64 overflow-y-auto">
                        <p className="text-sm whitespace-pre-wrap">{result}</p>
                    </div>
                    <div className="flex gap-2 justify-end">
                        <Button variant="outline" size="sm" onClick={() => setActiveAction(null)}>
                            Try Another
                        </Button>
                        <Button size="sm" onClick={handleApply}>
                            Apply <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
