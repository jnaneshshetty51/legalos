"use client";

import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp, AlertTriangle, Info, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { CLAUSE_LIBRARY, getClauseById, type Clause } from "@/lib/clause-library";
import type { RiskLevel } from "@/lib/types";

interface ClauseSelectorProps {
    selectedClauses: string[];
    onClausesChange: (clauses: string[]) => void;
    requiredClauses: string[];
    contractType?: string;
    className?: string;
}

export function ClauseSelector({
    selectedClauses,
    onClausesChange,
    requiredClauses,
    contractType,
    className,
}: ClauseSelectorProps) {
    const [expandedClause, setExpandedClause] = useState<string | null>(null);
    const [filterRisk, setFilterRisk] = useState<RiskLevel | "all">("all");
    const [filterCategory, setFilterCategory] = useState<string>("all");

    // Get available clauses (excluding already selected required ones for display)
    const availableClauses = CLAUSE_LIBRARY.filter((clause) => {
        if (requiredClauses.includes(clause.id)) return false;
        if (filterRisk !== "all" && clause.riskLevel !== filterRisk) return false;
        if (filterCategory !== "all" && clause.category !== filterCategory) return false;
        return true;
    });

    // Get categories
    const categories = Array.from(new Set(CLAUSE_LIBRARY.map((c) => c.category)));

    const toggleClause = (clauseId: string) => {
        if (requiredClauses.includes(clauseId)) return;
        if (selectedClauses.includes(clauseId)) {
            onClausesChange(selectedClauses.filter((id) => id !== clauseId));
        } else {
            onClausesChange([...selectedClauses, clauseId]);
        }
    };

    const riskColor = (risk: RiskLevel) => {
        switch (risk) {
            case "high":
                return "bg-red-500/10 text-red-600 border-red-500/20";
            case "medium":
                return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
            default:
                return "bg-green-500/10 text-green-600 border-green-500/20";
        }
    };

    const riskDotColor = (risk: RiskLevel) => {
        switch (risk) {
            case "high":
                return "bg-red-500";
            case "medium":
                return "bg-yellow-500";
            default:
                return "bg-green-500";
        }
    };

    return (
        <div className={cn("flex flex-col h-full", className)}>
            {/* Header */}
            <div className="border-b border-border p-4 space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">Optional Clauses</h3>
                    <Badge variant="secondary" className="text-xs">
                        {selectedClauses.length} selected
                    </Badge>
                </div>

                <p className="text-xs text-muted-foreground">
                    Customize your contract by adding additional clauses. Required clauses are automatically included.
                </p>

                {/* Filters */}
                <div className="flex gap-2">
                    <select
                        className="flex-1 h-8 px-2 text-xs border border-border rounded-md bg-background"
                        value={filterRisk}
                        onChange={(e) => setFilterRisk(e.target.value as RiskLevel | "all")}
                    >
                        <option value="all">All Risks</option>
                        <option value="low">Low Risk</option>
                        <option value="medium">Medium Risk</option>
                        <option value="high">High Risk</option>
                    </select>
                    <select
                        className="flex-1 h-8 px-2 text-xs border border-border rounded-md bg-background"
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                    >
                        <option value="all">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Clause List */}
            <ScrollArea className="flex-1">
                <div className="p-4 space-y-2">
                    {availableClauses.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-sm text-muted-foreground">No clauses match your filters</p>
                        </div>
                    ) : (
                        availableClauses.map((clause) => (
                            <ClauseCard
                                key={clause.id}
                                clause={clause}
                                isSelected={selectedClauses.includes(clause.id)}
                                isExpanded={expandedClause === clause.id}
                                onToggle={() => toggleClause(clause.id)}
                                onExpand={() =>
                                    setExpandedClause(expandedClause === clause.id ? null : clause.id)
                                }
                                riskColor={riskColor}
                                riskDotColor={riskDotColor}
                            />
                        ))
                    )}
                </div>
            </ScrollArea>

            {/* AI Recommendation */}
            <div className="border-t border-border p-4 bg-muted/30">
                <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <Sparkles className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground">AI Recommendation</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Based on your contract type, we recommend adding:{" "}
                            <span className="font-medium text-foreground">
                                {getRecommendedClauses(contractType).join(", ") || "Non-Compete, Non-Solicitation"}
                            </span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

interface ClauseCardProps {
    clause: Clause;
    isSelected: boolean;
    isExpanded: boolean;
    onToggle: () => void;
    onExpand: () => void;
    riskColor: (risk: RiskLevel) => string;
    riskDotColor: (risk: RiskLevel) => string;
}

function ClauseCard({
    clause,
    isSelected,
    isExpanded,
    onToggle,
    onExpand,
    riskColor,
    riskDotColor,
}: ClauseCardProps) {
    return (
        <div
            className={cn(
                "border rounded-lg transition-colors",
                isSelected
                    ? "border-primary/30 bg-primary/5"
                    : "border-border hover:border-border/70"
            )}
        >
            {/* Header */}
            <div className="flex items-center gap-3 p-3">
                <button
                    onClick={onToggle}
                    className={cn(
                        "w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors",
                        isSelected
                            ? "bg-primary border-primary text-primary-foreground"
                            : "border-border hover:border-primary/50"
                    )}
                >
                    {isSelected && <Check className="w-3 h-3" />}
                </button>

                <button
                    onClick={onExpand}
                    className="flex-1 text-left flex items-center gap-2"
                >
                    <span className={cn("w-2 h-2 rounded-full shrink-0", riskDotColor(clause.riskLevel))} />
                    <span className="text-sm font-medium text-foreground">{clause.name}</span>
                </button>

                <Badge variant="outline" className={cn("text-xs shrink-0", riskColor(clause.riskLevel))}>
                    {clause.riskLevel}
                </Badge>

                <button
                    onClick={onExpand}
                    className="p-1 hover:bg-muted rounded transition-colors"
                >
                    {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-muted-foreground" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    )}
                </button>
            </div>

            {/* Description (always visible) */}
            <p className="px-3 pb-3 text-xs text-muted-foreground pl-11">
                {clause.description}
            </p>

            {/* Expanded Content */}
            {isExpanded && (
                <div className="px-3 pb-3 pl-11 space-y-3">
                    <div className="border-t border-border pt-3">
                        <div className="flex items-center gap-2 mb-2">
                            <Info className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-xs font-medium text-foreground">Standard Text</span>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono whitespace-pre-wrap leading-relaxed bg-muted/50 p-2 rounded">
                            {clause.standardText.substring(0, 300)}
                            {clause.standardText.length > 300 && "..."}
                        </p>
                    </div>

                    {/* Risk Warning */}
                    {clause.riskLevel === "high" && (
                        <div className="flex items-start gap-2 p-2 rounded bg-red-500/5 border border-red-500/10">
                            <AlertTriangle className="w-3.5 h-3.5 text-red-500 mt-0.5 shrink-0" />
                            <p className="text-xs text-red-600">
                                This clause carries high risk. Review carefully and consider consulting legal counsel.
                            </p>
                        </div>
                    )}

                    {/* Alternatives */}
                    {clause.alternatives && clause.alternatives.length > 0 && (
                        <div>
                            <span className="text-xs font-medium text-foreground mb-1 block">
                                Available Alternatives
                            </span>
                            <div className="space-y-1">
                                {clause.alternatives.map((alt, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-start gap-2 p-2 rounded bg-muted/30 text-xs"
                                    >
                                        <span className={cn(
                                            "w-1.5 h-1.5 rounded-full mt-1 shrink-0",
                                            alt.riskLevel === "high"
                                                ? "bg-red-500"
                                                : alt.riskLevel === "medium"
                                                    ? "bg-yellow-500"
                                                    : "bg-green-500"
                                        )} />
                                        <div>
                                            <span className="font-medium text-foreground">{alt.name}</span>
                                            {alt.recommendation && (
                                                <p className="text-muted-foreground mt-0.5">{alt.recommendation}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// Get AI-recommended clauses based on contract type
function getRecommendedClauses(contractType?: string): string[] {
    const recommendations: Record<string, string[]> = {
        nda_mutual: ["Non-Solicitation", "Return of Information"],
        nda_one_way: ["Return of Information"],
        employment: ["Non-Compete", "Non-Solicitation", "Leave Policy"],
        freelancer: ["Non-Solicitation", "Independent Contractor"],
        vendor: ["Quality Standards", "Delivery"],
        service: ["SLA", "Data Protection"],
        saas: ["Data Protection", "SLA"],
        partnership: ["Partnership Governance"],
        shareholder: ["Anti-Dilution", "Liquidation Preference", "Drag-Along", "Tag-Along"],
        consulting: ["Scope of Work", "Non-Solicitation"],
        custom: [],
    };
    return recommendations[contractType || "custom"] || [];
}
