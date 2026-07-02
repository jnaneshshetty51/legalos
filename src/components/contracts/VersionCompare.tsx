"use client";

import React, { useState, useMemo } from "react";
import { ChevronDown, ChevronRight, Clock, User, ArrowLeftRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Version {
    id: string;
    number: string;
    date: Date;
    author: string;
    content?: string;
}

interface VersionCompareProps {
    versions: Version[];
    compareFrom: string;
    compareTo: string;
    onSelectVersion: (from: string, to: string) => void;
}

interface DiffLine {
    type: "unchanged" | "added" | "removed" | "modified";
    lineNumber: number;
    content: string;
    oldLineNumber?: number;
}

// Sample contract content for demo
const SAMPLE_CONTENT: Record<string, string[]> = {
    v1: [
        "MASTER SERVICES AGREEMENT",
        "",
        "This Master Services Agreement (\"Agreement\") is entered into as of January 1, 2024",
        "by and between ABC Technologies Pvt Ltd, a company incorporated under the Companies Act, 2013",
        "having its registered office at Bangalore, Karnataka (\"Service Provider\")",
        "and XYZ Corporation Limited, a company incorporated under the Companies Act, 1956",
        "having its registered office at Mumbai, Maharashtra (\"Client\").",
        "",
        "1. DEFINITIONS",
        "\"Services\" means the services to be provided by Service Provider as described in each Statement of Work.",
        "\"Deliverables\" means all work product, including but not limited to documents, reports, and software.",
        "\"Confidential Information\" means any non-public information disclosed by either party.",
        "",
        "2. SCOPE OF SERVICES",
        "Service Provider agrees to provide the Services set forth in each Statement of Work.",
        "The Services shall be performed in a professional and workmanlike manner.",
        "",
        "3. PAYMENT TERMS",
        "Client shall pay Service Provider the fees set forth in each Statement of Work.",
        "Payment shall be due within 30 days of receipt of invoice.",
        "",
        "4. TERM AND TERMINATION",
        "This Agreement shall commence on the Effective Date and continue for a period of 2 years.",
        "Either party may terminate this Agreement upon 60 days written notice.",
        "",
        "5. LIABILITY",
        "Service Provider's total liability shall not exceed the fees paid in the preceding 12 months.",
    ],
    v2: [
        "MASTER SERVICES AGREEMENT",
        "",
        "This Master Services Agreement (\"Agreement\") is entered into as of January 1, 2024",
        "by and between ABC Technologies Pvt Ltd, a company incorporated under the Companies Act, 2013",
        "having its registered office at Bangalore, Karnataka (\"Service Provider\")",
        "and XYZ Corporation Limited, a company incorporated under the Companies Act, 1956",
        "having its registered office at Mumbai, Maharashtra (\"Client\").",
        "",
        "1. DEFINITIONS",
        "\"Services\" means the services to be provided by Service Provider as described in each Statement of Work.",
        "\"Deliverables\" means all work product, including but not limited to documents, reports, software, and multimedia content.",
        "\"Confidential Information\" means any non-public information disclosed by either party, including trade secrets.",
        "",
        "2. SCOPE OF SERVICES",
        "Service Provider agrees to provide the Services set forth in each Statement of Work.",
        "The Services shall be performed in a professional and workmanlike manner.",
        "Service Provider shall assign qualified personnel to perform the Services.",
        "",
        "3. PAYMENT TERMS",
        "Client shall pay Service Provider the fees set forth in each Statement of Work.",
        "Payment shall be due within 30 days of receipt of invoice.",
        "Late payments shall accrue interest at 1.5% per month.",
        "",
        "4. TERM AND TERMINATION",
        "This Agreement shall commence on the Effective Date and continue for a period of 3 years.",
        "Either party may terminate this Agreement upon 90 days written notice.",
        "Client may terminate immediately for cause upon material breach.",
        "",
        "5. LIABILITY",
        "Service Provider's total liability shall not exceed the fees paid in the preceding 12 months.",
        "Neither party shall be liable for indirect, incidental, or consequential damages.",
    ],
    v3: [
        "MASTER SERVICES AGREEMENT",
        "",
        "This Master Services Agreement (\"Agreement\") is entered into as of January 15, 2024",
        "by and between ABC Technologies Pvt Ltd, a company incorporated under the Companies Act, 2013",
        "having its registered office at Bangalore, Karnataka, India (\"Service Provider\")",
        "and XYZ Corporation Limited, a company incorporated under the Companies Act, 1956",
        "having its registered office at Mumbai, Maharashtra, India (\"Client\").",
        "",
        "1. DEFINITIONS",
        "\"Services\" means the professional services to be provided by Service Provider as described in each Statement of Work.",
        "\"Deliverables\" means all work product, including but not limited to documents, reports, software, multimedia content, and intellectual property.",
        "\"Confidential Information\" means any non-public information disclosed by either party, including trade secrets, business plans, and customer data.",
        "",
        "2. SCOPE OF SERVICES",
        "Service Provider agrees to provide the Services set forth in each Statement of Work.",
        "The Services shall be performed in a professional and workmanlike manner.",
        "Service Provider shall assign qualified and experienced personnel to perform the Services.",
        "Service Provider shall comply with all applicable laws and regulations.",
        "",
        "3. PAYMENT TERMS",
        "Client shall pay Service Provider the fees set forth in each Statement of Work.",
        "Payment shall be due within 45 days of receipt of valid invoice.",
        "Late payments shall accrue interest at 1% per month.",
        "All fees are exclusive of applicable taxes.",
        "",
        "4. TERM AND TERMINATION",
        "This Agreement shall commence on the Effective Date and continue for a period of 3 years.",
        "Either party may terminate this Agreement upon 90 days written notice.",
        "Client may terminate immediately for cause upon material breach.",
        "Service Provider may terminate with 120 days notice under certain conditions.",
        "",
        "5. LIABILITY AND INDEMNIFICATION",
        "Service Provider's total liability shall not exceed the fees paid in the preceding 12 months.",
        "Neither party shall be liable for indirect, incidental, or consequential damages.",
        "Each party shall indemnify the other against claims arising from their negligence.",
    ],
};

export function VersionCompare({ versions, compareFrom, compareTo, onSelectVersion }: VersionCompareProps) {
    const [showSideBySide, setShowSideBySide] = useState(true);
    const [localFrom, setLocalFrom] = useState(compareFrom);
    const [localTo, setLocalTo] = useState(compareTo);

    // Calculate diff between versions
    const diff = useMemo(() => {
        const fromContent = SAMPLE_CONTENT[localFrom] || [];
        const toContent = SAMPLE_CONTENT[localTo] || [];

        const result: DiffLine[] = [];
        const maxLines = Math.max(fromContent.length, toContent.length);

        // Simple line-by-line comparison
        let oldLineNum = 1;
        let newLineNum = 1;

        for (let i = 0; i < maxLines; i++) {
            const oldLine = fromContent[i];
            const newLine = toContent[i];

            if (oldLine === newLine) {
                if (oldLine !== undefined) {
                    result.push({
                        type: "unchanged",
                        lineNumber: newLineNum++,
                        content: oldLine,
                        oldLineNumber: oldLineNum++,
                    });
                }
            } else {
                if (oldLine !== undefined && !toContent.includes(oldLine)) {
                    result.push({
                        type: "removed",
                        lineNumber: newLineNum,
                        content: oldLine,
                        oldLineNumber: oldLineNum++,
                    });
                }
                if (newLine !== undefined && !fromContent.includes(newLine)) {
                    result.push({
                        type: "added",
                        lineNumber: newLineNum++,
                        content: newLine,
                        oldLineNumber: oldLineNum,
                    });
                }
            }
        }

        return result;
    }, [localFrom, localTo]);

    const fromVersion = versions.find((v) => v.id === localFrom);
    const toVersion = versions.find((v) => v.id === localTo);

    const stats = useMemo(() => {
        const added = diff.filter((d) => d.type === "added").length;
        const removed = diff.filter((d) => d.type === "removed").length;
        const modified = diff.filter((d) => d.type === "modified").length;
        return { added, removed, modified };
    }, [diff]);

    return (
        <div className="version-compare flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-muted/50">
                <div className="flex items-center gap-4">
                    {/* From Version */}
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Compare:</span>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button variant="outline" size="sm">
                                        Version {fromVersion?.number || "v1"}
                                        <ChevronDown className="h-3 w-3 ml-1" />
                                    </Button>
                                }
                            />
                            <DropdownMenuContent>
                                {versions.map((v) => (
                                    <DropdownMenuItem
                                        key={v.id}
                                        onClick={() => setLocalFrom(v.id)}
                                        className={v.id === localFrom ? "bg-muted" : ""}
                                    >
                                        <div className="flex flex-col">
                                            <span>Version {v.number}</span>
                                            <span className="text-xs text-muted-foreground">
                                                {new Date(v.date).toLocaleDateString()} - {v.author}
                                            </span>
                                        </div>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />

                    {/* To Version */}
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">With:</span>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button variant="outline" size="sm">
                                        Version {toVersion?.number || "v2"}
                                        <ChevronDown className="h-3 w-3 ml-1" />
                                    </Button>
                                }
                            />
                            <DropdownMenuContent>
                                {versions.map((v) => (
                                    <DropdownMenuItem
                                        key={v.id}
                                        onClick={() => setLocalTo(v.id)}
                                        className={v.id === localTo ? "bg-muted" : ""}
                                    >
                                        <div className="flex flex-col">
                                            <span>Version {v.number}</span>
                                            <span className="text-xs text-muted-foreground">
                                                {new Date(v.date).toLocaleDateString()} - {v.author}
                                            </span>
                                        </div>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* Stats */}
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                            +{stats.added} added
                        </Badge>
                        <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">
                            -{stats.removed} removed
                        </Badge>
                    </div>

                    {/* View Toggle */}
                    <div className="flex items-center gap-1 border rounded-md">
                        <Button
                            variant={showSideBySide ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setShowSideBySide(true)}
                        >
                            Side by Side
                        </Button>
                        <Button
                            variant={!showSideBySide ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setShowSideBySide(false)}
                        >
                            Unified
                        </Button>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onSelectVersion(localFrom, localTo)}
                    >
                        <Check className="h-3 w-3 mr-1" />
                        Apply
                    </Button>
                </div>
            </div>

            {/* Version Info */}
            <div className="flex p-4 border-b gap-8 bg-muted/30">
                <div className="flex-1">
                    <div className="text-sm font-medium text-muted-foreground">From</div>
                    <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline">Version {fromVersion?.number}</Badge>
                        <span className="text-sm">{new Date(fromVersion?.date || new Date()).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
                        <span className="text-sm text-muted-foreground">by {fromVersion?.author}</span>
                    </div>
                </div>
                <div className="flex-1">
                    <div className="text-sm font-medium text-muted-foreground">To</div>
                    <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline">Version {toVersion?.number}</Badge>
                        <span className="text-sm">{new Date(toVersion?.date || new Date()).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
                        <span className="text-sm text-muted-foreground">by {toVersion?.author}</span>
                    </div>
                </div>
            </div>

            {/* Diff Content */}
            <div className="flex-1 overflow-auto p-4">
                {showSideBySide ? (
                    <div className="grid grid-cols-2 gap-4">
                        {/* Old Version */}
                        <div className="border rounded-lg overflow-hidden">
                            <div className="bg-muted px-4 py-2 border-b">
                                <span className="text-sm font-medium">Version {fromVersion?.number}</span>
                            </div>
                            <div className="font-mono text-sm">
                                {diff.map((line, index) => {
                                    if (line.type === "removed") {
                                        return (
                                            <div
                                                key={index}
                                                className="flex bg-red-500/10 border-b border-red-500/20"
                                            >
                                                <span className="w-12 px-2 py-1 text-right text-muted-foreground border-r bg-muted/50">
                                                    {line.oldLineNumber}
                                                </span>
                                                <pre className="flex-1 px-3 py-1 text-red-700 whitespace-pre-wrap">
                                                    {line.content}
                                                </pre>
                                            </div>
                                        );
                                    } else if (line.type === "unchanged" || line.type === "added") {
                                        return (
                                            <div
                                                key={index}
                                                className={`flex border-b ${line.type === "added" ? "bg-green-500/10" : ""}`}
                                            >
                                                <span className="w-12 px-2 py-1 text-right text-muted-foreground border-r bg-muted/50">
                                                    {line.type === "added" ? "" : line.oldLineNumber}
                                                </span>
                                                <pre className={`flex-1 px-3 py-1 whitespace-pre-wrap ${line.type === "added" ? "text-green-700" : ""}`}>
                                                    {line.type === "added" ? "" : line.content}
                                                </pre>
                                            </div>
                                        );
                                    }
                                    return null;
                                })}
                            </div>
                        </div>

                        {/* New Version */}
                        <div className="border rounded-lg overflow-hidden">
                            <div className="bg-muted px-4 py-2 border-b">
                                <span className="text-sm font-medium">Version {toVersion?.number}</span>
                            </div>
                            <div className="font-mono text-sm">
                                {diff.map((line, index) => {
                                    if (line.type === "added") {
                                        return (
                                            <div
                                                key={index}
                                                className="flex bg-green-500/10 border-b border-green-500/20"
                                            >
                                                <span className="w-12 px-2 py-1 text-right text-muted-foreground border-r bg-muted/50">
                                                    {line.lineNumber}
                                                </span>
                                                <pre className="flex-1 px-3 py-1 text-green-700 whitespace-pre-wrap">
                                                    {line.content}
                                                </pre>
                                            </div>
                                        );
                                    } else if (line.type === "unchanged" || line.type === "removed") {
                                        return (
                                            <div
                                                key={index}
                                                className={`flex border-b ${line.type === "removed" ? "bg-red-500/10" : ""}`}
                                            >
                                                <span className="w-12 px-2 py-1 text-right text-muted-foreground border-r bg-muted/50">
                                                    {line.type === "removed" ? "" : line.lineNumber}
                                                </span>
                                                <pre className={`flex-1 px-3 py-1 whitespace-pre-wrap ${line.type === "removed" ? "text-red-700" : ""}`}>
                                                    {line.type === "removed" ? "" : line.content}
                                                </pre>
                                            </div>
                                        );
                                    }
                                    return null;
                                })}
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Unified View */
                    <div className="border rounded-lg overflow-hidden">
                        <div className="bg-muted px-4 py-2 border-b">
                            <span className="text-sm font-medium">Unified Diff</span>
                        </div>
                        <div className="font-mono text-sm">
                            {diff.map((line, index) => (
                                <div
                                    key={index}
                                    className={`flex ${line.type === "added"
                                            ? "bg-green-500/10"
                                            : line.type === "removed"
                                                ? "bg-red-500/10"
                                                : ""
                                        } border-b border-muted`}
                                >
                                    <span className="w-12 px-2 py-1 text-right text-muted-foreground border-r bg-muted/50">
                                        {line.lineNumber}
                                    </span>
                                    <span className="w-8 px-2 py-1 text-center border-r bg-muted/30">
                                        {line.type === "added" ? "+" : line.type === "removed" ? "-" : ""}
                                    </span>
                                    <pre className="flex-1 px-3 py-1 whitespace-pre-wrap">
                                        {line.content}
                                    </pre>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
