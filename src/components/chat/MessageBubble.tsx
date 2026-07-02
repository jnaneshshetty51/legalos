"use client";

import React, { useState } from "react";
import {
    Copy,
    Bookmark,
    Share2,
    Download,
    MoreHorizontal,
    ChevronDown,
    ChevronUp,
    CheckCircle,
    AlertTriangle,
    AlertCircle,
    Loader2,
    ExternalLink,
    FileText,
    Scale,
    Lightbulb,
    ArrowRight,
    MessageCircle,
    Wand2,
    RefreshCw,
    Globe,
    Languages,

    Link2,
    FileDown,
    File,
    Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { RichChatMessage, AIAction } from "@/lib/mock-data";

interface MessageBubbleProps {
    message: RichChatMessage;
    onCopy: () => void;
    onSave: () => void;
    onShare: () => void;
    onExport: (format: "pdf" | "docx" | "markdown") => void;
}

const RISK_ICONS = {
    low: <CheckCircle className="w-3.5 h-3.5 text-green-500" />,
    medium: <AlertTriangle className="w-3.5 h-3.5 text-yellow-500" />,
    high: <AlertCircle className="w-3.5 h-3.5 text-red-500" />,
};

const PRIORITY_COLORS = {
    high: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    low: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
};

const ACTION_ICONS: Record<string, React.ReactNode> = {
    summarize: <Sparkles className="w-3.5 h-3.5" />,
    review: <FileText className="w-3.5 h-3.5" />,
    rewrite: <RefreshCw className="w-3.5 h-3.5" />,
    export: <Download className="w-3.5 h-3.5" />,
    generate: <Wand2 className="w-3.5 h-3.5" />,
    compare: <Scale className="w-3.5 h-3.5" />,
    share: <Share2 className="w-3.5 h-3.5" />,
    translate: <Languages className="w-3.5 h-3.5" />,
    simplify: <FileText className="w-3.5 h-3.5" />,
    explain: <Lightbulb className="w-3.5 h-3.5" />,
};

export function MessageBubble({ message, onCopy, onSave, onShare, onExport }: MessageBubbleProps) {
    const [showAllSections, setShowAllSections] = useState(false);
    const [showActionsMenu, setShowActionsMenu] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(message.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        onCopy();
    };

    const isUser = message.role === "user";
    const isTool = message.role === "tool";
    const isAI = message.role === "ai";

    // Tool/Process message
    if (isTool) {
        return (
            <div className="flex items-center gap-3 my-4">
                <Avatar size="sm">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                        <Sparkles className="w-3 h-3" />
                    </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-muted border border-border">
                        <Loader2 className="w-3 h-3 animate-spin text-primary" />
                        <span className="text-xs font-medium text-foreground">{message.toolName}</span>
                        {message.toolArgs && (
                            <span className="text-xs text-muted-foreground">· {message.toolArgs}</span>
                        )}
                    </div>
                    {message.toolResult && (
                        <div className="mt-2 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span className="text-xs font-medium text-green-600 dark:text-green-400">
                                    {message.toolResult}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // User message
    if (isUser) {
        return (
            <div className="flex items-start gap-3 justify-end my-4">
                <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-4 py-2.5">
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
                <Avatar size="sm">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">JS</AvatarFallback>
                </Avatar>
            </div>
        );
    }

    // AI message with rich sections
    return (
        <div className="flex items-start gap-3 my-4">
            <Avatar size="sm">
                <AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-primary-foreground text-xs font-medium">
                    AI
                </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
                {/* Main Content */}
                <div className="rounded-2xl rounded-tl-sm bg-muted border border-border px-4 py-3">
                    <p className="text-sm whitespace-pre-wrap text-foreground leading-relaxed">
                        {message.content}
                    </p>
                </div>

                {/* Rich Sections */}
                {message.sections && (
                    <div className="mt-3 space-y-3">
                        {/* Summary */}
                        {message.sections.summary && (
                            <div className="p-3 rounded-xl bg-gradient-to-r from-primary/5 to-transparent border border-primary/10">
                                <div className="flex items-center gap-2 mb-1.5">
                                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                                    <span className="text-xs font-semibold text-primary">Summary</span>
                                </div>
                                <p className="text-sm text-foreground">{message.sections.summary}</p>
                            </div>
                        )}

                        {/* Explanation */}
                        {message.sections.explanation && (
                            <div className="p-3 rounded-xl bg-muted/50 border border-border">
                                <button
                                    onClick={() => setShowAllSections(!showAllSections)}
                                    className="w-full flex items-center justify-between text-left"
                                >
                                    <div className="flex items-center gap-2">
                                        <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                                        <span className="text-xs font-semibold text-foreground">Detailed Analysis</span>
                                    </div>
                                    {showAllSections ? (
                                        <ChevronUp className="w-4 h-4 text-muted-foreground" />
                                    ) : (
                                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                    )}
                                </button>
                                {showAllSections && (
                                    <div className="mt-3 text-sm text-foreground whitespace-pre-wrap">
                                        {message.sections.explanation}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Applicable Law */}
                        {message.sections.applicableLaw && message.sections.applicableLaw.length > 0 && (
                            <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                                <div className="flex items-center gap-2 mb-2">
                                    <Scale className="w-3.5 h-3.5 text-blue-500" />
                                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                        Applicable Law
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {message.sections.applicableLaw.map((law, index) => (
                                        <div key={index} className="flex items-start gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                                            <div>
                                                <p className="text-sm font-medium text-foreground">
                                                    {law.act} — Section {law.section}
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-0.5">{law.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Business Recommendation */}
                        {message.sections.businessRecommendation && (
                            <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                                <div className="flex items-center gap-2 mb-2">
                                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                                    <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                                        Recommendation
                                    </span>
                                </div>
                                <p className="text-sm text-foreground">{message.sections.businessRecommendation}</p>
                            </div>
                        )}

                        {/* Risks */}
                        {message.sections.risks && message.sections.risks.length > 0 && (
                            <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/10">
                                <div className="flex items-center gap-2 mb-2">
                                    <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                                    <span className="text-xs font-semibold text-red-600 dark:text-red-400">Risks</span>
                                </div>
                                <div className="space-y-2">
                                    {message.sections.risks.map((risk, index) => (
                                        <div key={index} className="flex items-start gap-2">
                                            {RISK_ICONS[risk.level]}
                                            <p className="text-sm text-foreground">{risk.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Next Steps */}
                        {message.sections.nextSteps && message.sections.nextSteps.length > 0 && (
                            <div className="p-3 rounded-xl bg-green-500/5 border border-green-500/10">
                                <div className="flex items-center gap-2 mb-2">
                                    <ArrowRight className="w-3.5 h-3.5 text-green-500" />
                                    <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                                        Next Steps
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {message.sections.nextSteps.map((step, index) => (
                                        <div key={index} className="flex items-start gap-2">
                                            <div className="w-4 h-4 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                                <span className="text-[10px] font-medium text-green-600 dark:text-green-400">
                                                    {index + 1}
                                                </span>
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm text-foreground">{step.action}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span
                                                        className={cn(
                                                            "text-[10px] px-1.5 py-0.5 rounded border",
                                                            PRIORITY_COLORS[step.priority]
                                                        )}
                                                    >
                                                        {step.priority}
                                                    </span>
                                                    {step.deadline && (
                                                        <span className="text-[10px] text-muted-foreground">
                                                            Due: {step.deadline}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Sources */}
                {message.sources && message.sources.length > 0 && (
                    <div className="mt-3 p-3 rounded-xl bg-muted/30 border border-border">
                        <div className="flex items-center gap-2 mb-2">
                            <Link2 className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-xs font-medium text-muted-foreground">Sources</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {message.sources.map((source, index) => (
                                <a
                                    key={index}
                                    href={source.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-background border border-border hover:border-primary/30 transition-colors text-xs"
                                >
                                    <ExternalLink className="w-3 h-3 text-muted-foreground" />
                                    <span className="text-foreground">{source.title}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/* Confidence */}
                {message.confidence && (
                    <div className="flex items-center gap-1.5 mt-2 px-1">
                        <CheckCircle className="w-3 h-3 text-green-500" />
                        <span className="text-xs text-muted-foreground">
                            {Math.round(message.confidence * 100)}% confidence
                        </span>
                    </div>
                )}

                {/* Message Actions */}
                <div className="flex items-center gap-1 mt-3">
                    {message.actions?.map((action, index) => (
                        <button
                            key={index}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 hover:bg-primary/20 text-primary text-xs font-medium transition-colors"
                        >
                            {ACTION_ICONS[action.type] || <Sparkles className="w-3.5 h-3.5" />}
                            {action.label}
                        </button>
                    ))}
                </div>

                {/* Action Buttons Row */}
                <div className="flex items-center gap-1 mt-2 pt-2 border-t border-border">
                    <button
                        onClick={handleCopy}
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        title="Copy"
                    >
                        {copied ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                            <Copy className="w-4 h-4" />
                        )}
                    </button>
                    <button
                        onClick={onSave}
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        title="Save to workspace"
                    >
                        <Bookmark className="w-4 h-4" />
                    </button>
                    <button
                        onClick={onShare}
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        title="Share"
                    >
                        <Share2 className="w-4 h-4" />
                    </button>
                    <div className="relative">
                        <button
                            onClick={() => setShowActionsMenu(!showActionsMenu)}
                            className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                            title="More actions"
                        >
                            <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {showActionsMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowActionsMenu(false)} />
                                <div className="absolute bottom-full left-0 mb-1 w-40 bg-card border border-border rounded-lg shadow-lg py-1 z-50">
                                    <button
                                        onClick={() => {
                                            onExport("pdf");
                                            setShowActionsMenu(false);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                                    >
                                        <FileDown className="w-4 h-4" />
                                        Export as PDF
                                    </button>
                                    <button
                                        onClick={() => {
                                            onExport("docx");
                                            setShowActionsMenu(false);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                                    >
                                        <File className="w-4 h-4" />
                                        Export as DOCX
                                    </button>
                                    <button
                                        onClick={() => {
                                            onExport("markdown");
                                            setShowActionsMenu(false);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                                    >
                                        <FileText className="w-4 h-4" />
                                        Export as Markdown
                                    </button>
                                    <hr className="my-1 border-border" />
                                    <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
                                        <MessageCircle className="w-4 h-4" />
                                        Ask Follow-up
                                    </button>
                                    <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
                                        <Languages className="w-4 h-4" />
                                        Translate
                                    </button>
                                    <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
                                        <FileText className="w-4 h-4" />
                                        Simplify
                                    </button>
                                    <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
                                        <Globe className="w-4 h-4" />
                                        Open Sources
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
