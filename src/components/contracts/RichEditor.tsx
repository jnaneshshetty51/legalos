"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
    Bold, Italic, Underline, List, ListOrdered, Quote, Heading1, Heading2, Heading3,
    FileText, Search, Replace, Plus, Minus, AlignLeft, AlignCenter, AlignRight,
    Undo, Redo, Save, Download, Printer, MoreVertical, Eye, Edit3, Check, X,
    ChevronDown, ChevronRight, GripVertical, Clock, User, MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { InlineAI } from "./InlineAI";
import { VersionCompare } from "./VersionCompare";

interface TrackChange {
    id: string;
    type: "insertion" | "deletion";
    content: string;
    originalContent?: string;
    position: number;
    author: string;
    timestamp: Date;
    accepted?: boolean;
    rejected?: boolean;
}

interface Comment {
    id: string;
    content: string;
    author: string;
    timestamp: Date;
    resolved: boolean;
    replies: CommentReply[];
    position: number;
}

interface CommentReply {
    id: string;
    content: string;
    author: string;
    timestamp: Date;
}

interface Section {
    id: string;
    title: string;
    level: number;
    content: string;
    collapsed: boolean;
}

interface RichEditorProps {
    initialContent?: string;
    onSave?: (content: string) => void;
    onExport?: (content: string, format: "pdf" | "docx" | "html") => void;
    readOnly?: boolean;
    showTrackChanges?: boolean;
    contractId?: string;
}

export function RichEditor({
    initialContent = "",
    onSave,
    onExport,
    readOnly = false,
    showTrackChanges = false,
    contractId,
}: RichEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const [content, setContent] = useState(initialContent);
    const [isEditing, setIsEditing] = useState(!readOnly);
    const [trackChanges, setTrackChanges] = useState<TrackChange[]>([]);
    const [showTrackChangesMode, setShowTrackChangesMode] = useState(showTrackChanges);
    const [comments, setComments] = useState<Comment[]>([]);
    const [showComments, setShowComments] = useState(false);
    const [activeComment, setActiveComment] = useState<Comment | null>(null);
    const [selectedText, setSelectedText] = useState("");
    const [selectionRange, setSelectionRange] = useState<Range | null>(null);
    const [showInlineAI, setShowInlineAI] = useState(false);
    const [inlineAIPosition, setInlineAIPosition] = useState({ x: 0, y: 0 });
    const [sections, setSections] = useState<Section[]>([
        { id: "1", title: "Definitions", level: 1, content: "", collapsed: false },
        { id: "2", title: "Scope of Services", level: 1, content: "", collapsed: false },
        { id: "3", title: "Term and Termination", level: 1, content: "", collapsed: false },
        { id: "4", title: "Payment Terms", level: 1, content: "", collapsed: false },
        { id: "5", title: "Confidentiality", level: 1, content: "", collapsed: false },
        { id: "6", title: "Liability", level: 1, content: "", collapsed: false },
        { id: "7", title: "Governing Law", level: 1, content: "", collapsed: false },
    ]);
    const [showVersionCompare, setShowVersionCompare] = useState(false);
    const [versions, setVersions] = useState([
        { id: "v1", number: "1.0", date: new Date("2024-01-15"), author: "John Doe" },
        { id: "v2", number: "1.1", date: new Date("2024-02-20"), author: "Jane Smith" },
        { id: "v3", number: "1.2", date: new Date("2024-03-10"), author: "John Doe" },
    ]);
    const [compareVersions, setCompareVersions] = useState({ from: "v2", to: "v3" });
    const [showFindReplace, setShowFindReplace] = useState(false);
    const [findQuery, setFindQuery] = useState("");
    const [replaceQuery, setReplaceQuery] = useState("");
    const [history, setHistory] = useState<string[]>([initialContent]);
    const [historyIndex, setHistoryIndex] = useState(0);

    // Handle text selection for inline AI
    const handleTextSelection = useCallback(() => {
        const selection = window.getSelection();
        if (selection && selection.toString().trim()) {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            setSelectedText(selection.toString());
            setSelectionRange(range);
            setInlineAIPosition({
                x: rect.left + rect.width / 2,
                y: rect.top - 10,
            });
            setShowInlineAI(true);
        } else {
            setShowInlineAI(false);
        }
    }, []);

    // Handle formatting commands
    const formatText = (command: string, value?: string) => {
        document.execCommand(command, false, value);
        if (editorRef.current) {
            const newContent = editorRef.current.innerHTML;
            setContent(newContent);
            addToHistory(newContent);
        }
    };

    // Add to history for undo/redo
    const addToHistory = (newContent: string) => {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(newContent);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    // Undo/Redo
    const undo = () => {
        if (historyIndex > 0) {
            setHistoryIndex(historyIndex - 1);
            const content = history[historyIndex - 1];
            setContent(content);
            if (editorRef.current) editorRef.current.innerHTML = content;
        }
    };

    const redo = () => {
        if (historyIndex < history.length - 1) {
            setHistoryIndex(historyIndex + 1);
            const content = history[historyIndex + 1];
            setContent(content);
            if (editorRef.current) editorRef.current.innerHTML = content;
        }
    };

    // Track changes
    const acceptChange = (changeId: string) => {
        setTrackChanges((prev) =>
            prev.map((c) => (c.id === changeId ? { ...c, accepted: true } : c))
        );
    };

    const rejectChange = (changeId: string) => {
        setTrackChanges((prev) =>
            prev.map((c) => (c.id === changeId ? { ...c, rejected: true } : c))
        );
    };

    const acceptAllChanges = () => {
        setTrackChanges((prev) => prev.map((c) => ({ ...c, accepted: true })));
    };

    const rejectAllChanges = () => {
        setTrackChanges((prev) => prev.map((c) => ({ ...c, rejected: true })));
    };

    // Comments
    const addComment = (content: string, position: number) => {
        const newComment: Comment = {
            id: `comment_${Date.now()}`,
            content,
            author: "Current User",
            timestamp: new Date(),
            resolved: false,
            replies: [],
            position,
        };
        setComments((prev) => [...prev, newComment]);
    };

    const resolveComment = (commentId: string) => {
        setComments((prev) =>
            prev.map((c) => (c.id === commentId ? { ...c, resolved: true } : c))
        );
    };

    // Find and Replace
    const findAndHighlight = () => {
        if (!editorRef.current || !findQuery) return;

        const selection = window.getSelection();
        selection?.removeAllRanges();

        const content = editorRef.current.innerHTML;
        const regex = new RegExp(`(${findQuery})`, "gi");
        const matches = content.match(regex);

        if (matches) {
            // Scroll to first match
            const range = document.createRange();
            // Implementation would find actual DOM elements
        }
    };

    const replaceAll = () => {
        if (!editorRef.current || !findQuery) return;

        const content = editorRef.current.innerHTML;
        const regex = new RegExp(findQuery, "gi");
        const newContent = content.replace(regex, replaceQuery);
        setContent(newContent);
        if (editorRef.current) editorRef.current.innerHTML = newContent;
        addToHistory(newContent);
    };

    // Section navigation
    const toggleSection = (sectionId: string) => {
        setSections((prev) =>
            prev.map((s) =>
                s.id === sectionId ? { ...s, collapsed: !s.collapsed } : s
            )
        );
    };

    const jumpToSection = (sectionId: string) => {
        // Find and scroll to section in editor
    };

    // Save content
    const handleSave = () => {
        if (editorRef.current) {
            const content = editorRef.current.innerHTML;
            setContent(content);
            onSave?.(content);
        }
    };

    // Handle AI actions
    const handleAIAction = (action: string, selectedText: string) => {
        switch (action) {
            case "explain":
                return `This clause states that ${selectedText}. It is a standard legal provision that defines the rights and obligations of the parties involved.`;
            case "rewrite":
                return `The parties hereby agree to ${selectedText.toLowerCase()} under the terms and conditions set forth herein.`;
            case "shorten":
                return selectedText.split(".")[0] + ".";
            case "formal":
                return `Notwithstanding any contrary provision, ${selectedText.toLowerCase()}, and subject to the applicable laws and regulations.`;
            case "simplify":
                return `${selectedText} means that one party will do something for another party, and both parties agree to the conditions.`;
            default:
                return selectedText;
        }
    };

    // Insert clause operation result
    const insertAIContent = (newContent: string, action: string) => {
        if (!selectionRange) return;

        if (showTrackChangesMode) {
            // Add as track change
            const change: TrackChange = {
                id: `change_${Date.now()}`,
                type: action === "remove" ? "deletion" : "insertion",
                content: newContent,
                originalContent: action === "remove" ? selectedText : undefined,
                position: 0,
                author: "Current User",
                timestamp: new Date(),
            };
            setTrackChanges((prev) => [...prev, change]);
        }

        // Insert content
        selectionRange.deleteContents();
        selectionRange.insertNode(document.createTextNode(newContent));
        setShowInlineAI(false);
        handleSave();
    };

    return (
        <div className="rich-editor flex flex-col h-full bg-background border rounded-lg">
            {/* Toolbar */}
            <div className="rich-editor-toolbar flex items-center gap-1 p-2 border-b bg-muted/50 flex-wrap">
                {/* Text formatting */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("bold")}
                        title="Bold (Ctrl+B)"
                    >
                        <Bold className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("italic")}
                        title="Italic (Ctrl+I)"
                    >
                        <Italic className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("underline")}
                        title="Underline (Ctrl+U)"
                    >
                        <Underline className="h-4 w-4" />
                    </Button>
                </div>

                {/* Headings */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("formatBlock", "h1")}
                        title="Heading 1"
                    >
                        <Heading1 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("formatBlock", "h2")}
                        title="Heading 2"
                    >
                        <Heading2 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("formatBlock", "h3")}
                        title="Heading 3"
                    >
                        <Heading3 className="h-4 w-4" />
                    </Button>
                </div>

                {/* Lists */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("insertUnorderedList")}
                        title="Bullet List"
                    >
                        <List className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("insertOrderedList")}
                        title="Numbered List"
                    >
                        <ListOrdered className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("formatBlock", "blockquote")}
                        title="Block Quote"
                    >
                        <Quote className="h-4 w-4" />
                    </Button>
                </div>

                {/* Alignment */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button variant="ghost" size="sm" onClick={() => formatText("justifyLeft")}>
                        <AlignLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => formatText("justifyCenter")}>
                        <AlignCenter className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => formatText("justifyRight")}>
                        <AlignRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* Undo/Redo */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button variant="ghost" size="sm" onClick={undo} disabled={historyIndex <= 0}>
                        <Undo className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={redo}
                        disabled={historyIndex >= history.length - 1}
                    >
                        <Redo className="h-4 w-4" />
                    </Button>
                </div>

                {/* Find & Replace */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowFindReplace(!showFindReplace)}
                        title="Find & Replace"
                    >
                        <Search className="h-4 w-4" />
                    </Button>
                    {showFindReplace && (
                        <div className="flex items-center gap-1">
                            <Input
                                type="text"
                                placeholder="Find..."
                                value={findQuery}
                                onChange={(e) => setFindQuery(e.target.value)}
                                className="h-8 w-32"
                            />
                            <Input
                                type="text"
                                placeholder="Replace..."
                                value={replaceQuery}
                                onChange={(e) => setReplaceQuery(e.target.value)}
                                className="h-8 w-32"
                            />
                            <Button size="sm" variant="ghost" onClick={findAndHighlight}>
                                <Search className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={replaceAll}>
                                <Replace className="h-3 w-3" />
                            </Button>
                        </div>
                    )}
                </div>

                {/* Track Changes */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button
                        variant={showTrackChangesMode ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setShowTrackChangesMode(!showTrackChangesMode)}
                        title="Track Changes"
                    >
                        <Edit3 className="h-4 w-4" />
                    </Button>
                    {showTrackChangesMode && (
                        <>
                            <Button size="sm" variant="ghost" onClick={acceptAllChanges} title="Accept All">
                                <Check className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={rejectAllChanges} title="Reject All">
                                <X className="h-4 w-4" />
                            </Button>
                        </>
                    )}
                </div>

                {/* Comments */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button
                        variant={showComments ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setShowComments(!showComments)}
                        title="Comments"
                    >
                        <MessageSquare className="h-4 w-4" />
                    </Button>
                </div>

                {/* Version Compare */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowVersionCompare(true)}
                        title="Compare Versions"
                    >
                        <Clock className="h-4 w-4" />
                    </Button>
                </div>

                {/* Page Break */}
                <div className="flex items-center gap-1 pr-2 border-r">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => formatText("insertHorizontalRule")}
                        title="Page Break"
                    >
                        <Minus className="h-4 w-4" />
                    </Button>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 ml-auto">
                    <Button variant="ghost" size="sm" onClick={handleSave} title="Save">
                        <Save className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button variant="ghost" size="sm">
                                    <Download className="h-4 w-4" />
                                </Button>
                            }
                        />
                        <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => onExport?.(content, "pdf")}>
                                Export as PDF
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onExport?.(content, "docx")}>
                                Export as DOCX
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onExport?.(content, "html")}>
                                Export as HTML
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Button variant="ghost" size="sm" onClick={() => window.print()}>
                        <Printer className="h-4 w-4" />
                    </Button>
                    <Button
                        variant={isEditing ? "default" : "outline"}
                        size="sm"
                        onClick={() => setIsEditing(!isEditing)}
                    >
                        {isEditing ? <Eye className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
                    </Button>
                </div>
            </div>

            {/* Find/Replace Bar */}
            {showFindReplace && (
                <div className="flex items-center gap-4 p-2 border-b bg-muted/30">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Find:</span>
                        <Input
                            value={findQuery}
                            onChange={(e) => setFindQuery(e.target.value)}
                            className="w-64"
                            placeholder="Search text..."
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Replace:</span>
                        <Input
                            value={replaceQuery}
                            onChange={(e) => setReplaceQuery(e.target.value)}
                            className="w-64"
                            placeholder="Replace with..."
                        />
                    </div>
                    <Button size="sm" onClick={findAndHighlight}>
                        Find Next
                    </Button>
                    <Button size="sm" variant="outline" onClick={replaceAll}>
                        Replace All
                    </Button>
                </div>
            )}

            {/* Main Editor Area */}
            <div className="flex flex-1 overflow-hidden">
                {/* Section Navigator */}
                <div className="w-64 border-r bg-muted/30 p-4 overflow-y-auto">
                    <h3 className="font-semibold mb-4 text-sm">Sections</h3>
                    <nav className="space-y-1">
                        {sections.map((section) => (
                            <div key={section.id} className="group">
                                <button
                                    onClick={() => toggleSection(section.id)}
                                    className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded hover:bg-muted text-sm"
                                >
                                    {section.collapsed ? (
                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                    ) : (
                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                    )}
                                    <GripVertical className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100" />
                                    <span className="truncate">{section.title}</span>
                                </button>
                                {!section.collapsed && (
                                    <div className="ml-6 space-y-1">
                                        {sections
                                            .filter((s) => s.level === 2 && s.title.includes(section.title))
                                            .map((subsection) => (
                                                <button
                                                    key={subsection.id}
                                                    onClick={() => jumpToSection(subsection.id)}
                                                    className="block w-full text-left px-2 py-1 rounded hover:bg-muted text-sm text-muted-foreground"
                                                >
                                                    {subsection.title}
                                                </button>
                                            ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </nav>
                </div>

                {/* Editor Content */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Track Changes Panel */}
                    {showTrackChangesMode && trackChanges.length > 0 && (
                        <div className="border-b bg-muted/30 p-2">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">
                                    {trackChanges.filter((c) => !c.accepted && !c.rejected).length} pending changes
                                </span>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="outline" onClick={acceptAllChanges}>
                                        Accept All
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={rejectAllChanges}>
                                        Reject All
                                    </Button>
                                </div>
                            </div>
                            <div className="space-y-1 max-h-32 overflow-y-auto">
                                {trackChanges
                                    .filter((c) => !c.accepted && !c.rejected)
                                    .map((change) => (
                                        <div
                                            key={change.id}
                                            className={`flex items-center gap-2 p-2 rounded text-sm ${change.type === "insertion"
                                                    ? "bg-green-500/10 text-green-700"
                                                    : "bg-red-500/10 text-red-700"
                                                }`}
                                        >
                                            <Badge variant="outline" className="text-xs">
                                                {change.type === "insertion" ? "+" : "-"}
                                            </Badge>
                                            <span className="flex-1 truncate">
                                                {change.type === "insertion"
                                                    ? change.content
                                                    : change.originalContent}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {change.author}
                                            </span>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="h-6 w-6 p-0"
                                                onClick={() => acceptChange(change.id)}
                                            >
                                                <Check className="h-3 w-3" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="h-6 w-6 p-0"
                                                onClick={() => rejectChange(change.id)}
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}

                    {/* Editor */}
                    <div
                        ref={editorRef}
                        className="flex-1 overflow-y-auto p-8"
                        contentEditable={isEditing}
                        onMouseUp={handleTextSelection}
                        onKeyUp={handleTextSelection}
                        dangerouslySetInnerHTML={{ __html: content || initialContent }}
                        style={{
                            minHeight: "100%",
                            outline: "none",
                        }}
                    />
                </div>

                {/* Comments Sidebar */}
                {showComments && (
                    <div className="w-80 border-l bg-muted/30 p-4 overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Comments</h3>
                            <Badge variant="secondary">{comments.length}</Badge>
                        </div>
                        <div className="space-y-4">
                            {comments.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-8">
                                    No comments yet. Select text to add a comment.
                                </p>
                            ) : (
                                comments.map((comment) => (
                                    <div
                                        key={comment.id}
                                        className={`p-3 rounded-lg border ${comment.resolved ? "bg-muted/50 opacity-60" : "bg-background"
                                            }`}
                                    >
                                        <div className="flex items-start gap-2">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <User className="h-3 w-3" />
                                                    <span className="text-sm font-medium">{comment.author}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {new Date(comment.timestamp).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-sm">{comment.content}</p>
                                            </div>
                                            {!comment.resolved && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => resolveComment(comment.id)}
                                                >
                                                    <Check className="h-3 w-3" />
                                                </Button>
                                            )}
                                        </div>
                                        {comment.replies.length > 0 && (
                                            <div className="ml-4 mt-2 space-y-2 border-l-2 pl-2">
                                                {comment.replies.map((reply) => (
                                                    <div key={reply.id}>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs font-medium">{reply.author}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {new Date(reply.timestamp).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm">{reply.content}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Inline AI Popup */}
            {showInlineAI && selectedText && (
                <InlineAI
                    selectedText={selectedText}
                    position={inlineAIPosition}
                    onAction={(action, result) => insertAIContent(result, action)}
                    onClose={() => setShowInlineAI(false)}
                />
            )}

            {/* Version Compare Modal */}
            <Dialog open={showVersionCompare} onOpenChange={setShowVersionCompare}>
                <DialogContent className="max-w-6xl max-h-[90vh]">
                    <DialogHeader>
                        <DialogTitle>Compare Versions</DialogTitle>
                    </DialogHeader>
                    <VersionCompare
                        versions={versions}
                        compareFrom={compareVersions.from}
                        compareTo={compareVersions.to}
                        onSelectVersion={(from, to) => {
                            setCompareVersions({ from, to });
                        }}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}
