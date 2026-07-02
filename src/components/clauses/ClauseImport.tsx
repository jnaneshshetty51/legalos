'use client';

import React, { useState, useCallback } from 'react';
import { type ClauseCategory } from '@/lib/clause-library-core';

interface ClauseImportProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (clauses: ImportedClause[]) => void;
}

export interface ImportedClause {
    title: string;
    content: string;
    detectedCategory: ClauseCategory;
    confidence: number;
}

type ImportStep = 'upload' | 'preview' | 'categorize' | 'complete';

const CATEGORIES: ClauseCategory[] = [
    'Employment', 'Commercial', 'Corporate', 'Technology', 'Finance',
    'Vendor', 'Real Estate', 'Compliance', 'Privacy', 'Litigation', 'Intellectual Property'
];

export function ClauseImport({ isOpen, onClose, onImport }: ClauseImportProps) {
    const [step, setStep] = useState<ImportStep>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [importedClauses, setImportedClauses] = useState<ImportedClause[]>([]);
    const [bulkText, setBulkText] = useState('');
    const [selectedFormat, setSelectedFormat] = useState<'docx' | 'pdf' | 'txt' | 'markdown'>('txt');

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setSelectedFormat(selectedFile.name.endsWith('.docx') ? 'docx' :
                selectedFile.name.endsWith('.pdf') ? 'pdf' :
                    selectedFile.name.endsWith('.md') ? 'markdown' : 'txt');
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            setFile(droppedFile);
        }
    }, []);

    const handleProcess = async () => {
        setIsProcessing(true);

        // Simulate AI processing
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Mock imported clauses
        const mockClauses: ImportedClause[] = [
            {
                title: 'Confidentiality',
                content: 'The Receiving Party agrees to hold in confidence all Confidential Information...',
                detectedCategory: 'Commercial',
                confidence: 0.92
            },
            {
                title: 'Termination',
                content: 'Either party may terminate this Agreement upon thirty (30) days written notice...',
                detectedCategory: 'Commercial',
                confidence: 0.88
            },
            {
                title: 'Payment Terms',
                content: 'Client shall pay all invoices within thirty (30) days of receipt...',
                detectedCategory: 'Finance',
                confidence: 0.85
            }
        ];

        setImportedClauses(mockClauses);
        setStep('preview');
        setIsProcessing(false);
    };

    const handleBulkTextProcess = async () => {
        if (!bulkText.trim()) return;

        setIsProcessing(true);
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Mock parsing from bulk text
        const mockClauses: ImportedClause[] = [
            {
                title: 'Clause 1 - Confidentiality',
                content: bulkText.split('\n\n')[0] || bulkText,
                detectedCategory: 'Commercial',
                confidence: 0.90
            }
        ];

        setImportedClauses(mockClauses);
        setStep('preview');
        setIsProcessing(false);
    };

    const handleCategoryChange = (index: number, category: ClauseCategory) => {
        const updated = [...importedClauses];
        updated[index].detectedCategory = category;
        setImportedClauses(updated);
    };

    const handleFinalImport = () => {
        onImport(importedClauses);
        setStep('complete');
    };

    const handleReset = () => {
        setStep('upload');
        setFile(null);
        setBulkText('');
        setImportedClauses([]);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
            <div className="h-full flex items-center justify-center p-4">
                <div className="w-full max-w-2xl bg-card rounded-lg border shadow-lg">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b">
                        <div>
                            <h2 className="text-lg font-semibold">Import Clauses</h2>
                            <p className="text-xs text-muted-foreground">
                                {step === 'upload' && 'Upload documents to extract clauses'}
                                {step === 'preview' && 'Review extracted clauses'}
                                {step === 'categorize' && 'Categorize and confirm'}
                                {step === 'complete' && 'Import complete'}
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
                    <div className="p-6">
                        {/* Step 1: Upload */}
                        {step === 'upload' && (
                            <div className="space-y-6">
                                {/* Format Selection */}
                                <div className="flex gap-2">
                                    {(['docx', 'pdf', 'txt', 'markdown'] as const).map((format) => (
                                        <button
                                            key={format}
                                            onClick={() => setSelectedFormat(format)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${selectedFormat === format
                                                    ? 'bg-primary/10 text-primary border border-primary/20'
                                                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                                }`}
                                        >
                                            {format.toUpperCase()}
                                        </button>
                                    ))}
                                </div>

                                {/* Drop Zone */}
                                <div
                                    onDrop={handleDrop}
                                    onDragOver={(e) => e.preventDefault()}
                                    className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors"
                                >
                                    <input
                                        type="file"
                                        accept=".docx,.pdf,.txt,.md"
                                        onChange={handleFileSelect}
                                        className="hidden"
                                        id="file-upload"
                                    />
                                    <label htmlFor="file-upload" className="cursor-pointer">
                                        <svg className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        <p className="text-sm text-muted-foreground mb-1">
                                            Drag and drop your {selectedFormat.toUpperCase()} file here
                                        </p>
                                        <p className="text-xs text-muted-foreground/70">
                                            or click to browse
                                        </p>
                                    </label>
                                    {file && (
                                        <div className="mt-4 p-2 rounded bg-muted inline-flex items-center gap-2">
                                            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <span className="text-xs font-medium">{file.name}</span>
                                        </div>
                                    )}
                                </div>

                                {/* OR Divider */}
                                <div className="flex items-center gap-4">
                                    <div className="flex-1 h-px bg-border" />
                                    <span className="text-xs text-muted-foreground">OR</span>
                                    <div className="flex-1 h-px bg-border" />
                                </div>

                                {/* Bulk Text Import */}
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-muted-foreground">
                                        Paste text to extract clauses
                                    </label>
                                    <textarea
                                        value={bulkText}
                                        onChange={(e) => setBulkText(e.target.value)}
                                        placeholder="Paste your contract text here... AI will detect and extract individual clauses."
                                        className="w-full h-32 p-3 rounded-lg border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    />
                                </div>

                                {/* Process Button */}
                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={onClose}
                                        className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={file ? handleProcess : handleBulkTextProcess}
                                        disabled={isProcessing || (!file && !bulkText.trim())}
                                        className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                                    >
                                        {isProcessing ? (
                                            <span className="flex items-center gap-2">
                                                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                                Processing...
                                            </span>
                                        ) : (
                                            'Extract Clauses'
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Preview */}
                        {step === 'preview' && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Found {importedClauses.length} clauses
                                </div>

                                <div className="space-y-3 max-h-80 overflow-y-auto">
                                    {importedClauses.map((clause, idx) => (
                                        <div key={idx} className="p-3 rounded-lg border bg-muted/50">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-sm font-medium truncate">{clause.title}</h4>
                                                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{clause.content}</p>
                                                </div>
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-success/10 text-success">
                                                    {Math.round(clause.confidence * 100)}%
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <button
                                        onClick={handleReset}
                                        className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
                                    >
                                        Import More
                                    </button>
                                    <button
                                        onClick={() => setStep('categorize')}
                                        className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                                    >
                                        Continue
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Categorize */}
                        {step === 'categorize' && (
                            <div className="space-y-4">
                                <p className="text-sm text-muted-foreground">
                                    Review and adjust the detected categories for each clause.
                                </p>

                                <div className="space-y-3 max-h-96 overflow-y-auto">
                                    {importedClauses.map((clause, idx) => (
                                        <div key={idx} className="p-3 rounded-lg border">
                                            <div className="flex items-start justify-between gap-2 mb-2">
                                                <h4 className="text-sm font-medium">{clause.title}</h4>
                                            </div>
                                            <select
                                                value={clause.detectedCategory}
                                                onChange={(e) => handleCategoryChange(idx, e.target.value as ClauseCategory)}
                                                className="w-full p-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                            >
                                                {CATEGORIES.map((cat) => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <button
                                        onClick={() => setStep('preview')}
                                        className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={handleFinalImport}
                                        className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                                    >
                                        Import {importedClauses.length} Clauses
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 4: Complete */}
                        {step === 'complete' && (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success/10 flex items-center justify-center">
                                    <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold mb-2">Import Successful!</h3>
                                <p className="text-sm text-muted-foreground mb-6">
                                    {importedClauses.length} clauses have been imported to your library.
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

export default ClauseImport;
