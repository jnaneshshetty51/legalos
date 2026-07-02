// Review Upload Component - Drag & Drop Document Upload
'use client';

import React, { useState, useCallback, useRef } from 'react';
import {
    Upload, FileText, X, CheckCircle, AlertCircle, Loader2,
    File, Image, FileCheck, Sparkles, ChevronRight
} from 'lucide-react';

interface UploadedFile {
    id: string;
    name: string;
    size: number;
    type: string;
    status: 'uploading' | 'processing' | 'ready' | 'error';
    progress: number;
    ocrProgress?: number;
    error?: string;
}

interface ReviewUploadProps {
    onUploadComplete: (file: UploadedFile, reviewId: string) => void;
    onCancel: () => void;
}

const ACCEPTED_FILE_TYPES = {
    'application/pdf': ['.pdf'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    'image/png': ['.png'],
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/tiff': ['.tiff', '.tif']
};

const ALLLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.tiff', '.tif'];

export default function ReviewUpload({ onUploadComplete, onCancel }: ReviewUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [currentProcessing, setCurrentProcessing] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const validateFile = (file: File): { valid: boolean; error?: string } => {
        const extension = '.' + file.name.split('.').pop()?.toLowerCase();

        if (!ALLLOWED_EXTENSIONS.includes(extension)) {
            return { valid: false, error: `File type ${extension} not supported` };
        }

        if (file.size > 50 * 1024 * 1024) { // 50MB limit
            return { valid: false, error: 'File size exceeds 50MB limit' };
        }

        return { valid: true };
    };

    const processFile = async (uploadedFile: UploadedFile) => {
        setCurrentProcessing(uploadedFile.id);

        // Simulate OCR and processing stages
        const stages = [
            { name: 'Uploading', progress: 20, delay: 500 },
            { name: 'Extracting text', progress: 40, delay: 800 },
            { name: 'Running OCR', progress: 60, delay: 1000 },
            { name: 'Analyzing document', progress: 80, delay: 700 },
            { name: 'Generating insights', progress: 100, delay: 500 }
        ];

        for (let i = 0; i < stages.length; i++) {
            await new Promise(resolve => setTimeout(resolve, stages[i].delay));
            setFiles(prev => prev.map(f =>
                f.id === uploadedFile.id
                    ? { ...f, progress: stages[i].progress, status: i === stages.length - 1 ? 'ready' : 'processing' }
                    : f
            ));
        }

        setCurrentProcessing(null);
        onUploadComplete(uploadedFile, `review-${Date.now()}`);
    };

    const handleFiles = useCallback((newFiles: File[]) => {
        const validFiles: UploadedFile[] = [];

        for (const file of newFiles) {
            const validation = validateFile(file);
            const newFile: UploadedFile = {
                id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
                name: file.name,
                size: file.size,
                type: file.type,
                status: 'uploading',
                progress: 0
            };

            if (validation.valid) {
                validFiles.push(newFile);
            } else {
                setFiles(prev => [...prev, { ...newFile, status: 'error', error: validation.error }]);
            }
        }

        setFiles(prev => [...prev, ...validFiles]);

        // Process each valid file
        validFiles.forEach(file => {
            processFile(file);
        });
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const droppedFiles = Array.from(e.dataTransfer.files);
        handleFiles(droppedFiles);
    }, [handleFiles]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files);
            handleFiles(selectedFiles);
        }
    };

    const removeFile = (fileId: string) => {
        setFiles(prev => prev.filter(f => f.id !== fileId));
    };

    const getFileIcon = (type: string) => {
        if (type.startsWith('image/')) return Image;
        if (type === 'application/pdf') return FileText;
        return File;
    };

    const FileIcon = currentProcessing ? Loader2 : (files.length > 0 ? CheckCircle : Upload);

    return (
        <>
            <style>{`
        .review-upload-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
          padding: 32px;
          max-width: 800px;
          margin: 0 auto;
        }

        .review-upload-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .review-upload-title {
          font-size: 20px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .review-upload-close {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #666;
          transition: all 0.2s;
        }

        .review-upload-close:hover {
          background: #f5f5f5;
          color: #333;
        }

        .review-upload-dropzone {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          padding: 48px 32px;
          border: 2px dashed #e0e0e0;
          border-radius: 16px;
          background: ${isDragging ? '#f8f9ff' : '#fafafa'};
          transition: all 0.2s;
          cursor: pointer;
        }

        .review-upload-dropzone:hover,
        .review-upload-dropzone.dragging {
          border-color: #6366f1;
          background: #f8f9ff;
        }

        .review-upload-dropzone.dragging {
          transform: scale(1.01);
        }

        .review-upload-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 64px;
          height: 64px;
          border-radius: 16px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
        }

        .review-upload-dropzone.dragging .review-upload-icon {
          animation: pulse 1s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        .review-upload-text {
          text-align: center;
        }

        .review-upload-text h3 {
          font-size: 16px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 4px 0;
        }

        .review-upload-text p {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .review-upload-browse {
          color: #6366f1;
          font-weight: 500;
          cursor: pointer;
        }

        .review-upload-browse:hover {
          text-decoration: underline;
        }

        .review-upload-formats {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .review-upload-format {
          padding: 4px 10px;
          border-radius: 6px;
          background: #f0f0f0;
          font-size: 12px;
          color: #666;
          font-weight: 500;
        }

        .review-upload-files {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .review-upload-file {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          background: white;
        }

        .review-upload-file.error {
          border-color: #fee2e2;
          background: #fefafafa;
        }

        .review-upload-file.ready {
          border-color: #dcfce7;
          background: #faffff;
        }

        .review-upload-file-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: #f5f5f5;
          color: #6366f1;
          flex-shrink: 0;
        }

        .review-upload-file.error .review-upload-file-icon {
          background: #fee2e2;
          color: #dc2626;
        }

        .review-upload-file.ready .review-upload-file-icon {
          background: #dcfce7;
          color: #16a34a;
        }

        .review-upload-file-info {
          flex: 1;
          min-width: 0;
        }

        .review-upload-file-name {
          font-size: 14px;
          font-weight: 500;
          color: #1a1a1a;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .review-upload-file-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 4px;
        }

        .review-upload-file-size {
          font-size: 12px;
          color: #666;
        }

        .review-upload-file-status {
          font-size: 12px;
          color: #6366f1;
          font-weight: 500;
        }

        .review-upload-file.error .review-upload-file-status {
          color: #dc2626;
        }

        .review-upload-file.ready .review-upload-file-status {
          color: #16a34a;
        }

        .review-upload-progress {
          height: 4px;
          background: #e0e0e0;
          border-radius: 2px;
          margin-top: 8px;
          overflow: hidden;
        }

        .review-upload-progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%);
          border-radius: 2px;
          transition: width 0.3s ease;
        }

        .review-upload-file.error .review-upload-progress-bar {
          background: #dc2626;
        }

        .review-upload-file.ready .review-upload-progress-bar {
          background: #16a34a;
        }

        .review-upload-remove {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #999;
          flex-shrink: 0;
        }

        .review-upload-remove:hover {
          background: #f5f5f5;
          color: #666;
        }

        .review-upload-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding-top: 16px;
          border-top: 1px solid #e0e0e0;
        }

        .review-upload-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .review-upload-btn-secondary {
          background: white;
          border: 1px solid #e0e0e0;
          color: #333;
        }

        .review-upload-btn-secondary:hover {
          background: #f5f5f5;
        }

        .review-upload-btn-primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          color: white;
        }

        .review-upload-btn-primary:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .review-upload-btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .review-upload-tips {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 16px;
          background: #f8f9ff;
          border-radius: 12px;
        }

        .review-upload-tips-title {
          font-size: 13px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .review-upload-tips-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .review-upload-tip {
          font-size: 12px;
          color: #666;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .review-upload-tip svg {
          color: #6366f1;
          flex-shrink: 0;
        }
      `}</style>

            <div className="review-upload-container">
                <div className="review-upload-header">
                    <h2 className="review-upload-title">Upload Document for AI Review</h2>
                    <button className="review-upload-close" onClick={onCancel}>
                        <X size={18} />
                    </button>
                </div>

                <div
                    className={`review-upload-dropzone ${isDragging ? 'dragging' : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <div className="review-upload-icon">
                        <FileIcon size={28} className={currentProcessing ? 'animate-spin' : ''} />
                    </div>
                    <div className="review-upload-text">
                        <h3>Drag & drop your document here</h3>
                        <p>or <span className="review-upload-browse">browse files</span></p>
                    </div>
                    <div className="review-upload-formats">
                        <span className="review-upload-format">PDF</span>
                        <span className="review-upload-format">DOCX</span>
                        <span className="review-upload-format">DOC</span>
                        <span className="review-upload-format">PNG</span>
                        <span className="review-upload-format">JPEG</span>
                        <span className="review-upload-format">TIFF</span>
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept={ALLLOWED_EXTENSIONS.join(',')}
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                    />
                </div>

                {files.length > 0 && (
                    <div className="review-upload-files">
                        {files.map(file => {
                            const IconComponent = getFileIcon(file.type);
                            return (
                                <div key={file.id} className={`review-upload-file ${file.status}`}>
                                    <div className="review-upload-file-icon">
                                        {file.status === 'error' ? (
                                            <AlertCircle size={20} />
                                        ) : file.status === 'ready' ? (
                                            <CheckCircle size={20} />
                                        ) : (
                                            <IconComponent size={20} />
                                        )}
                                    </div>
                                    <div className="review-upload-file-info">
                                        <div className="review-upload-file-name">{file.name}</div>
                                        <div className="review-upload-file-meta">
                                            <span className="review-upload-file-size">{formatFileSize(file.size)}</span>
                                            {file.status === 'uploading' && (
                                                <span className="review-upload-file-status">Uploading...</span>
                                            )}
                                            {file.status === 'processing' && (
                                                <span className="review-upload-file-status">Analyzing with AI...</span>
                                            )}
                                            {file.status === 'ready' && (
                                                <span className="review-upload-file-status">Ready for review</span>
                                            )}
                                            {file.status === 'error' && (
                                                <span className="review-upload-file-status">{file.error}</span>
                                            )}
                                        </div>
                                        {file.status !== 'error' && (
                                            <div className="review-upload-progress">
                                                <div
                                                    className="review-upload-progress-bar"
                                                    style={{ width: `${file.progress}%` }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                    <button className="review-upload-remove" onClick={() => removeFile(file.id)}>
                                        <X size={16} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}

                <div className="review-upload-tips">
                    <div className="review-upload-tips-title">
                        <Sparkles size={14} />
                        AI Review Tips
                    </div>
                    <div className="review-upload-tips-list">
                        <div className="review-upload-tip">
                            <ChevronRight size={12} />
                            Upload clearly scanned documents for best OCR accuracy
                        </div>
                        <div className="review-upload-tip">
                            <ChevronRight size={12} />
                            Include all pages of the agreement for comprehensive analysis
                        </div>
                        <div className="review-upload-tip">
                            <ChevronRight size={12} />
                            The AI will identify risks, missing clauses, and suggest improvements
                        </div>
                    </div>
                </div>

                <div className="review-upload-actions">
                    <button className="review-upload-btn review-upload-btn-secondary" onClick={onCancel}>
                        Cancel
                    </button>
                    <button
                        className="review-upload-btn review-upload-btn-primary"
                        disabled={files.length === 0 || files.some(f => f.status !== 'ready')}
                    >
                        {currentProcessing ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <FileCheck size={16} />
                                Start Review
                            </>
                        )}
                    </button>
                </div>
            </div>
        </>
    );
}
