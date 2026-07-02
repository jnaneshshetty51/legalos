'use client';

import React, { useState, useMemo, use } from 'react';
import { useRouter } from 'next/navigation';
import { getClauseById, type Clause } from '@/lib/clause-library-core';
import { getClauseAnalytics, getClauseHealthScore } from '@/lib/clause-analytics';
import { ClauseVersions } from '@/components/clauses/ClauseVersions';
import { ClauseCompare } from '@/components/clauses/ClauseCompare';
import { ClauseAI } from '@/components/clauses/ClauseAI';
import { ClauseApproval } from '@/components/clauses/ClauseApproval';
import { ClauseEditor } from '@/components/clauses/ClauseEditor';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function ClauseDetailPage({ params }: PageProps) {
    const { id } = use(params);
    const router = useRouter();
    const clause = useMemo(() => getClauseById(id), [id]);
    const analytics = useMemo(() => clause ? getClauseAnalytics(clause.id) : null, [clause]);
    const healthScore = useMemo(() => clause ? getClauseHealthScore(clause.id) : null, [clause]);

    const [activeTab, setActiveTab] = useState<'content' | 'versions' | 'ai' | 'analytics'>('content');
    const [showCompare, setShowCompare] = useState(false);
    const [compareVersions, setCompareVersions] = useState<{ v1: number; v2: number } | null>(null);
    const [showApproval, setShowApproval] = useState(false);
    const [showEditor, setShowEditor] = useState(false);

    if (!clause) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <svg className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h2 className="text-xl font-semibold mb-2">Clause Not Found</h2>
                    <p className="text-muted-foreground mb-4">The clause you&apos;re looking for doesn&apos;t exist.</p>
                    <button
                        onClick={() => router.push('/clauses')}
                        className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                    >
                        Back to Library
                    </button>
                </div>
            </div>
        );
    }

    const handleCompare = (v1: number, v2: number) => {
        setCompareVersions({ v1, v2 });
        setShowCompare(true);
    };

    const handleApprove = (clauseId: string, approved: boolean, comments?: string) => {
        console.log('Approval:', clauseId, approved, comments);
    };

    const riskBadgeClass = (level: string) => {
        switch (level) {
            case 'Critical': return 'bg-destructive/10 text-destructive border-destructive/20';
            case 'High': return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
            case 'Medium': return 'bg-warning/10 text-warning border-warning/20';
            case 'Low': return 'bg-success/10 text-success border-success/20';
            default: return 'bg-muted text-muted-foreground';
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="border-b bg-card">
                <div className="container py-6">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                            <button
                                onClick={() => router.push('/clauses')}
                                className="mt-1 p-2 rounded-lg hover:bg-muted transition-colors"
                            >
                                <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                            </button>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h1 className="text-2xl font-bold">{clause.title}</h1>
                                    <span className={`px-2 py-0.5 rounded text-xs font-medium border ${riskBadgeClass(clause.riskLevel)}`}>
                                        {clause.riskLevel} Risk
                                    </span>
                                    {clause.isCompanyStandard && (
                                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                                            Company Standard
                                        </span>
                                    )}
                                </div>
                                <p className="text-muted-foreground">{clause.summary}</p>
                                <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                                    <span>Version {clause.version}</span>
                                    <span>·</span>
                                    <span>{clause.category}</span>
                                    <span>·</span>
                                    <span>Used in {clause.usageCount} contracts</span>
                                    <span>·</span>
                                    <span>{clause.readingTime} min read</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setShowApproval(true)}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-muted text-sm font-medium hover:bg-muted/80 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Review
                            </button>
                            <button
                                onClick={() => setShowEditor(true)}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-muted text-sm font-medium hover:bg-muted/80 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                Edit
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                                Insert
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b bg-muted/30">
                <div className="container">
                    <div className="flex gap-1">
                        {([
                            { key: 'content', label: 'Content' },
                            { key: 'versions', label: 'Versions' },
                            { key: 'ai', label: 'AI Assistant' },
                            { key: 'analytics', label: 'Analytics' }
                        ] as const).map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="container py-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {activeTab === 'content' && (
                            <>
                                {/* Clause Content */}
                                <div className="p-6 rounded-lg border bg-card">
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-lg font-semibold">Clause Content</h2>
                                        <button className="text-sm text-primary hover:underline">Copy to Clipboard</button>
                                    </div>
                                    <div className="p-4 rounded-lg bg-muted/50">
                                        <pre className="whitespace-pre-wrap text-sm font-mono">{clause.content}</pre>
                                    </div>
                                </div>

                                {/* Keywords */}
                                <div className="p-6 rounded-lg border bg-card">
                                    <h2 className="text-lg font-semibold mb-4">Keywords</h2>
                                    <div className="flex flex-wrap gap-2">
                                        {clause.keywords.map((keyword) => (
                                            <span key={keyword} className="px-3 py-1.5 rounded-lg bg-muted text-sm">
                                                {keyword}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Legal References */}
                                {clause.references.length > 0 && (
                                    <div className="p-6 rounded-lg border bg-card">
                                        <h2 className="text-lg font-semibold mb-4">Legal References</h2>
                                        <div className="space-y-3">
                                            {clause.references.map((ref, idx) => (
                                                <div key={idx} className="p-3 rounded-lg bg-muted/50">
                                                    <div className="font-medium text-sm">{ref.act}</div>
                                                    {ref.section && (
                                                        <div className="text-xs text-muted-foreground mt-1">{ref.section}</div>
                                                    )}
                                                    {ref.description && (
                                                        <div className="text-xs text-muted-foreground mt-1">{ref.description}</div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {activeTab === 'versions' && (
                            <div className="p-6 rounded-lg border bg-card">
                                <ClauseVersions
                                    versions={clause.versionHistory}
                                    currentVersion={clause.version}
                                    onRestore={(version) => console.log('Restore version:', version)}
                                    onCompare={handleCompare}
                                />
                            </div>
                        )}

                        {activeTab === 'ai' && (
                            <div className="p-6 rounded-lg border bg-card">
                                <ClauseAI
                                    clause={clause}
                                    onRewrite={(content, style) => console.log('Rewrite:', content, style)}
                                    onExplain={(explanation) => console.log('Explain:', explanation)}
                                    onSuggestVariables={(suggestions) => console.log('Variables:', suggestions)}
                                />
                            </div>
                        )}

                        {activeTab === 'analytics' && analytics && healthScore && (
                            <div className="space-y-6">
                                {/* Health Score */}
                                <div className="p-6 rounded-lg border bg-card">
                                    <h2 className="text-lg font-semibold mb-4">Clause Health</h2>
                                    <div className="flex items-center gap-6">
                                        <div className="relative w-32 h-32">
                                            <svg className="w-full h-full -rotate-90">
                                                <circle
                                                    cx="64"
                                                    cy="64"
                                                    r="56"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="8"
                                                    className="text-muted"
                                                />
                                                <circle
                                                    cx="64"
                                                    cy="64"
                                                    r="56"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="8"
                                                    strokeDasharray={`${healthScore.overall * 3.52} 352`}
                                                    className={
                                                        healthScore.overall >= 70 ? 'text-success' :
                                                            healthScore.overall >= 40 ? 'text-warning' : 'text-destructive'
                                                    }
                                                />
                                            </svg>
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <span className="text-3xl font-bold">{healthScore.overall}</span>
                                            </div>
                                        </div>
                                        <div className="flex-1 space-y-3">
                                            <div>
                                                <div className="text-sm text-muted-foreground">Usage Score</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-2 rounded-full bg-muted">
                                                        <div
                                                            className="h-full rounded-full bg-primary"
                                                            style={{ width: `${healthScore.usageScore}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-sm font-medium">{healthScore.usageScore}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-sm text-muted-foreground">Freshness</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-2 rounded-full bg-muted">
                                                        <div
                                                            className="h-full rounded-full bg-primary"
                                                            style={{ width: `${healthScore.freshnessScore}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-sm font-medium">{healthScore.freshnessScore}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-sm text-muted-foreground">Completeness</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-2 rounded-full bg-muted">
                                                        <div
                                                            className="h-full rounded-full bg-primary"
                                                            style={{ width: `${healthScore.completenessScore}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-sm font-medium">{healthScore.completenessScore}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {healthScore.suggestions.length > 0 && (
                                        <div className="mt-4 pt-4 border-t">
                                            <h3 className="text-sm font-medium mb-2">Suggestions</h3>
                                            <ul className="space-y-1">
                                                {healthScore.suggestions.map((suggestion, idx) => (
                                                    <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                                                        <svg className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        {suggestion}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                {/* Usage Stats */}
                                <div className="p-6 rounded-lg border bg-card">
                                    <h2 className="text-lg font-semibold mb-4">Usage Statistics</h2>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 rounded-lg bg-muted/50">
                                            <div className="text-2xl font-bold">{analytics.totalUsage}</div>
                                            <div className="text-sm text-muted-foreground">Total Uses</div>
                                        </div>
                                        <div className="p-4 rounded-lg bg-muted/50">
                                            <div className="text-2xl font-bold">{analytics.successRate}%</div>
                                            <div className="text-sm text-muted-foreground">Success Rate</div>
                                        </div>
                                        <div className="p-4 rounded-lg bg-muted/50">
                                            <div className="text-2xl font-bold">
                                                {analytics.trendingScore > 0 ? `+${analytics.trendingScore}` : analytics.trendingScore}%
                                            </div>
                                            <div className="text-sm text-muted-foreground">Trending</div>
                                        </div>
                                        <div className="p-4 rounded-lg bg-muted/50">
                                            <div className="text-2xl font-bold">{analytics.avgTimeToInsert}s</div>
                                            <div className="text-sm text-muted-foreground">Avg. Insert Time</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Linked Contracts */}
                                {clause.linkedContracts.length > 0 && (
                                    <div className="p-6 rounded-lg border bg-card">
                                        <h2 className="text-lg font-semibold mb-4">Linked Contracts</h2>
                                        <div className="space-y-2">
                                            {clause.linkedContracts.map((contractId) => (
                                                <div key={contractId} className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                                                    <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    <span className="text-sm">{contractId}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Info */}
                        <div className="p-4 rounded-lg border bg-card space-y-4">
                            <h3 className="font-semibold">Details</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Category</span>
                                    <span className="font-medium">{clause.category}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Jurisdiction</span>
                                    <span className="font-medium">{clause.jurisdiction}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Status</span>
                                    <span className="font-medium">{clause.status}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Owner</span>
                                    <span className="font-medium">{clause.owner}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Created By</span>
                                    <span className="font-medium">{clause.createdBy}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Last Updated</span>
                                    <span className="font-medium">
                                        {new Date(clause.updatedAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Contract Types */}
                        <div className="p-4 rounded-lg border bg-card">
                            <h3 className="font-semibold mb-3">Applicable To</h3>
                            <div className="flex flex-wrap gap-2">
                                {clause.contractTypes.map((ct) => (
                                    <span key={ct} className="px-2 py-1 rounded bg-muted text-xs">
                                        {ct}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Alternatives */}
                        {clause.alternativeClauses.length > 0 && (
                            <div className="p-4 rounded-lg border bg-card">
                                <h3 className="font-semibold mb-3">Alternatives</h3>
                                <div className="space-y-2">
                                    {clause.alternativeClauses.map((alt) => (
                                        <div key={alt.id} className="p-3 rounded-lg bg-muted/50">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-medium">{alt.name}</span>
                                                <span className={`text-[10px] px-1.5 py-0.5 rounded ${alt.riskLevel === 'Low' ? 'bg-success/10 text-success' :
                                                    alt.riskLevel === 'Medium' ? 'bg-warning/10 text-warning' :
                                                        'bg-destructive/10 text-destructive'
                                                    }`}>
                                                    {alt.riskLevel}
                                                </span>
                                            </div>
                                            {alt.recommendation && (
                                                <p className="text-xs text-muted-foreground">{alt.recommendation}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Compare Modal */}
            {showCompare && compareVersions && (
                <ClauseCompare
                    version1={clause.versionHistory.find((v) => v.version === compareVersions.v1)!}
                    version2={clause.versionHistory.find((v) => v.version === compareVersions.v2)!}
                    onClose={() => setShowCompare(false)}
                />
            )}

            {/* Approval Modal */}
            {showApproval && (
                <ClauseApproval
                    clause={clause}
                    isOpen={showApproval}
                    onClose={() => setShowApproval(false)}
                    onApprove={handleApprove}
                />
            )}

            {/* Editor Modal */}
            {showEditor && (
                <ClauseEditor
                    clause={clause}
                    isOpen={showEditor}
                    onClose={() => setShowEditor(false)}
                    onSave={(data) => console.log('Save:', data)}
                    mode="edit"
                />
            )}
        </div>
    );
}
