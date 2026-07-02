'use client';

import React, { useState, useMemo } from 'react';
import { type ClauseVersion } from '@/lib/clause-library-core';

interface ClauseCompareProps {
    version1: ClauseVersion;
    version2: ClauseVersion;
    onClose?: () => void;
}

interface DiffLine {
    type: 'unchanged' | 'added' | 'removed' | 'changed';
    content: string;
    lineNumber?: { old?: number; new?: number };
}

export function ClauseCompare({ version1, version2, onClose }: ClauseCompareProps) {
    const [viewMode, setViewMode] = useState<'split' | 'unified'>('split');
    const [showLineNumbers, setShowLineNumbers] = useState(true);

    const { oldLines, newLines } = useMemo(() => {
        const oldText = version1.content;
        const newText = version2.content;

        const oldLineArray = oldText.split('\n');
        const newLineArray = newText.split('\n');

        return { oldLines: oldLineArray, newLines: newLineArray };
    }, [version1.content, version2.content]);

    const { diffLines, stats } = useMemo(() => {
        const diff: DiffLine[] = [];
        let added = 0;
        let removed = 0;
        let unchanged = 0;

        // Simple line-by-line diff algorithm
        const maxLen = Math.max(oldLines.length, newLines.length);

        for (let i = 0; i < maxLen; i++) {
            const oldLine = oldLines[i];
            const newLine = newLines[i];

            if (oldLine === undefined && newLine !== undefined) {
                diff.push({ type: 'added', content: newLine, lineNumber: { new: i + 1 } });
                added++;
            } else if (oldLine !== undefined && newLine === undefined) {
                diff.push({ type: 'removed', content: oldLine, lineNumber: { old: i + 1 } });
                removed++;
            } else if (oldLine === newLine) {
                diff.push({ type: 'unchanged', content: oldLine, lineNumber: { old: i + 1, new: i + 1 } });
                unchanged++;
            } else {
                diff.push({ type: 'removed', content: oldLine, lineNumber: { old: i + 1 } });
                diff.push({ type: 'added', content: newLine, lineNumber: { new: i + 1 } });
                removed++;
                added++;
            }
        }

        const stats = {
            additions: added,
            deletions: removed,
            unchanged,
            total: added + removed + unchanged
        };

        return { diffLines: diff, stats };
    }, [oldLines, newLines]);

    const renderLine = (line: DiffLine, index: number) => {
        const baseClasses = 'font-mono text-xs py-0.5 px-2 leading-relaxed';

        switch (line.type) {
            case 'added':
                return (
                    <div key={index} className={`${baseClasses} bg-success/10 text-success border-l-2 border-success`}>
                        <span className="inline-block w-6 text-muted-foreground/50">+</span>
                        {line.content || ' '}
                    </div>
                );
            case 'removed':
                return (
                    <div key={index} className={`${baseClasses} bg-destructive/10 text-destructive border-l-2 border-destructive`}>
                        <span className="inline-block w-6 text-muted-foreground/50">-</span>
                        {line.content || ' '}
                    </div>
                );
            case 'changed':
                return (
                    <div key={index} className={`${baseClasses} bg-warning/10 text-warning border-l-2 border-warning`}>
                        <span className="inline-block w-6 text-muted-foreground/50">~</span>
                        {line.content || ' '}
                    </div>
                );
            default:
                return (
                    <div key={index} className={`${baseClasses} text-foreground border-l-2 border-transparent`}>
                        <span className="inline-block w-6 text-muted-foreground/30">
                            {showLineNumbers ? line.lineNumber?.old || '' : ''}
                        </span>
                        {line.content || ' '}
                    </div>
                );
        }
    };

    return (
        <div className="los-clause-compare fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
            <div className="h-full flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b bg-card">
                    <div className="flex items-center gap-4">
                        <h2 className="text-lg font-semibold">Version Comparison</h2>
                        <div className="flex items-center gap-2 text-xs">
                            <span className="flex items-center gap-1 px-2 py-1 rounded bg-success/10 text-success">
                                <span className="w-2 h-2 rounded-full bg-success" />
                                +{stats.additions}
                            </span>
                            <span className="flex items-center gap-1 px-2 py-1 rounded bg-destructive/10 text-destructive">
                                <span className="w-2 h-2 rounded-full bg-destructive" />
                                -{stats.deletions}
                            </span>
                            <span className="px-2 py-1 rounded bg-muted text-muted-foreground">
                                {stats.unchanged} unchanged
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* View Mode Toggle */}
                        <div className="flex items-center rounded-lg border bg-muted p-0.5">
                            <button
                                onClick={() => setViewMode('split')}
                                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${viewMode === 'split' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                Split
                            </button>
                            <button
                                onClick={() => setViewMode('unified')}
                                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${viewMode === 'unified' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                Unified
                            </button>
                        </div>

                        {/* Line Numbers Toggle */}
                        <button
                            onClick={() => setShowLineNumbers(!showLineNumbers)}
                            className={`p-2 rounded-lg transition-colors ${showLineNumbers ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                                }`}
                            title="Toggle line numbers"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                            </svg>
                        </button>

                        {/* Close Button */}
                        {onClose && (
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg bg-muted text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>

                {/* Version Labels */}
                <div className="flex border-b bg-muted/50">
                    <div className="flex-1 px-4 py-2 text-xs font-medium text-muted-foreground">
                        Version {version1.version} - {version1.changedBy} ({new Date(version1.changedAt).toLocaleDateString()})
                    </div>
                    <div className="w-px bg-border" />
                    <div className="flex-1 px-4 py-2 text-xs font-medium text-muted-foreground">
                        Version {version2.version} - {version2.changedBy} ({new Date(version2.changedAt).toLocaleDateString()})
                    </div>
                </div>

                {/* Diff Content */}
                <div className="flex-1 overflow-auto">
                    {viewMode === 'split' ? (
                        <div className="flex">
                            {/* Old Version */}
                            <div className="flex-1 border-r border-border overflow-x-auto">
                                <div className="py-2">
                                    {diffLines
                                        .filter((l) => l.type !== 'added')
                                        .map((line, idx) => (
                                            <div key={idx} className="flex">
                                                {showLineNumbers && (
                                                    <span className="w-12 px-2 text-right text-xs text-muted-foreground/30 border-r border-border bg-muted/30">
                                                        {line.lineNumber?.old || ''}
                                                    </span>
                                                )}
                                                <div className={`flex-1 font-mono text-xs py-0.5 px-2 ${line.type === 'removed' ? 'bg-destructive/10 text-destructive' : ''
                                                    }`}>
                                                    {line.type === 'removed' && <span className="text-destructive mr-1">-</span>}
                                                    {line.content || ' '}
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>

                            {/* New Version */}
                            <div className="flex-1 overflow-x-auto">
                                <div className="py-2">
                                    {diffLines
                                        .filter((l) => l.type !== 'removed')
                                        .map((line, idx) => (
                                            <div key={idx} className="flex">
                                                {showLineNumbers && (
                                                    <span className="w-12 px-2 text-right text-xs text-muted-foreground/30 border-r border-border bg-muted/30">
                                                        {line.lineNumber?.new || ''}
                                                    </span>
                                                )}
                                                <div className={`flex-1 font-mono text-xs py-0.5 px-2 ${line.type === 'added' ? 'bg-success/10 text-success' : ''
                                                    }`}>
                                                    {line.type === 'added' && <span className="text-success mr-1">+</span>}
                                                    {line.content || ' '}
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="py-2">
                            {diffLines.map((line, idx) => renderLine(line, idx))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-3 border-t bg-muted/50 flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">
                        Comparing {diffLines.length} lines
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                        >
                            Scroll to Top
                        </button>
                        {onClose && (
                            <button
                                onClick={onClose}
                                className="px-4 py-1.5 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                            >
                                Close
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ClauseCompare;
