"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
    Send,
    Paperclip,
    Mic,
    Sparkles,
    X,
    FileText,
    Image,
    File,
    Upload,
    Loader2,
    FileIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AIActionBar } from "./AIActionBar";
import { AIActionMode } from "@/lib/mock-data";

export interface UploadedFile {
    id: string;
    name: string;
    type: string;
    size: number;
    file: File;
    progress: number;
    error?: string;
}

interface ChatInputProps {
    value: string;
    onChange: (value: string) => void;
    onSend: () => void;
    onSuggestionClick: (suggestion: string) => void;
    selectedActionMode: AIActionMode;
    onActionModeChange: (mode: AIActionMode) => void;
    isLoading: boolean;
    uploadedFiles?: UploadedFile[];
    onFilesChange?: (files: UploadedFile[]) => void;
    onRemoveFile?: (fileId: string) => void;
}

const ALLOWED_FILE_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
];

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".txt"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 5;

const SUGGESTED_PROMPTS = [
    { text: "Review my employment agreement", category: "Employment" },
    { text: "What GST applies to SaaS?", category: "GST" },
    { text: "Draft an NDA for a new vendor", category: "Draft" },
    { text: "Explain the liability clause", category: "Explain" },
    { text: "What's due before 15 July?", category: "Compliance" },
];

const DOCUMENT_SUGGESTIONS = [
    { label: "Summarize", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { label: "Review", icon: <FileText className="w-3.5 h-3.5" /> },
    { label: "Explain", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { label: "Compare", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { label: "Find Risks", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { label: "Generate Reply", icon: <Sparkles className="w-3.5 h-3.5" /> },
];

// Legal Question Templates
const LEGAL_QUESTION_TEMPLATES = [
    { label: "What does this clause mean?", query: "Explain this clause in simple terms:" },
    { label: "Is this compliant?", query: "Is this compliant with Indian law? Check against:" },
    { label: "What are the risks?", query: "What are the legal risks in this document?" },
    { label: "Suggest improvements", query: "Suggest improvements to make this more protective:" },
    { label: "Compare with standard terms", query: "Compare this with standard Indian contract terms:" },
];

function generateId(): string {
    return `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileExtension(filename: string): string {
    return filename.slice(((filename.lastIndexOf(".") - 1) >>> 0) + 2).toLowerCase();
}

function isValidFileType(file: File): boolean {
    const ext = "." + getFileExtension(file.name);
    return ALLOWED_EXTENSIONS.includes(ext.toLowerCase()) || ALLOWED_FILE_TYPES.includes(file.type);
}

export function ChatInput({
    value,
    onChange,
    onSend,
    onSuggestionClick,
    selectedActionMode,
    onActionModeChange,
    isLoading,
    uploadedFiles = [],
    onFilesChange,
    onRemoveFile,
}: ChatInputProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [showFilePicker, setShowFilePicker] = useState(false);
    const [showLegalTemplates, setShowLegalTemplates] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [value]);

    // Simulate file upload progress
    const simulateUpload = useCallback((fileId: string) => {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 30;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                if (onFilesChange) {
                    onFilesChange(
                        uploadedFiles.map((f) =>
                            f.id === fileId ? { ...f, progress: 100 } : f
                        )
                    );
                }
            } else {
                if (onFilesChange) {
                    onFilesChange(
                        uploadedFiles.map((f) =>
                            f.id === fileId ? { ...f, progress } : f
                        )
                    );
                }
            }
        }, 200);
    }, [uploadedFiles, onFilesChange]);

    const handleFileValidation = useCallback((files: FileList | File[]): UploadedFile[] => {
        const newFiles: UploadedFile[] = [];
        const fileArray = Array.from(files);

        // Check max files limit
        if (uploadedFiles.length + fileArray.length > MAX_FILES) {
            alert(`Maximum ${MAX_FILES} files allowed`);
            return [];
        }

        for (const file of fileArray) {
            const ext = "." + getFileExtension(file.name);

            // Validate file type
            if (!isValidFileType(file)) {
                newFiles.push({
                    id: generateId(),
                    name: file.name,
                    type: file.type || ext,
                    size: file.size,
                    file,
                    progress: 0,
                    error: `Invalid file type. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`,
                });
                continue;
            }

            // Validate file size
            if (file.size > MAX_FILE_SIZE) {
                newFiles.push({
                    id: generateId(),
                    name: file.name,
                    type: file.type || ext,
                    size: file.size,
                    file,
                    progress: 0,
                    error: `File too large. Maximum size: ${formatFileSize(MAX_FILE_SIZE)}`,
                });
                continue;
            }

            // Valid file
            const uploadedFile: UploadedFile = {
                id: generateId(),
                name: file.name,
                type: file.type || ext,
                size: file.size,
                file,
                progress: 0,
            };
            newFiles.push(uploadedFile);
        }

        return newFiles;
    }, [uploadedFiles.length]);

    const handleFilesAdded = useCallback((files: FileList | File[]) => {
        const validatedFiles = handleFileValidation(files);
        if (validatedFiles.length > 0 && onFilesChange) {
            const allFiles = [...uploadedFiles, ...validatedFiles];
            onFilesChange(allFiles);

            // Start upload simulation for valid files
            validatedFiles.forEach((f) => {
                if (!f.error) {
                    simulateUpload(f.id);
                }
            });
        }
        setShowFilePicker(false);
    }, [handleFileValidation, onFilesChange, uploadedFiles, simulateUpload]);

    const handleRemoveFile = useCallback((fileId: string) => {
        if (onRemoveFile) {
            onRemoveFile(fileId);
        } else if (onFilesChange) {
            onFilesChange(uploadedFiles.filter((f) => f.id !== fileId));
        }
    }, [onFilesChange, onRemoveFile, uploadedFiles]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSend();
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files.length > 0) {
            handleFilesAdded(e.dataTransfer.files);
        }
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFilesAdded(e.target.files);
        }
    };

    const handleLegalTemplateClick = (template: { query: string }) => {
        onChange(template.query + " ");
        setShowLegalTemplates(false);
        inputRef?.current?.focus();
    };

    const getFileIcon = (type: string, name: string) => {
        const ext = getFileExtension(name);
        if (ext === "pdf") return <FileText className="w-4 h-4 text-red-500" />;
        if (ext === "doc" || ext === "docx") return <FileIcon className="w-4 h-4 text-blue-500" />;
        if (type.includes("image")) return <Image className="w-4 h-4 text-blue-500" />;
        return <File className="w-4 h-4 text-muted-foreground" />;
    };

    const inputRef = useRef<HTMLTextAreaElement>(null);

    return (
        <div className="p-4 border-t border-border bg-background shrink-0">
            {/* Document Upload Area */}
            {uploadedFiles.length > 0 && (
                <div className="mb-3 flex flex-col gap-2">
                    {uploadedFiles.map((file) => (
                        <div
                            key={file.id}
                            className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl border border-border"
                        >
                            <div className="p-2 bg-background rounded-lg">
                                {getFileIcon(file.type, file.name)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">
                                    {file.name}
                                </p>
                                <div className="flex items-center gap-2">
                                    <p className="text-xs text-muted-foreground">
                                        {formatFileSize(file.size)}
                                    </p>
                                    {file.progress < 100 && !file.error && (
                                        <div className="flex items-center gap-1">
                                            <div className="w-16 h-1 bg-background rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary transition-all"
                                                    style={{ width: `${file.progress}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-muted-foreground">
                                                {Math.round(file.progress)}%
                                            </span>
                                        </div>
                                    )}
                                    {file.error && (
                                        <span className="text-xs text-destructive">{file.error}</span>
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={() => handleRemoveFile(file.id)}
                                className="p-1 rounded-lg hover:bg-muted transition-colors"
                            >
                                <X className="w-4 h-4 text-muted-foreground" />
                            </button>
                        </div>
                    ))}

                    {/* Quick document actions */}
                    <div className="flex items-center gap-1 flex-wrap">
                        {DOCUMENT_SUGGESTIONS.slice(0, 3).map((suggestion) => (
                            <button
                                key={suggestion.label}
                                onClick={() => onSuggestionClick(suggestion.label.toLowerCase() + " this document")}
                                className="px-2 py-1 text-xs bg-background rounded-lg border border-border hover:bg-muted transition-colors flex items-center gap-1"
                            >
                                {suggestion.icon}
                                {suggestion.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Legal Question Templates */}
            {showLegalTemplates && (
                <div className="mb-3 p-3 bg-muted/50 rounded-xl border border-border">
                    <p className="text-xs text-muted-foreground font-medium mb-2">Legal Question Templates</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {LEGAL_QUESTION_TEMPLATES.map((template) => (
                            <button
                                key={template.label}
                                onClick={() => handleLegalTemplateClick(template)}
                                className="px-3 py-2 text-xs bg-background rounded-lg border border-border hover:bg-muted hover:border-primary/30 transition-colors text-left"
                            >
                                {template.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Action Bar */}
            <div className="mb-3">
                <AIActionBar
                    selectedMode={selectedActionMode}
                    onModeChange={onActionModeChange}
                />
            </div>

            {/* Input Area */}
            <div
                className={cn(
                    "relative rounded-2xl border border-input bg-background transition-all",
                    isDragging && "border-primary ring-2 ring-primary/20",
                    value && "ring-1 ring-ring/50"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <textarea
                    ref={inputRef}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask LegalOS anything... Type / for commands"
                    className="w-full resize-none rounded-2xl bg-transparent px-4 py-3 pr-32 text-sm placeholder:text-muted-foreground focus:outline-none"
                    rows={1}
                />

                {/* Input Actions */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                        onClick={() => setShowFilePicker(!showFilePicker)}
                        className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title="Attach file (PDF, DOC, DOCX, TXT up to 10MB)"
                    >
                        <Paperclip className="w-4 h-4" />
                    </button>
                    <button
                        className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title="Voice input"
                    >
                        <Mic className="w-4 h-4" />
                    </button>
                    <button
                        onClick={onSend}
                        disabled={!value.trim() || isLoading}
                        className={cn(
                            "p-2 rounded-lg transition-all",
                            value.trim()
                                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                : "bg-muted text-muted-foreground cursor-not-allowed"
                        )}
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Send className="w-4 h-4" />
                        )}
                    </button>
                </div>

                {/* File Picker Dropdown */}
                {showFilePicker && (
                    <div className="absolute bottom-full right-0 mb-2 w-72 p-3 bg-background rounded-xl border border-border shadow-lg">
                        <p className="text-xs text-muted-foreground font-medium mb-2">
                            Attach Files (Max {MAX_FILES}, {formatFileSize(MAX_FILE_SIZE)} each)
                        </p>
                        <div className="space-y-2">
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept={ALLOWED_EXTENSIONS.join(",")}
                                onChange={handleFileInputChange}
                                className="hidden"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full p-3 border-2 border-dashed border-border rounded-lg hover:border-primary/50 hover:bg-muted/50 transition-colors flex flex-col items-center gap-2"
                            >
                                <Upload className="w-5 h-5 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                    Click to upload or drag & drop
                                </span>
                            </button>
                            <div className="text-xs text-muted-foreground">
                                <p>Supported: PDF, DOC, DOCX, TXT</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Suggested Prompts */}
            {!value && uploadedFiles.length === 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {SUGGESTED_PROMPTS.map((prompt, index) => (
                        <button
                            key={index}
                            onClick={() => onSuggestionClick(prompt.text)}
                            className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            {prompt.text}
                        </button>
                    ))}
                </div>
            )}

            {/* Drag and Drop Hint */}
            {isDragging && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-2xl border-2 border-dashed border-primary z-10">
                    <div className="flex flex-col items-center gap-2 text-primary">
                        <Upload className="w-8 h-8" />
                        <span className="text-sm font-medium">Drop file to upload</span>
                    </div>
                </div>
            )}

            <p className="text-xs text-muted-foreground mt-2 text-center">
                AI responses are for informational purposes only and do not constitute legal advice.
            </p>
        </div>
    );
}
