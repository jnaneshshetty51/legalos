"use client";

import React, { useState } from "react";
import {
    Sparkles,
    MessageSquare,
    ChevronDown,
    ChevronRight,
    Pin,
    FolderOpen,
    FileText,
    Search,
    BookOpen,
    Users,
    Trash2,
    Share2,
    MoreHorizontal,
    Plus,
    Clock,
    Star,
    FileCode,
    BarChart3,
    Award,
    Rocket,
    Scale,
    FileKey,
    CircleDollarSign,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
    EnhancedChatConversation,
    ConversationFolder,
    ConversationType,
    CONVERSATION_TYPE_CONFIG,
} from "@/lib/mock-data";

interface ChatSidebarProps {
    conversations: EnhancedChatConversation[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onNewChat: () => void;
    onTogglePin: (id: string) => void;
    onMoveToTrash: (id: string) => void;
    onRestore: (id: string) => void;
    collapsed: boolean;
    onToggleCollapse: () => void;
}

const FOLDER_CONFIG: Record<
    ConversationFolder,
    { label: string; icon: React.ReactNode; color: string }
> = {
    recent: { label: "Recent", icon: <Clock className="w-4 h-4" />, color: "text-blue-500" },
    saved: { label: "Saved", icon: <Star className="w-4 h-4" />, color: "text-amber-500" },
    templates: { label: "Templates", icon: <FileCode className="w-4 h-4" />, color: "text-purple-500" },
    research: { label: "Research", icon: <Search className="w-4 h-4" />, color: "text-cyan-500" },
    shared: { label: "Shared", icon: <Share2 className="w-4 h-4" />, color: "text-green-500" },
    trash: { label: "Trash", icon: <Trash2 className="w-4 h-4" />, color: "text-gray-500" },
};

const TYPE_ICONS: Record<ConversationType, React.ReactNode> = {
    general: <MessageSquare className="w-3.5 h-3.5" />,
    contract_review: <FileText className="w-3.5 h-3.5" />,
    compliance: <Shield className="w-3.5 h-3.5" />,
    employment: <Users className="w-3.5 h-3.5" />,
    gst: <CircleDollarSign className="w-3.5 h-3.5" />,
    labour_law: <Scale className="w-3.5 h-3.5" />,
    legal_research: <BookOpen className="w-3.5 h-3.5" />,
    startup: <Rocket className="w-3.5 h-3.5" />,
    fundraising: <BarChart3 className="w-3.5 h-3.5" />,
    trademark: <Award className="w-3.5 h-3.5" />,
    policy_generator: <FileKey className="w-3.5 h-3.5" />,
};

function Shield(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
        >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        </svg>
    );
}

export function ChatSidebar({
    conversations,
    selectedId,
    onSelect,
    onNewChat,
    onTogglePin,
    onMoveToTrash,
    onRestore,
    collapsed,
    onToggleCollapse,
}: ChatSidebarProps) {
    const [expandedFolders, setExpandedFolders] = useState<Record<ConversationFolder, boolean>>({
        recent: true,
        saved: true,
        templates: true,
        research: true,
        shared: true,
        trash: false,
    });
    const [contextMenu, setContextMenu] = useState<{
        id: string;
        x: number;
        y: number;
    } | null>(null);

    const toggleFolder = (folder: ConversationFolder) => {
        setExpandedFolders((prev) => ({ ...prev, [folder]: !prev[folder] }));
    };

    const getConversationsByFolder = (folder: ConversationFolder) =>
        conversations.filter((c) => c.folder === folder);

    const formatDate = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) return "Today";
        if (days === 1) return "Yesterday";
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    };

    const handleContextMenu = (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        setContextMenu({ id, x: e.clientX, y: e.clientY });
    };

    const closeContextMenu = () => setContextMenu(null);

    if (collapsed) {
        return (
            <div className="w-14 border-r border-border bg-card flex flex-col items-center py-4 shrink-0">
                <button
                    onClick={onToggleCollapse}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
                <div className="mt-4 space-y-2">
                    <button
                        onClick={onNewChat}
                        className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                        title="New Chat"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => toggleFolder("recent")}
                        className={cn(
                            "p-2 rounded-lg hover:bg-muted transition-colors",
                            expandedFolders.recent && "bg-muted"
                        )}
                        title="Recent"
                    >
                        <Clock className="w-4 h-4 text-muted-foreground" />
                    </button>
                    <button
                        onClick={() => toggleFolder("saved")}
                        className={cn(
                            "p-2 rounded-lg hover:bg-muted transition-colors",
                            expandedFolders.saved && "bg-muted"
                        )}
                        title="Saved"
                    >
                        <Star className="w-4 h-4 text-muted-foreground" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-72 border-r border-border bg-card flex flex-col shrink-0 h-full">
            {/* Header */}
            <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-sm font-semibold text-foreground">AI Assistant</span>
                    </div>
                    <button
                        onClick={onToggleCollapse}
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                    >
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </button>
                </div>
                <button
                    onClick={onNewChat}
                    className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium"
                >
                    <Plus className="w-4 h-4" />
                    New Chat
                </button>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto">
                {(["recent", "saved", "templates", "research", "shared", "trash"] as ConversationFolder[]).map(
                    (folder) => {
                        const folderConvs = getConversationsByFolder(folder);
                        if (folderConvs.length === 0) return null;
                        const config = FOLDER_CONFIG[folder];

                        return (
                            <div key={folder} className="p-2">
                                <button
                                    onClick={() => toggleFolder(folder)}
                                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted/50 transition-colors"
                                >
                                    {expandedFolders[folder] ? (
                                        <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                                    ) : (
                                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                                    )}
                                    <span className={cn("shrink-0", config.color)}>{config.icon}</span>
                                    <span className="text-xs font-medium text-muted-foreground">{config.label}</span>
                                    <span className="ml-auto text-xs text-muted-foreground">{folderConvs.length}</span>
                                </button>

                                {expandedFolders[folder] && (
                                    <div className="mt-1 space-y-0.5">
                                        {folderConvs.map((conv) => {
                                            const typeConfig = CONVERSATION_TYPE_CONFIG[conv.type];
                                            return (
                                                <button
                                                    key={conv.id}
                                                    onClick={() => onSelect(conv.id)}
                                                    onContextMenu={(e) => handleContextMenu(e, conv.id)}
                                                    className={cn(
                                                        "w-full flex items-start gap-2.5 p-2.5 rounded-lg transition-colors text-left group",
                                                        selectedId === conv.id
                                                            ? "bg-primary/10 border border-primary/20"
                                                            : "hover:bg-muted/50 border border-transparent"
                                                    )}
                                                >
                                                    <div className="shrink-0 mt-0.5">
                                                        {conv.isPinned ? (
                                                            <Pin className="w-3 h-3 text-amber-500 fill-amber-500" />
                                                        ) : (
                                                            <span className={typeConfig.color}>{TYPE_ICONS[conv.type]}</span>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p
                                                            className={cn(
                                                                "text-sm font-medium truncate",
                                                                selectedId === conv.id ? "text-foreground" : "text-foreground/80"
                                                            )}
                                                        >
                                                            {conv.title}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                                            {conv.preview || `${conv.messageCount} messages · ${formatDate(conv.updatedAt)}`}
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleContextMenu(e, conv.id);
                                                        }}
                                                        className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-muted transition-all"
                                                    >
                                                        <MoreHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
                                                    </button>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    }
                )}
            </div>

            {/* Context Menu */}
            {contextMenu && (
                <>
                    <div className="fixed inset-0 z-40" onClick={closeContextMenu} />
                    <div
                        className="fixed z-50 w-48 bg-card border border-border rounded-lg shadow-lg py-1"
                        style={{ left: contextMenu.x, top: contextMenu.y }}
                    >
                        {conversations.find((c) => c.id === contextMenu.id)?.folder === "trash" ? (
                            <>
                                <button
                                    onClick={() => {
                                        onRestore(contextMenu.id);
                                        closeContextMenu();
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    Restore
                                </button>
                                <button
                                    onClick={() => {
                                        onMoveToTrash(contextMenu.id);
                                        closeContextMenu();
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors text-destructive"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Delete Permanently
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => {
                                        onTogglePin(contextMenu.id);
                                        closeContextMenu();
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                                >
                                    <Pin className="w-4 h-4" />
                                    {conversations.find((c) => c.id === contextMenu.id)?.isPinned
                                        ? "Unpin"
                                        : "Pin"}
                                </button>
                                <button
                                    onClick={() => closeContextMenu()}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                                >
                                    <FolderOpen className="w-4 h-4" />
                                    Move to Folder
                                </button>
                                <button
                                    onClick={() => closeContextMenu()}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                                >
                                    <Share2 className="w-4 h-4" />
                                    Share
                                </button>
                                <hr className="my-1 border-border" />
                                <button
                                    onClick={() => {
                                        onMoveToTrash(contextMenu.id);
                                        closeContextMenu();
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors text-destructive"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Move to Trash
                                </button>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
