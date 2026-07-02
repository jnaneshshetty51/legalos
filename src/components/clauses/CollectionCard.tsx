'use client';

import React from 'react';
import { type ClauseCollection, CLAUSE_LIBRARY_DATA } from '@/lib/clause-library-core';

interface CollectionCardProps {
    collection: ClauseCollection;
    onView?: (collection: ClauseCollection) => void;
    onInsert?: (collection: ClauseCollection) => void;
}

export function CollectionCard({ collection, onView, onInsert }: CollectionCardProps) {
    const clauses = collection.clauseIds
        .map((id) => CLAUSE_LIBRARY_DATA.find((c) => c.id === id))
        .filter(Boolean);

    return (
        <div
            className="los-collection-card border rounded-lg p-4 bg-card hover:shadow-md hover:border-primary/20 transition-all cursor-pointer"
            onClick={() => onView?.(collection)}
        >
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        <h3 className="font-semibold text-sm truncate">{collection.name}</h3>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{collection.description}</p>
                </div>
            </div>

            {/* Meta */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                <span className="flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    {clauses.length} Clauses
                </span>
                <span className="flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Used {collection.usageCount} times
                </span>
            </div>

            {/* Clause Preview */}
            <div className="flex flex-wrap gap-1 mb-3">
                {clauses.slice(0, 4).map((clause) => (
                    <span key={clause!.id} className="px-1.5 py-0.5 rounded bg-muted text-[10px] text-muted-foreground">
                        {clause!.title}
                    </span>
                ))}
                {clauses.length > 4 && (
                    <span className="px-1.5 py-0.5 rounded bg-muted text-[10px] text-muted-foreground">
                        +{clauses.length - 4} more
                    </span>
                )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-3 border-t">
                <button
                    onClick={(e) => { e.stopPropagation(); onView?.(collection); }}
                    className="flex-1 px-3 py-1.5 text-xs font-medium rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                >
                    View
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onInsert?.(collection); }}
                    className="flex-1 px-3 py-1.5 text-xs font-medium rounded-md bg-success/10 text-success hover:bg-success/20 transition-colors"
                >
                    Insert All
                </button>
            </div>
        </div>
    );
}

interface CollectionCardGridProps {
    collections: ClauseCollection[];
    onView?: (collection: ClauseCollection) => void;
    onInsert?: (collection: ClauseCollection) => void;
    emptyMessage?: string;
}

export function CollectionCardGrid({ collections, onView, onInsert, emptyMessage = 'No collections found' }: CollectionCardGridProps) {
    if (collections.length === 0) {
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {collections.map((collection) => (
                <CollectionCard
                    key={collection.id}
                    collection={collection}
                    onView={onView}
                    onInsert={onInsert}
                />
            ))}
        </div>
    );
}

export default CollectionCard;
