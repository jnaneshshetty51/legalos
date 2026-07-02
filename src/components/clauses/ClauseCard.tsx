'use client';

import React from 'react';
import { type Clause, type ClauseRiskLevel, type ClauseStatus } from '@/lib/clause-library-core';
import { riskClass, riskDotClass, statusClass } from '@/lib/constants';

interface ClauseCardProps {
    clause: Clause;
    onView?: (clause: Clause) => void;
    onInsert?: (clause: Clause) => void;
    onFavorite?: (clause: Clause) => void;
    compact?: boolean;
}

const riskBadgeClass = (level: ClauseRiskLevel) => {
    switch (level) {
        case 'Critical':
            return 'bg-destructive/10 text-destructive border-destructive/20';
        case 'High':
            return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
        case 'Medium':
            return 'bg-warning/10 text-warning border-warning/20';
        case 'Low':
        default:
            return 'bg-success/10 text-success border-success/20';
    }
};

const statusDotClass = (status: ClauseStatus) => {
    switch (status) {
        case 'Published':
            return 'bg-success';
        case 'Approved':
            return 'bg-primary';
        case 'Review':
            return 'bg-warning';
        case 'Draft':
        default:
            return 'bg-muted-foreground';
    }
};

export function ClauseCard({ clause, onView, onInsert, onFavorite, compact = false }: ClauseCardProps) {
    return (
        <div className="los-clause-card group relative">
            <div
                className={`los-clause-card-inner border rounded-lg p-4 bg-card transition-all duration-200 hover:shadow-md hover:border-primary/20 cursor-pointer ${compact ? 'space-y-2' : 'space-y-3'}`}
                onClick={() => onView?.(clause)}
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-sm truncate">{clause.title}</h3>
                            {clause.isCompanyStandard && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary border border-primary/20">
                                    Company Standard
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span>{clause.category}</span>
                            <span>·</span>
                            <span>Version {clause.version}</span>
                        </div>
                    </div>

                    {/* Favorite Button */}
                    <button
                        onClick={(e) => { e.stopPropagation(); onFavorite?.(clause); }}
                        className={`p-1 rounded transition-colors ${clause.isFavorite ? 'text-yellow-500' : 'text-muted-foreground hover:text-yellow-500'}`}
                    >
                        <svg className="w-4 h-4" fill={clause.isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                    </button>
                </div>

                {/* Summary */}
                {!compact && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{clause.summary}</p>
                )}

                {/* Status and Risk */}
                <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${statusDotClass(clause.status)}`} />
                        <span className="text-xs font-medium">{clause.status}</span>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${riskBadgeClass(clause.riskLevel)}`}>
                        {clause.riskLevel} Risk
                    </span>
                </div>

                {/* Usage Stats */}
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Used in {clause.usageCount} Contracts
                    </span>
                    <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {clause.readingTime} min read
                    </span>
                </div>

                {/* Keywords */}
                {!compact && clause.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                        {clause.keywords.slice(0, 4).map((keyword) => (
                            <span key={keyword} className="px-1.5 py-0.5 rounded bg-muted text-[10px] text-muted-foreground">
                                {keyword}
                            </span>
                        ))}
                        {clause.keywords.length > 4 && (
                            <span className="px-1.5 py-0.5 rounded bg-muted text-[10px] text-muted-foreground">
                                +{clause.keywords.length - 4}
                            </span>
                        )}
                    </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t">
                    <button
                        onClick={(e) => { e.stopPropagation(); onView?.(clause); }}
                        className="flex-1 px-3 py-1.5 text-xs font-medium rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                        View
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onInsert?.(clause); }}
                        className="flex-1 px-3 py-1.5 text-xs font-medium rounded-md bg-success/10 text-success hover:bg-success/20 transition-colors"
                    >
                        Insert
                    </button>
                </div>
            </div>
        </div>
    );
}

interface ClauseCardGridProps {
    clauses: Clause[];
    onView?: (clause: Clause) => void;
    onInsert?: (clause: Clause) => void;
    onFavorite?: (clause: Clause) => void;
    compact?: boolean;
    emptyMessage?: string;
}

export function ClauseCardGrid({ clauses, onView, onInsert, onFavorite, compact, emptyMessage = 'No clauses found' }: ClauseCardGridProps) {
    if (clauses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <svg className="w-12 h-12 text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <p className="text-muted-foreground">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className={`grid gap-4 ${compact ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
            {clauses.map((clause) => (
                <ClauseCard
                    key={clause.id}
                    clause={clause}
                    onView={onView}
                    onInsert={onInsert}
                    onFavorite={onFavorite}
                    compact={compact}
                />
            ))}
        </div>
    );
}

export default ClauseCard;
