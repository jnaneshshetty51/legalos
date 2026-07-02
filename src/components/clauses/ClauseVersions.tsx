'use client';

import React, { useState } from 'react';
import { type Clause, type ClauseVersion, type ClauseRiskLevel } from '@/lib/clause-library-core';

interface ClauseVersionsProps {
    versions: ClauseVersion[];
    currentVersion: number;
    onRestore?: (version: number) => void;
    onCompare?: (v1: number, v2: number) => void;
}

const riskDotClass = (level?: ClauseRiskLevel) => {
    switch (level) {
        case 'Critical': return 'bg-destructive';
        case 'High': return 'bg-orange-500';
        case 'Medium': return 'bg-warning';
        case 'Low': return 'bg-success';
        default: return 'bg-muted-foreground';
    }
};

export function ClauseVersions({ versions, currentVersion, onRestore, onCompare }: ClauseVersionsProps) {
    const [selectedVersions, setSelectedVersions] = useState<number[]>([]);
    const [expandedVersion, setExpandedVersion] = useState<number | null>(null);

    const sortedVersions = [...versions].sort((a, b) => b.version - a.version);

    const handleVersionSelect = (version: number) => {
        if (selectedVersions.includes(version)) {
            setSelectedVersions(selectedVersions.filter((v) => v !== version));
        } else if (selectedVersions.length < 2) {
            setSelectedVersions([...selectedVersions, version]);
        } else {
            setSelectedVersions([selectedVersions[1], version]);
        }
    };

    const handleCompare = () => {
        if (selectedVersions.length === 2) {
            onCompare?.(selectedVersions[0], selectedVersions[1]);
        }
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="los-clause-versions space-y-4">
            {/* Header with Compare Button */}
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Version History</h3>
                {selectedVersions.length === 2 && (
                    <button
                        onClick={handleCompare}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        Compare Selected
                    </button>
                )}
            </div>

            {/* Version Timeline */}
            <div className="relative">
                {/* Timeline Line */}
                <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />

                {/* Version Items */}
                <div className="space-y-3">
                    {sortedVersions.map((version, index) => {
                        const isCurrent = version.version === currentVersion;
                        const isSelected = selectedVersions.includes(version.version);
                        const isExpanded = expandedVersion === version.version;

                        return (
                            <div
                                key={version.version}
                                className={`relative pl-10 transition-all ${isSelected ? 'scale-[1.02]' : ''}`}
                            >
                                {/* Timeline Dot */}
                                <div
                                    className={`absolute left-2.5 top-2 w-3 h-3 rounded-full border-2 transition-all ${isCurrent
                                            ? 'bg-primary border-primary'
                                            : isSelected
                                                ? 'bg-primary/50 border-primary'
                                                : 'bg-background border-muted-foreground/30 hover:border-primary'
                                        }`}
                                />

                                {/* Version Card */}
                                <div
                                    className={`p-3 rounded-lg border transition-all cursor-pointer ${isCurrent
                                            ? 'bg-primary/5 border-primary/20'
                                            : isSelected
                                                ? 'bg-primary/5 border-primary/30'
                                                : 'bg-card hover:bg-muted/50 border-border'
                                        }`}
                                    onClick={() => setExpandedVersion(isExpanded ? null : version.version)}
                                >
                                    {/* Version Header */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <label className="relative flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() => handleVersionSelect(version.version)}
                                                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary/20"
                                                    onClick={(e) => e.stopPropagation()}
                                                />
                                            </label>
                                            <span className={`text-sm font-medium ${isCurrent ? 'text-primary' : ''}`}>
                                                Version {version.version}
                                            </span>
                                            {isCurrent && (
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary">
                                                    Current
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {version.riskLevel && (
                                                <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${version.riskLevel === 'Critical' ? 'bg-destructive/10 text-destructive' :
                                                        version.riskLevel === 'High' ? 'bg-orange-500/10 text-orange-600' :
                                                            version.riskLevel === 'Medium' ? 'bg-warning/10 text-warning' :
                                                                'bg-success/10 text-success'
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${riskDotClass(version.riskLevel)}`} />
                                                    {version.riskLevel}
                                                </span>
                                            )}
                                            <svg
                                                className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>
                                    </div>

                                    {/* Meta Info */}
                                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                            {version.changedBy}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            {formatDate(version.changedAt)}
                                        </span>
                                    </div>

                                    {/* Changes Description */}
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        {version.changes}
                                    </p>

                                    {/* Expanded Content */}
                                    {isExpanded && (
                                        <div className="mt-3 pt-3 border-t space-y-3">
                                            <div>
                                                <h4 className="text-xs font-medium text-muted-foreground mb-1">Content Preview</h4>
                                                <div className="p-2 rounded bg-muted/50 text-xs text-muted-foreground font-mono line-clamp-4">
                                                    {version.content}
                                                </div>
                                            </div>

                                            {!isCurrent && onRestore && (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); onRestore(version.version); }}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                    </svg>
                                                    Restore This Version
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default ClauseVersions;
