"use client";

import React from "react";
import {
    Building2,
    BadgeCheck,
    MapPin,
    Users,
    CircleDollarSign,
    X,
    CheckCircle,
    ChevronDown,
    ChevronUp,
    FileText,
    FileIcon,
    Paperclip,
    ExternalLink,
    Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ContextItem } from "@/lib/mock-data";

interface ContextPanelProps {
    context: ContextItem[];
    onRemove: (id: string) => void;
    collapsed: boolean;
    onToggleCollapse: () => void;
    // Document-related props
    documents?: Array<{
        id: string;
        name: string;
        type: string;
        size: string;
        uploadedAt?: Date;
    }>;
    onRemoveDocument?: (documentId: string) => void;
    onViewDocument?: (documentId: string) => void;
}

interface DocumentContextItem extends ContextItem {
    documentId?: string;
    documentType?: string;
}

const CONTEXT_ICONS: Record<string, React.ReactNode> = {
    Building2: <Building2 className="w-3.5 h-3.5" />,
    BadgeCheck: <BadgeCheck className="w-3.5 h-3.5" />,
    MapPin: <MapPin className="w-3.5 h-3.5" />,
    Users: <Users className="w-3.5 h-3.5" />,
    Rupee: <CircleDollarSign className="w-3.5 h-3.5" />,
    FileText: <FileText className="w-3.5 h-3.5" />,
    FileIcon: <FileIcon className="w-3.5 h-3.5" />,
    Paperclip: <Paperclip className="w-3.5 h-3.5" />,
};

function getDocumentIcon(filename: string, className?: string) {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return <FileText className={cn("w-3.5 h-3.5 text-red-500", className)} />;
    if (ext === 'doc' || ext === 'docx') return <FileIcon className={cn("w-3.5 h-3.5 text-blue-500", className)} />;
    return <FileIcon className={cn("w-3.5 h-3.5 text-muted-foreground", className)} />;
}

function formatDocumentDate(date?: Date): string {
    if (!date) return '';
    return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

export function ContextPanel({
    context,
    onRemove,
    collapsed,
    onToggleCollapse,
    documents = [],
    onRemoveDocument,
    onViewDocument,
}: ContextPanelProps) {
    // Separate document context items from regular context items
    const documentItems = context.filter((item): item is DocumentContextItem =>
        item.type === 'document' || item.icon === 'FileText' || item.icon === 'Paperclip'
    );
    const regularContext = context.filter((item) =>
        item.type !== 'document' && item.icon !== 'FileText' && item.icon !== 'Paperclip'
    );

    const hasContent = context.length > 0 || documents.length > 0;

    if (!hasContent) return null;

    return (
        <div className="border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
            <button
                onClick={onToggleCollapse}
                className="w-full px-4 py-2 flex items-center justify-between hover:bg-muted/50 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                    <span className="text-xs font-medium text-foreground">Current Context</span>
                    <span className="text-xs text-muted-foreground">
                        ({context.length} items
                        {documents.length > 0 && `, ${documents.length} documents`}
                        )
                    </span>
                </div>
                {collapsed ? (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                ) : (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                )}
            </button>

            {!collapsed && (
                <div className="px-4 pb-3 space-y-3">
                    {/* Uploaded Documents Section */}
                    {documents.length > 0 && (
                        <div className="space-y-2">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                                <Paperclip className="w-3.5 h-3.5" />
                                <span>Attached Documents</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {documents.map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-background border border-border hover:border-primary/30 transition-colors group"
                                    >
                                        {getDocumentIcon(doc.name)}
                                        <div className="flex flex-col">
                                            <span
                                                className="text-xs font-medium text-foreground cursor-pointer hover:text-primary"
                                                onClick={() => onViewDocument?.(doc.id)}
                                            >
                                                {doc.name}
                                            </span>
                                            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                                <span>{doc.type.toUpperCase()}</span>
                                                <span>•</span>
                                                <span>{doc.size}</span>
                                                {doc.uploadedAt && (
                                                    <>
                                                        <span>•</span>
                                                        <span>{formatDocumentDate(doc.uploadedAt)}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => onViewDocument?.(doc.id)}
                                                className="p-0.5 rounded hover:bg-muted transition-colors"
                                                title="View document"
                                            >
                                                <ExternalLink className="w-3 h-3 text-muted-foreground hover:text-foreground" />
                                            </button>
                                            <button
                                                onClick={() => onRemoveDocument?.(doc.id)}
                                                className="p-0.5 rounded hover:bg-muted transition-colors"
                                                title="Remove document"
                                            >
                                                <X className="w-3 h-3 text-muted-foreground hover:text-destructive" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Regular Context Items */}
                    {regularContext.length > 0 && (
                        <div className="space-y-2">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                                <Building2 className="w-3.5 h-3.5" />
                                <span>Company Context</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {regularContext.map((item) => (
                                    <div
                                        key={item.id}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background border border-border hover:border-primary/30 transition-colors group"
                                    >
                                        <span className="text-muted-foreground">
                                            {CONTEXT_ICONS[item.icon || "Building2"]}
                                        </span>
                                        <span className="text-xs">
                                            <span className="text-muted-foreground">{item.label}:</span>{" "}
                                            <span className="font-medium text-foreground">{item.value}</span>
                                        </span>
                                        <button
                                            onClick={() => onRemove(item.id)}
                                            className="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-muted transition-all"
                                        >
                                            <X className="w-3 h-3 text-muted-foreground hover:text-foreground" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* "Based on uploaded document" indicator */}
                    {documents.length > 0 && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary/5 border border-primary/20">
                            <FileText className="w-3.5 h-3.5 text-primary" />
                            <span className="text-xs text-primary font-medium">
                                AI responses will reference specific sections from uploaded documents
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
