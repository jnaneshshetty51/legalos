'use client';

import React, { useState } from 'react';
import { type Clause } from '@/lib/clause-library-core';

interface ClauseExportProps {
    clauses: Clause[];
    isOpen: boolean;
    onClose: () => void;
    onExport: (format: ExportFormat, options: ExportOptions) => void;
}

export type ExportFormat = 'docx' | 'pdf' | 'html' | 'markdown' | 'txt' | 'json';

export interface ExportOptions {
    includeComments: boolean;
    includeMetadata: boolean;
    includeVersionHistory: boolean;
    includeCompanyBranding: boolean;
}

const FORMAT_INFO: Record<ExportFormat, { label: string; description: string; icon: string }> = {
    docx: { label: 'Word Document', description: 'Editable document with formatting', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    pdf: { label: 'PDF', description: 'Print-ready format', icon: 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z' },
    html: { label: 'HTML', description: 'Web-ready format', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' },
    markdown: { label: 'Markdown', description: 'Plain text with formatting', icon: 'M4 6h16M4 12h16M4 18h16' },
    txt: { label: 'Plain Text', description: 'Simple text format', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    json: { label: 'JSON', description: 'API-ready format', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' }
};

export function ClauseExport({ clauses, isOpen, onClose, onExport }: ClauseExportProps) {
    const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('docx');
    const [options, setOptions] = useState<ExportOptions>({
        includeComments: false,
        includeMetadata: true,
        includeVersionHistory: false,
        includeCompanyBranding: false
    });
    const [isExporting, setIsExporting] = useState(false);
    const [exportComplete, setExportComplete] = useState(false);

    const handleExport = async () => {
        setIsExporting(true);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        onExport(selectedFormat, options);
        setIsExporting(false);
        setExportComplete(true);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
            <div className="h-full flex items-center justify-center p-4">
                <div className="w-full max-w-lg bg-card rounded-lg border shadow-lg">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b">
                        <div>
                            <h2 className="text-lg font-semibold">Export Clauses</h2>
                            <p className="text-xs text-muted-foreground">
                                {clauses.length} clause{clauses.length !== 1 ? 's' : ''} selected
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6">
                        {!exportComplete ? (
                            <>
                                {/* Format Selection */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Export Format</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {Object.entries(FORMAT_INFO).map(([format, info]) => (
                                            <button
                                                key={format}
                                                onClick={() => setSelectedFormat(format as ExportFormat)}
                                                className={`p-3 rounded-lg border text-left transition-all ${selectedFormat === format
                                                        ? 'bg-primary/5 border-primary/30'
                                                        : 'bg-muted/50 border-transparent hover:border-border'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-2 mb-1">
                                                    <svg className={`w-4 h-4 ${selectedFormat === format ? 'text-primary' : 'text-muted-foreground'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={info.icon} />
                                                    </svg>
                                                    <span className="text-xs font-medium">{info.label}</span>
                                                </div>
                                                <p className="text-[10px] text-muted-foreground">{info.description}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Export Options */}
                                <div className="space-y-3">
                                    <label className="text-sm font-medium">Options</label>
                                    <div className="space-y-2">
                                        {[
                                            { key: 'includeMetadata', label: 'Include metadata', description: 'Category, risk level, usage stats' },
                                            { key: 'includeComments', label: 'Include comments', description: 'Review comments and annotations' },
                                            { key: 'includeVersionHistory', label: 'Include version history', description: 'All previous versions' },
                                            { key: 'includeCompanyBranding', label: 'Include company branding', description: 'Logo and company name' }
                                        ].map(({ key, label, description }) => (
                                            <label
                                                key={key}
                                                className="flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={options[key as keyof ExportOptions]}
                                                    onChange={(e) => setOptions({ ...options, [key]: e.target.checked })}
                                                    className="mt-0.5 rounded border-border text-primary focus:ring-primary/20"
                                                />
                                                <div>
                                                    <span className="text-sm font-medium">{label}</span>
                                                    <p className="text-xs text-muted-foreground">{description}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Export Button */}
                                <button
                                    onClick={handleExport}
                                    disabled={isExporting}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 disabled:opacity-50 transition-colors"
                                >
                                    {isExporting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                            Exporting...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                            </svg>
                                            Export {clauses.length} Clause{clauses.length !== 1 ? 's' : ''}
                                        </>
                                    )}
                                </button>
                            </>
                        ) : (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success/10 flex items-center justify-center">
                                    <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold mb-2">Export Complete!</h3>
                                <p className="text-sm text-muted-foreground mb-6">
                                    Your file has been downloaded.
                                </p>
                                <button
                                    onClick={onClose}
                                    className="px-6 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                                >
                                    Done
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ClauseExport;
