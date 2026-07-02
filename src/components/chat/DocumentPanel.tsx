"use client";

import React from "react";
import {
    FileText,
    X,
    Calendar,
    Users,
    Scale,
    AlertTriangle,
    CheckCircle,
    Info,
    ChevronDown,
    ChevronUp,
    Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DocumentAnalysis } from "@/lib/mock-data";

interface DocumentPanelProps {
    document: DocumentAnalysis | null;
    onClose: () => void;
}

const RISK_COLORS = {
    low: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    high: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
};

export function DocumentPanel({ document, onClose }: DocumentPanelProps) {
    const [expanded, setExpanded] = React.useState(true);

    if (!document) return null;

    return (
        <div className="w-80 border-l border-border bg-card flex flex-col h-full shrink-0">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">Document Analysis</span>
                </div>
                <button
                    onClick={onClose}
                    className="p-1 rounded-lg hover:bg-muted transition-colors"
                >
                    <X className="w-4 h-4 text-muted-foreground" />
                </button>
            </div>

            {/* Document Info */}
            <div className="p-4 border-b border-border">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{document.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            {document.type.toUpperCase()} · {document.size}
                            {document.pages && ` · ${document.pages} pages`}
                        </p>
                    </div>
                </div>
            </div>

            {/* Analysis Content */}
            <div className="flex-1 overflow-y-auto">
                {/* AI Summary */}
                {document.summary && (
                    <div className="p-4 border-b border-border">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="w-3.5 h-3.5 text-primary" />
                            <span className="text-xs font-semibold text-foreground">AI Summary</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{document.summary}</p>
                    </div>
                )}

                {/* Parties */}
                {document.extractedParties && document.extractedParties.length > 0 && (
                    <div className="p-4 border-b border-border">
                        <div className="flex items-center gap-2 mb-2">
                            <Users className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-xs font-semibold text-foreground">Detected Parties</span>
                        </div>
                        <div className="space-y-1.5">
                            {document.extractedParties.map((party, index) => (
                                <p key={index} className="text-sm text-muted-foreground">
                                    · {party}
                                </p>
                            ))}
                        </div>
                    </div>
                )}

                {/* Key Dates */}
                {document.keyDates && document.keyDates.length > 0 && (
                    <div className="p-4 border-b border-border">
                        <div className="flex items-center gap-2 mb-2">
                            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-xs font-semibold text-foreground">Key Dates</span>
                        </div>
                        <div className="space-y-1.5">
                            {document.keyDates.map((item, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <span className="text-xs text-muted-foreground">{item.label}</span>
                                    <span className="text-xs font-medium text-foreground">{item.date}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Detected Clauses */}
                {document.detectedClauses && document.detectedClauses.length > 0 && (
                    <div className="p-4 border-b border-border">
                        <div className="flex items-center gap-2 mb-2">
                            <Scale className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-xs font-semibold text-foreground">Detected Clauses</span>
                        </div>
                        <div className="space-y-2">
                            {document.detectedClauses.map((clause, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        "flex items-center justify-between p-2 rounded-lg border",
                                        RISK_COLORS[clause.riskLevel]
                                    )}
                                >
                                    <div className="flex items-center gap-2">
                                        {clause.riskLevel === "high" ? (
                                            <AlertTriangle className="w-3.5 h-3.5" />
                                        ) : clause.riskLevel === "medium" ? (
                                            <Info className="w-3.5 h-3.5" />
                                        ) : (
                                            <CheckCircle className="w-3.5 h-3.5" />
                                        )}
                                        <span className="text-xs font-medium">{clause.type}</span>
                                    </div>
                                    <span className="text-[10px] opacity-70">
                                        {Math.round(clause.confidence * 100)}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Referenced Laws */}
                {document.referencedLaws && document.referencedLaws.length > 0 && (
                    <div className="p-4 border-b border-border">
                        <div className="flex items-center gap-2 mb-2">
                            <Scale className="w-3.5 h-3.5 text-blue-500" />
                            <span className="text-xs font-semibold text-foreground">Referenced Laws</span>
                        </div>
                        <div className="space-y-1.5">
                            {document.referencedLaws.map((law, index) => (
                                <p key={index} className="text-xs text-muted-foreground">
                                    · {law}
                                </p>
                            ))}
                        </div>
                    </div>
                )}

                {/* AI Suggestions */}
                {document.aiSuggestions && document.aiSuggestions.length > 0 && (
                    <div className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            <span className="text-xs font-semibold text-foreground">AI Suggestions</span>
                        </div>
                        <div className="space-y-2">
                            {document.aiSuggestions.map((suggestion, index) => (
                                <div key={index} className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                                    <p className="text-xs text-muted-foreground">{suggestion}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-border">
                <div className="flex gap-2">
                    <button className="flex-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors">
                        Generate Report
                    </button>
                    <button className="flex-1 px-3 py-2 rounded-lg bg-muted text-foreground text-xs font-medium hover:bg-muted/80 transition-colors">
                        Export
                    </button>
                </div>
            </div>
        </div>
    );
}
