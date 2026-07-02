'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { type Clause, type ClauseCategory, type ClauseRiskLevel, type ClauseStatus, type Jurisdiction, CLAUSE_LIBRARY_DATA, searchClauses } from '@/lib/clause-library-core';

interface ClauseSearchProps {
    onSearch: (results: Clause[]) => void;
    initialQuery?: string;
}

const CATEGORIES: ClauseCategory[] = [
    'Employment', 'Commercial', 'Corporate', 'Technology', 'Finance',
    'Vendor', 'Real Estate', 'Compliance', 'Privacy', 'Litigation', 'Intellectual Property'
];

const CONTRACT_TYPES = ['NDA', 'MSA', 'Employment', 'Freelancer', 'Vendor', 'Service', 'SaaS', 'Partnership', 'Shareholder', 'Consulting'] as const;

const JURISDICTIONS: Jurisdiction[] = ['India', 'Karnataka', 'Maharashtra', 'Delhi', 'Tamil Nadu', 'Gujarat', 'International'];

const RISK_LEVELS: ClauseRiskLevel[] = ['Low', 'Medium', 'High', 'Critical'];

const STATUSES: ClauseStatus[] = ['Draft', 'Review', 'Approved', 'Published'];

export function ClauseSearch({ onSearch, initialQuery = '' }: ClauseSearchProps) {
    const [query, setQuery] = useState(initialQuery);
    const [selectedCategories, setSelectedCategories] = useState<ClauseCategory[]>([]);
    const [selectedContractTypes, setSelectedContractTypes] = useState<string[]>([]);
    const [selectedJurisdictions, setSelectedJurisdictions] = useState<Jurisdiction[]>([]);
    const [selectedRiskLevels, setSelectedRiskLevels] = useState<ClauseRiskLevel[]>([]);
    const [selectedStatuses, setSelectedStatuses] = useState<ClauseStatus[]>([]);
    const [showCompanyStandardsOnly, setShowCompanyStandardsOnly] = useState(false);
    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
    const [isAiSearch, setIsAiSearch] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    const activeFiltersCount = useMemo(() => {
        let count = 0;
        if (selectedCategories.length > 0) count++;
        if (selectedContractTypes.length > 0) count++;
        if (selectedJurisdictions.length > 0) count++;
        if (selectedRiskLevels.length > 0) count++;
        if (selectedStatuses.length > 0) count++;
        if (showCompanyStandardsOnly) count++;
        if (showFavoritesOnly) count++;
        return count;
    }, [selectedCategories, selectedContractTypes, selectedJurisdictions, selectedRiskLevels, selectedStatuses, showCompanyStandardsOnly, showFavoritesOnly]);

    const handleSearch = useCallback(() => {
        setIsLoading(true);

        // Simulate AI search delay
        if (isAiSearch) {
            setTimeout(() => {
                let results = query.trim() ? searchClauses(query) : [...CLAUSE_LIBRARY_DATA];

                // Apply filters
                if (selectedCategories.length > 0) {
                    results = results.filter((c) => selectedCategories.includes(c.category));
                }
                if (selectedContractTypes.length > 0) {
                    results = results.filter((c) => c.contractTypes.some((ct) => selectedContractTypes.includes(ct)));
                }
                if (selectedJurisdictions.length > 0) {
                    results = results.filter((c) => selectedJurisdictions.includes(c.jurisdiction as Jurisdiction));
                }
                if (selectedRiskLevels.length > 0) {
                    results = results.filter((c) => selectedRiskLevels.includes(c.riskLevel));
                }
                if (selectedStatuses.length > 0) {
                    results = results.filter((c) => selectedStatuses.includes(c.status));
                }
                if (showCompanyStandardsOnly) {
                    results = results.filter((c) => c.isCompanyStandard);
                }
                if (showFavoritesOnly) {
                    results = results.filter((c) => c.isFavorite);
                }

                onSearch(results);
                setIsLoading(false);
            }, 800);
        } else {
            let results = query.trim() ? searchClauses(query) : [...CLAUSE_LIBRARY_DATA];

            // Apply filters
            if (selectedCategories.length > 0) {
                results = results.filter((c) => selectedCategories.includes(c.category));
            }
            if (selectedContractTypes.length > 0) {
                results = results.filter((c) => c.contractTypes.some((ct) => selectedContractTypes.includes(ct)));
            }
            if (selectedJurisdictions.length > 0) {
                results = results.filter((c) => selectedJurisdictions.includes(c.jurisdiction as Jurisdiction));
            }
            if (selectedRiskLevels.length > 0) {
                results = results.filter((c) => selectedRiskLevels.includes(c.riskLevel));
            }
            if (selectedStatuses.length > 0) {
                results = results.filter((c) => selectedStatuses.includes(c.status));
            }
            if (showCompanyStandardsOnly) {
                results = results.filter((c) => c.isCompanyStandard);
            }
            if (showFavoritesOnly) {
                results = results.filter((c) => c.isFavorite);
            }

            onSearch(results);
            setIsLoading(false);
        }
    }, [query, selectedCategories, selectedContractTypes, selectedJurisdictions, selectedRiskLevels, selectedStatuses, showCompanyStandardsOnly, showFavoritesOnly, isAiSearch, onSearch]);

    const handleClearFilters = () => {
        setSelectedCategories([]);
        setSelectedContractTypes([]);
        setSelectedJurisdictions([]);
        setSelectedRiskLevels([]);
        setSelectedStatuses([]);
        setShowCompanyStandardsOnly(false);
        setShowFavoritesOnly(false);
        setQuery('');
    };

    const toggleCategory = (cat: ClauseCategory) => {
        setSelectedCategories((prev) =>
            prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
        );
    };

    const toggleContractType = (ct: string) => {
        setSelectedContractTypes((prev) =>
            prev.includes(ct) ? prev.filter((c) => c !== ct) : [...prev, ct]
        );
    };

    const toggleRiskLevel = (risk: ClauseRiskLevel) => {
        setSelectedRiskLevels((prev) =>
            prev.includes(risk) ? prev.filter((r) => r !== risk) : [...prev, risk]
        );
    };

    const toggleStatus = (status: ClauseStatus) => {
        setSelectedStatuses((prev) =>
            prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
        );
    };

    const exampleQueries = [
        'startup NDA clauses',
        'payment clause with milestone billing',
        'termination clauses for freelancers',
        'IP clause for software development'
    ];

    return (
        <div className="los-clause-search space-y-4">
            {/* Search Input */}
            <div className="relative">
                <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                        <svg
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            placeholder="Search clauses... (e.g., 'startup NDA', 'payment milestone')"
                            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                        {isLoading && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => setIsAiSearch(!isAiSearch)}
                        className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isAiSearch
                                ? 'bg-primary/10 text-primary border border-primary/20'
                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                            }`}
                        title="AI-powered search"
                    >
                        <div className="flex items-center gap-1.5">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                            AI
                        </div>
                    </button>

                    <button
                        onClick={handleSearch}
                        className="px-4 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                        Search
                    </button>
                </div>
            </div>

            {/* Quick Filters Row */}
            <div className="flex items-center gap-2 flex-wrap">
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${showFilters ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                    Filters
                    {activeFiltersCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center">
                            {activeFiltersCount}
                        </span>
                    )}
                </button>

                <div className="h-4 w-px bg-border" />

                <button
                    onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${showFavoritesOnly ? 'bg-yellow-500/10 text-yellow-600 border border-yellow-500/20' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                >
                    <svg className="w-3.5 h-3.5" fill={showFavoritesOnly ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    Favorites
                </button>

                <button
                    onClick={() => setShowCompanyStandardsOnly(!showCompanyStandardsOnly)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${showCompanyStandardsOnly ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                    Company Standards
                </button>

                {activeFiltersCount > 0 && (
                    <button
                        onClick={handleClearFilters}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Clear Filters
                    </button>
                )}
            </div>

            {/* Expanded Filters Panel */}
            {showFilters && (
                <div className="p-4 rounded-lg border bg-card space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Categories */}
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Category</label>
                            <div className="flex flex-wrap gap-1.5">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => toggleCategory(cat)}
                                        className={`px-2 py-1 rounded text-xs transition-colors ${selectedCategories.includes(cat)
                                                ? 'bg-primary/10 text-primary border border-primary/20'
                                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Contract Types */}
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Contract Type</label>
                            <div className="flex flex-wrap gap-1.5">
                                {CONTRACT_TYPES.map((ct) => (
                                    <button
                                        key={ct}
                                        onClick={() => toggleContractType(ct)}
                                        className={`px-2 py-1 rounded text-xs transition-colors ${selectedContractTypes.includes(ct)
                                                ? 'bg-primary/10 text-primary border border-primary/20'
                                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                            }`}
                                    >
                                        {ct}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Risk Levels */}
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Risk Level</label>
                            <div className="flex flex-wrap gap-1.5">
                                {RISK_LEVELS.map((risk) => (
                                    <button
                                        key={risk}
                                        onClick={() => toggleRiskLevel(risk)}
                                        className={`px-2 py-1 rounded text-xs transition-colors ${selectedRiskLevels.includes(risk)
                                                ? 'bg-primary/10 text-primary border border-primary/20'
                                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                            }`}
                                    >
                                        {risk}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Status */}
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Status</label>
                            <div className="flex flex-wrap gap-1.5">
                                {STATUSES.map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => toggleStatus(status)}
                                        className={`px-2 py-1 rounded text-xs transition-colors ${selectedStatuses.includes(status)
                                                ? 'bg-primary/10 text-primary border border-primary/20'
                                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Example Queries */}
            {!query && !showFilters && (
                <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">Try searching for:</p>
                    <div className="flex flex-wrap gap-2">
                        {exampleQueries.map((eq) => (
                            <button
                                key={eq}
                                onClick={() => { setQuery(eq); }}
                                className="px-3 py-1.5 rounded-lg text-xs bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
                            >
                                {eq}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ClauseSearch;
