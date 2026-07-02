'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { CLAUSE_LIBRARY_DATA, CLAUSE_COLLECTIONS, type Clause, type ClauseCategory, getClauseStats, getFavoriteClauses, getCompanyStandardClauses } from '@/lib/clause-library-core';
import { ClauseCard, ClauseCardGrid } from '@/components/clauses/ClauseCard';
import { ClauseSearch } from '@/components/clauses/ClauseSearch';
import { ClauseImport, type ImportedClause } from '@/components/clauses/ClauseImport';
import { ClauseExport, type ExportFormat, type ExportOptions } from '@/components/clauses/ClauseExport';
import { ClauseEditor } from '@/components/clauses/ClauseEditor';
import { CollectionCardGrid } from '@/components/clauses/CollectionCard';
import { getLibraryAnalytics } from '@/lib/clause-analytics';

type TabType = 'all' | 'company' | 'favorites' | 'collections';

export default function ClausesPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabType>('all');
    const [searchResults, setSearchResults] = useState<Clause[]>([]);
    const [showImport, setShowImport] = useState(false);
    const [showExport, setShowExport] = useState(false);
    const [showEditor, setShowEditor] = useState(false);
    const [selectedClauses, setSelectedClauses] = useState<Clause[]>([]);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const stats = useMemo(() => getClauseStats(), []);
    const analytics = useMemo(() => getLibraryAnalytics(), []);
    const favorites = useMemo(() => getFavoriteClauses(), []);
    const companyStandards = useMemo(() => getCompanyStandardClauses(), []);

    const displayedClauses = useMemo(() => {
        switch (activeTab) {
            case 'favorites':
                return favorites;
            case 'company':
                return companyStandards;
            case 'collections':
                return [];
            default:
                return searchResults.length > 0 ? searchResults : CLAUSE_LIBRARY_DATA;
        }
    }, [activeTab, searchResults, favorites, companyStandards]);

    const handleSearch = (results: Clause[]) => {
        setSearchResults(results);
    };

    const handleViewClause = (clause: Clause) => {
        router.push(`/clauses/${clause.id}`);
    };

    const handleInsertClause = (clause: Clause) => {
        // In a real app, this would open a modal to select a contract to insert into
        console.log('Insert clause:', clause.id);
    };

    const handleFavoriteClause = (clause: Clause) => {
        // Toggle favorite status
        console.log('Toggle favorite:', clause.id);
    };

    const handleImportClauses = (clauses: ImportedClause[]) => {
        console.log('Imported clauses:', clauses);
        setShowImport(false);
    };

    const handleExportClauses = (format: ExportFormat, options: ExportOptions) => {
        console.log('Export clauses:', format, options, selectedClauses);
        setShowExport(false);
    };

    const handleSaveClause = (clause: Partial<Clause>) => {
        console.log('Save clause:', clause);
        setShowEditor(false);
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="border-b bg-card">
                <div className="container py-6 space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">Clause Library</h1>
                            <p className="text-sm text-muted-foreground mt-1">
                                Your centralized repository of reusable legal clauses
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setShowImport(true)}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-muted text-sm font-medium hover:bg-muted/80 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                                Import
                            </button>
                            <button
                                onClick={() => setShowExport(true)}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-muted text-sm font-medium hover:bg-muted/80 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Export
                            </button>
                            <button
                                onClick={() => setShowEditor(true)}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Create Clause
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6 text-sm">
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-primary" />
                            {stats.total} Clauses
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-success" />
                            {stats.byStatus.Approved} Approved
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-primary/50" />
                            {stats.companyStandards} Company Standards
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-warning" />
                            {stats.totalUsage.toLocaleString()} Total Uses
                        </span>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="container py-6">
                <div className="mb-6">
                    <ClauseSearch onSearch={handleSearch} />
                </div>

                {/* Tabs */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
                        {([
                            { key: 'all', label: 'All Clauses', count: stats.total },
                            { key: 'company', label: 'Company Standards', count: stats.companyStandards },
                            { key: 'favorites', label: 'Favorites', count: favorites.length },
                            { key: 'collections', label: 'Collections', count: CLAUSE_COLLECTIONS.length }
                        ] as const).map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === tab.key
                                        ? 'bg-background text-foreground shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                {tab.label}
                                <span className="ml-2 text-xs text-muted-foreground">({tab.count})</span>
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                                }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                                }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                {activeTab === 'collections' ? (
                    <CollectionCardGrid
                        collections={CLAUSE_COLLECTIONS}
                        onView={(collection) => console.log('View collection:', collection)}
                        onInsert={(collection) => console.log('Insert collection:', collection)}
                    />
                ) : (
                    <ClauseCardGrid
                        clauses={displayedClauses}
                        onView={handleViewClause}
                        onInsert={handleInsertClause}
                        onFavorite={handleFavoriteClause}
                        compact={viewMode === 'list'}
                        emptyMessage={
                            searchResults.length > 0
                                ? 'No clauses match your search'
                                : 'No clauses found'
                        }
                    />
                )}
            </div>

            {/* Modals */}
            {showImport && (
                <ClauseImport
                    isOpen={showImport}
                    onClose={() => setShowImport(false)}
                    onImport={handleImportClauses}
                />
            )}

            {showExport && (
                <ClauseExport
                    clauses={selectedClauses.length > 0 ? selectedClauses : displayedClauses.slice(0, 1)}
                    isOpen={showExport}
                    onClose={() => setShowExport(false)}
                    onExport={handleExportClauses}
                />
            )}

            {showEditor && (
                <ClauseEditor
                    isOpen={showEditor}
                    onClose={() => setShowEditor(false)}
                    onSave={handleSaveClause}
                    mode="create"
                />
            )}
        </div>
    );
}
