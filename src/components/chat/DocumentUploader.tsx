"use client";

import React, { useState, useCallback, useRef } from "react";
import {
    Upload,
    X,
    FileText,
    FileIcon,
    CheckCircle,
    AlertCircle,
    Loader2,
    File,
    Image,
    Trash2,
    ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface UploadingFile {
    id: string;
    name: string;
    type: string;
    size: number;
    progress: number;
    status: "uploading" | "complete" | "error";
    error?: string;
    file?: File;
}

interface DocumentUploaderProps {
    onUpload: (files: UploadingFile[]) => void;
    onRemove?: (fileId: string) => void;
    maxFiles?: number;
    maxSize?: number; // in bytes
    acceptedTypes?: string[];
    showPreview?: boolean;
    compact?: boolean;
}

const DEFAULT_ALLOWED_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
];

const DEFAULT_ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".txt"];

function generateId(): string {
    return `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileExtension(filename: string): string {
    return filename.slice(((filename.lastIndexOf(".") - 1) >>> 0) + 2).toLowerCase();
}

function getFileIcon(filename: string, className?: string) {
    const ext = getFileExtension(filename);
    if (ext === "pdf") return <FileText className={cn("w-5 h-5 text-red-500", className)} />;
    if (ext === "doc" || ext === "docx") return <FileIcon className={cn("w-5 h-5 text-blue-500", className)} />;
    if (ext === "jpg" || ext === "jpeg" || ext === "png") return <Image className={cn("w-5 h-5 text-green-500", className)} />;
    return <File className={cn("w-5 h-5 text-muted-foreground", className)} />;
}

export function DocumentUploader({
    onUpload,
    onRemove,
    maxFiles = 5,
    maxSize = 10 * 1024 * 1024, // 10MB
    acceptedTypes = DEFAULT_ALLOWED_EXTENSIONS,
    showPreview = true,
    compact = false,
}: DocumentUploaderProps) {
    const [files, setFiles] = useState<UploadingFile[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const validateFile = useCallback((file: File): string | null => {
        const ext = "." + getFileExtension(file.name);

        // Check extension
        if (!acceptedTypes.includes(ext.toLowerCase())) {
            return `Invalid file type. Allowed: ${acceptedTypes.join(", ")}`;
        }

        // Check size
        if (file.size > maxSize) {
            return `File too large. Maximum size: ${formatFileSize(maxSize)}`;
        }

        return null;
    }, [acceptedTypes, maxSize]);

    const handleFiles = useCallback((newFiles: FileList | File[]) => {
        setError(null);
        const fileArray = Array.from(newFiles);

        // Check max files
        if (files.length + fileArray.length > maxFiles) {
            setError(`Maximum ${maxFiles} files allowed`);
            return;
        }

        const uploadingFiles: UploadingFile[] = [];

        for (const file of fileArray) {
            const validationError = validateFile(file);

            uploadingFiles.push({
                id: generateId(),
                name: file.name,
                type: file.type || "." + getFileExtension(file.name),
                size: file.size,
                progress: validationError ? 0 : 10, // Start at 10% if valid
                status: validationError ? "error" : "uploading",
                error: validationError || undefined,
                file,
            });
        }

        const updatedFiles = [...files, ...uploadingFiles];
        setFiles(updatedFiles);
        onUpload(updatedFiles);

        // Simulate upload progress for valid files
        uploadingFiles.forEach((uploadingFile) => {
            if (uploadingFile.status !== "error") {
                simulateUpload(uploadingFile.id);
            }
        });
    }, [files, maxFiles, validateFile, onUpload]);

    const simulateUpload = useCallback((fileId: string) => {
        let progress = 10;
        const interval = setInterval(() => {
            progress += Math.random() * 20;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                setFiles((prev) =>
                    prev.map((f) =>
                        f.id === fileId ? { ...f, progress: 100, status: "complete" } : f
                    )
                );
            } else {
                setFiles((prev) =>
                    prev.map((f) =>
                        f.id === fileId ? { ...f, progress } : f
                    )
                );
            }
        }, 300);
    }, []);

    const handleRemove = useCallback((fileId: string) => {
        const updatedFiles = files.filter((f) => f.id !== fileId);
        setFiles(updatedFiles);
        onRemove?.(fileId);
        if (updatedFiles.length === 0) {
            setError(null);
        }
    }, [files, onRemove]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files);
        }
    }, [handleFiles]);

    const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFiles(e.target.files);
        }
    }, [handleFiles]);

    if (compact) {
        return (
            <div className="space-y-2">
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept={acceptedTypes.join(",")}
                    onChange={handleFileInputChange}
                    className="hidden"
                />
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-3 py-2 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
                >
                    <Upload className="w-4 h-4" />
                    <span>Attach Files</span>
                </button>
                {files.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {files.map((file) => (
                            <div
                                key={file.id}
                                className="flex items-center gap-2 px-2 py-1 bg-background rounded border"
                            >
                                {getFileIcon(file.name, "w-4 h-4")}
                                <span className="text-xs truncate max-w-[100px]">{file.name}</span>
                                <button
                                    onClick={() => handleRemove(file.id)}
                                    className="p-0.5 hover:bg-muted rounded"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Drop Zone */}
            <div
                className={cn(
                    "relative border-2 border-dashed rounded-xl p-6 transition-colors",
                    isDragging
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50",
                    error && "border-destructive"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept={acceptedTypes.join(",")}
                    onChange={handleFileInputChange}
                    className="hidden"
                />

                <div className="flex flex-col items-center text-center">
                    <div className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center mb-3",
                        isDragging ? "bg-primary/10" : "bg-muted"
                    )}>
                        {isDragging ? (
                            <Upload className="w-6 h-6 text-primary" />
                        ) : (
                            <Upload className="w-6 h-6 text-muted-foreground" />
                        )}
                    </div>

                    <p className="text-sm font-medium text-foreground mb-1">
                        {isDragging ? "Drop files here" : "Drag & drop files here"}
                    </p>
                    <p className="text-xs text-muted-foreground mb-3">
                        or click to browse
                    </p>

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    >
                        Choose Files
                    </button>

                    <p className="text-xs text-muted-foreground mt-3">
                        {acceptedTypes.join(", ")} • Max {formatFileSize(maxSize)} per file • Up to {maxFiles} files
                    </p>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {/* File List */}
            {showPreview && files.length > 0 && (
                <div className="space-y-2">
                    <p className="text-xs text-muted-foreground font-medium">
                        Uploaded Files ({files.length}/{maxFiles})
                    </p>
                    <div className="space-y-2">
                        {files.map((file) => (
                            <div
                                key={file.id}
                                className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border"
                            >
                                <div className="shrink-0">
                                    {getFileIcon(file.name)}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-foreground truncate">
                                        {file.name}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <p className="text-xs text-muted-foreground">
                                            {formatFileSize(file.size)}
                                        </p>

                                        {file.status === "uploading" && (
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-20 h-1 bg-background rounded-full overflow-hidden">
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

                                        {file.status === "complete" && (
                                            <span className="flex items-center gap-1 text-xs text-green-600">
                                                <CheckCircle className="w-3 h-3" />
                                                Uploaded
                                            </span>
                                        )}

                                        {file.status === "error" && (
                                            <span className="flex items-center gap-1 text-xs text-destructive">
                                                <AlertCircle className="w-3 h-3" />
                                                {file.error}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                    {file.status === "complete" && (
                                        <button
                                            onClick={() => {
                                                /* View file */
                                            }}
                                            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                                            title="View"
                                        >
                                            <ExternalLink className="w-4 h-4 text-muted-foreground" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleRemove(file.id)}
                                        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                                        title="Remove"
                                    >
                                        <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
