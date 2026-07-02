"use client";

import React, { useState } from "react";
import {
    FileText, Download, Share2, Edit, CheckCircle2, Send,
    Sparkles, AlertTriangle, ChevronRight, ChevronDown, Copy, Check,
    ExternalLink, Printer, MoreHorizontal, Clock, User, Building2,
    MapPin, Calendar, Hash, Eye, GitBranch
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { GeneratedContract } from "@/lib/contract-generator";
import type { RiskLevel } from "@/lib/types";

interface ContractPreviewProps {
    contract: GeneratedContract;
    onEdit?: () => void;
    onSendForReview?: () => void;
    onSendForSignature?: () => void;
    onApprove?: () => void;
    onDownload?: (format: "pdf" | "docx" | "txt") => void;
    onDuplicate?: () => void;
    onSaveAsTemplate?: () => void;
    className?: string;
}

export function ContractPreview({
    contract,
    onEdit,
    onSendForReview,
    onSendForSignature,
    onApprove,
    onDownload,
    onDuplicate,
    onSaveAsTemplate,
    className,
}: ContractPreviewProps) {
    const [activeTab, setActiveTab] = useState<"preview" | "clauses" | "ai">("preview");
    const [expandedClause, setExpandedClause] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const riskColor = (risk: RiskLevel) => {
        switch (risk) {
            case "high":
                return "text-red-500 bg-red-500/10";
            case "medium":
                return "text-yellow-500 bg-yellow-500/10";
            default:
                return "text-green-500 bg-green-500/10";
        }
    };

    const riskBadgeColor = (risk: RiskLevel) => {
        switch (risk) {
            case "high":
                return "bg-red-500/10 text-red-600 border-red-500/20";
            case "medium":
                return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
            default:
                return "bg-green-500/10 text-green-600 border-green-500/20";
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(contract.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const highRiskClauses = contract.clauses.filter((c) => c.riskLevel === "high");
    const mediumRiskClauses = contract.clauses.filter((c) => c.riskLevel === "medium");

    return (
        <div className={cn("flex flex-col h-full bg-background", className)}>
            {/* Summary Header */}
            <div className="border-b border-border p-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <h2 className="text-lg font-semibold text-foreground truncate">
                                {contract.name}
                            </h2>
                            <Badge variant="outline" className="text-xs shrink-0">
                                {contract.metadata.templateName}
                            </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {contract.summary.parties.join(" & ")}
                            </span>
                            <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {contract.summary.jurisdiction}
                            </span>
                            <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {contract.summary.effectiveDate}
                            </span>
                            {contract.summary.value && (
                                <span className="flex items-center gap-1 font-medium text-foreground">
                                    {contract.summary.value}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Risk Score */}
                    <div className="flex items-center gap-3">
                        <div className={cn("px-3 py-1.5 rounded-lg border text-center", riskBadgeColor(contract.riskLevel))}>
                            <div className="text-xs font-medium">Risk Score</div>
                            <div className="text-lg font-bold">{contract.riskScore}</div>
                        </div>
                    </div>
                </div>

                {/* Key Points */}
                <div className="flex flex-wrap gap-2 mt-3">
                    {contract.summary.keyPoints.slice(0, 4).map((point, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                            {point}
                        </Badge>
                    ))}
                </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="flex-1 flex flex-col">
                <div className="border-b border-border px-4">
                    <TabsList className="h-auto bg-transparent -mb-px">
                        <TabsTrigger
                            value="preview"
                            className="data-[state=active]:bg-transparent data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none border-b-2 border-transparent -mb-px pb-3"
                        >
                            <FileText className="w-4 h-4 mr-1.5" />
                            Preview
                        </TabsTrigger>
                        <TabsTrigger
                            value="clauses"
                            className="data-[state=active]:bg-transparent data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none border-b-2 border-transparent -mb-px pb-3"
                        >
                            <GitBranch className="w-4 h-4 mr-1.5" />
                            Clauses ({contract.clauses.length})
                            {highRiskClauses.length > 0 && (
                                <span className="ml-1 w-5 h-5 rounded-full bg-red-500/10 text-red-500 text-xs flex items-center justify-center">
                                    {highRiskClauses.length}
                                </span>
                            )}
                        </TabsTrigger>
                        <TabsTrigger
                            value="ai"
                            className="data-[state=active]:bg-transparent data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none border-b-2 border-transparent -mb-px pb-3"
                        >
                            <Sparkles className="w-4 h-4 mr-1.5" />
                            AI Review
                        </TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="preview" className="flex-1 m-0">
                    <ScrollArea className="h-full">
                        <div className="p-6">
                            {/* Action Buttons */}
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" onClick={handleCopy}>
                                        {copied ? <Check className="w-4 h-4 mr-1.5 text-green-500" /> : <Copy className="w-4 h-4 mr-1.5" />}
                                        {copied ? "Copied!" : "Copy Text"}
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => window.print()}>
                                        <Printer className="w-4 h-4 mr-1.5" />
                                        Print
                                    </Button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger
                                            render={
                                                <Button variant="outline" size="sm">
                                                    <Download className="w-4 h-4 mr-1.5" />
                                                    Download
                                                    <ChevronDown className="w-3 h-3 ml-1" />
                                                </Button>
                                            }
                                        />
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => onDownload?.("pdf")}>
                                                PDF Document
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => onDownload?.("docx")}>
                                                Word Document
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => onDownload?.("txt")}>
                                                Plain Text
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>

                            {/* Contract Content */}
                            <div className="bg-card border border-border rounded-lg p-6 font-mono text-sm whitespace-pre-wrap leading-relaxed max-w-3xl mx-auto">
                                {contract.content}
                            </div>
                        </div>
                    </ScrollArea>
                </TabsContent>

                <TabsContent value="clauses" className="flex-1 m-0">
                    <ScrollArea className="h-full">
                        <div className="p-6 space-y-4">
                            {/* Risk Summary */}
                            {(highRiskClauses.length > 0 || mediumRiskClauses.length > 0) && (
                                <div className="flex gap-4">
                                    {highRiskClauses.length > 0 && (
                                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20">
                                            <AlertTriangle className="w-4 h-4 text-red-500" />
                                            <span className="text-sm text-red-600">
                                                {highRiskClauses.length} high-risk clause{highRiskClauses.length > 1 ? "s" : ""}
                                            </span>
                                        </div>
                                    )}
                                    {mediumRiskClauses.length > 0 && (
                                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                                            <AlertTriangle className="w-4 h-4 text-yellow-500" />
                                            <span className="text-sm text-yellow-600">
                                                {mediumRiskClauses.length} medium-risk clause{mediumRiskClauses.length > 1 ? "s" : ""}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Clause List */}
                            <div className="space-y-2">
                                {contract.clauses.map((clause, idx) => (
                                    <div
                                        key={clause.id}
                                        className="border border-border rounded-lg overflow-hidden"
                                    >
                                        <button
                                            onClick={() => setExpandedClause(expandedClause === clause.id ? null : clause.id)}
                                            className="w-full flex items-center gap-3 p-4 text-left hover:bg-muted/50 transition-colors"
                                        >
                                            <span className={cn(
                                                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0",
                                                clause.riskLevel === "high"
                                                    ? "bg-red-500/10 text-red-500"
                                                    : clause.riskLevel === "medium"
                                                        ? "bg-yellow-500/10 text-yellow-500"
                                                        : "bg-green-500/10 text-green-500"
                                            )}>
                                                {idx + 1}
                                            </span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-sm">{clause.title}</span>
                                                    {clause.isRequired && (
                                                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                                            Required
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground truncate mt-0.5">
                                                    {clause.content.substring(0, 100)}...
                                                </p>
                                            </div>
                                            <Badge variant="outline" className={cn("text-xs shrink-0", riskBadgeColor(clause.riskLevel))}>
                                                {clause.riskLevel}
                                            </Badge>
                                            {expandedClause === clause.id ? (
                                                <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                                            ) : (
                                                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                                            )}
                                        </button>

                                        {expandedClause === clause.id && (
                                            <div className="px-4 pb-4 border-t border-border bg-muted/30">
                                                <div className="pt-4 font-mono text-xs whitespace-pre-wrap leading-relaxed">
                                                    {clause.content}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </ScrollArea>
                </TabsContent>

                <TabsContent value="ai" className="flex-1 m-0">
                    <ScrollArea className="h-full">
                        <div className="p-6 space-y-6">
                            {/* AI Summary Card */}
                            <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
                                <div className="flex items-center gap-2 mb-2">
                                    <Sparkles className="w-4 h-4 text-primary" />
                                    <span className="text-sm font-semibold text-foreground">AI Analysis</span>
                                    <Badge variant="secondary" className="ml-auto text-xs">
                                        {contract.riskScore < 30 ? "Low Risk" : contract.riskScore < 60 ? "Medium Risk" : "High Risk"}
                                    </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    This {contract.metadata.templateName} contains {contract.clauses.length} clauses.{" "}
                                    {highRiskClauses.length > 0 && (
                                        <span className="text-red-500">
                                            {highRiskClauses.length} high-risk clause{highRiskClauses.length > 1 ? "s" : ""} require{" "}
                                            {highRiskClauses.length > 1 ? "review" : "review"}.
                                        </span>
                                    )}{" "}
                                    {contract.aiSuggestions.length > 0 && (
                                        <>We have {contract.aiSuggestions.length} recommendation{contract.aiSuggestions.length > 1 ? "s" : ""} for you.</>
                                    )}
                                </p>
                            </div>

                            {/* AI Suggestions */}
                            {contract.aiSuggestions.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-semibold text-foreground mb-3">Recommendations</h4>
                                    <div className="space-y-2">
                                        {contract.aiSuggestions.map((suggestion, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card"
                                            >
                                                <Sparkles className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                                <p className="text-sm text-muted-foreground">{suggestion}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Indian Context */}
                            {contract.metadata.indianContext && (
                                <div>
                                    <h4 className="text-sm font-semibold text-foreground mb-3">Indian Legal Context</h4>
                                    <div className="space-y-3 p-4 rounded-lg border border-border bg-card">
                                        {contract.metadata.indianContext.acts.length > 0 && (
                                            <div>
                                                <span className="text-xs font-medium text-muted-foreground">Applicable Acts:</span>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    {contract.metadata.indianContext.acts.map((act, idx) => (
                                                        <Badge key={idx} variant="secondary" className="text-xs">
                                                            {act}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {contract.metadata.indianContext.complianceNotes.length > 0 && (
                                            <div>
                                                <span className="text-xs font-medium text-muted-foreground">Compliance Notes:</span>
                                                <ul className="mt-1 space-y-1">
                                                    {contract.metadata.indianContext.complianceNotes.map((note, idx) => (
                                                        <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                                                            <span className="w-1 h-1 rounded-full bg-muted-foreground mt-1.5 shrink-0" />
                                                            {note}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                        {contract.metadata.indianContext.gstImplications && (
                                            <div className="pt-3 border-t border-border">
                                                <span className="text-xs font-medium text-muted-foreground">GST Implications:</span>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    {contract.metadata.indianContext.gstImplications}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Missing Clauses Check */}
                            <div>
                                <h4 className="text-sm font-semibold text-foreground mb-3">Coverage Check</h4>
                                <div className="grid grid-cols-2 gap-2">
                                    {["Confidentiality", "Termination", "Liability", "Payment", "IP", "Data Protection"]
                                        .filter(type => !contract.clauses.some(c => c.type === type.toLowerCase().replace(" ", "_")))
                                        .map((type, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-2 p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-xs"
                                            >
                                                <AlertTriangle className="w-3 h-3 text-yellow-500" />
                                                <span className="text-yellow-700">Missing: {type}</span>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </div>
                    </ScrollArea>
                </TabsContent>
            </Tabs>

            {/* Bottom Action Bar */}
            <div className="border-t border-border p-4 bg-card">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={onDuplicate}>
                            <Copy className="w-4 h-4 mr-1.5" />
                            Duplicate
                        </Button>
                        <Button variant="outline" size="sm" onClick={onSaveAsTemplate}>
                            <FileText className="w-4 h-4 mr-1.5" />
                            Save as Template
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <MoreHorizontal className="w-4 h-4" />
                                    </Button>
                                }
                            />
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                    <Share2 className="w-4 h-4 mr-2" />
                                    Share
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <ExternalLink className="w-4 h-4 mr-2" />
                                    Open in New Tab
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    <div className="flex items-center gap-2">
                        {onEdit && (
                            <Button variant="outline" size="sm" onClick={onEdit}>
                                <Edit className="w-4 h-4 mr-1.5" />
                                Edit
                            </Button>
                        )}
                        {onSendForReview && (
                            <Button variant="outline" size="sm" onClick={onSendForReview}>
                                <Send className="w-4 h-4 mr-1.5" />
                                Send for Review
                            </Button>
                        )}
                        {onApprove && (
                            <Button variant="outline" size="sm" onClick={onApprove}>
                                <CheckCircle2 className="w-4 h-4 mr-1.5" />
                                Approve
                            </Button>
                        )}
                        {onSendForSignature && (
                            <Button size="sm" onClick={onSendForSignature}>
                                <Send className="w-4 h-4 mr-1.5" />
                                Send for Signature
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
