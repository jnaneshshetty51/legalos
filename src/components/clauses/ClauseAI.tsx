'use client';

import React, { useState } from 'react';
import { type Clause, type ClauseRiskLevel } from '@/lib/clause-library-core';

interface ClauseAIProps {
    clause: Clause;
    onRewrite?: (rewrittenContent: string, style: RewriteStyle) => void;
    onExplain?: (explanation: string) => void;
    onSuggestVariables?: (suggestions: VariableSuggestion[]) => void;
}

export type RewriteStyle =
    | 'Simpler'
    | 'More Protective'
    | 'Balanced'
    | 'Startup Friendly'
    | 'Investor Friendly'
    | 'Vendor Friendly'
    | 'Employee Friendly'
    | 'International'
    | 'Indian Law Optimized';

interface RewriteOption {
    style: RewriteStyle;
    description: string;
    icon: string;
    riskAdjustment?: ClauseRiskLevel;
}

const REWRITE_OPTIONS: RewriteOption[] = [
    { style: 'Simpler', description: 'Plain language, easier to understand', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    { style: 'More Protective', description: 'Stronger protections for the drafter', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', riskAdjustment: 'Low' },
    { style: 'Balanced', description: 'Fair terms for both parties', icon: 'M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3' },
    { style: 'Startup Friendly', description: 'Founder-friendly with flexibility', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { style: 'Investor Friendly', description: 'Investor protections and governance', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { style: 'Vendor Friendly', description: 'Vendor-friendly terms and limits', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
    { style: 'Employee Friendly', description: 'Employee protections and benefits', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
    { style: 'International', description: 'Cross-border compatible', icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { style: 'Indian Law Optimized', description: 'Compliant with Indian legal framework', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' }
];

interface VariableSuggestion {
    name: string;
    label: string;
    type: string;
    description: string;
}

export function ClauseAI({ clause, onRewrite, onExplain, onSuggestVariables }: ClauseAIProps) {
    const [activeTab, setActiveTab] = useState<'rewrite' | 'explain' | 'variables'>('rewrite');
    const [selectedStyle, setSelectedStyle] = useState<RewriteStyle>('Simpler');
    const [isRewriting, setIsRewriting] = useState(false);
    const [rewrittenContent, setRewrittenContent] = useState<string | null>(null);
    const [explanation, setExplanation] = useState<string | null>(null);
    const [variableSuggestions, setVariableSuggestions] = useState<VariableSuggestion[]>([]);

    const callClauseAI = async (mode: 'rewrite' | 'explain' | 'variables', extra?: { style?: string }) => {
        const response = await fetch('/api/ai/clause', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mode,
                style: extra?.style,
                clause: {
                    title: clause.title,
                    summary: clause.summary,
                    content: clause.content,
                    riskLevel: clause.riskLevel,
                },
            }),
        });
        const body = await response.json();
        if (!response.ok || !body.success) {
            throw new Error(body.error || `AI request failed with status ${response.status}`);
        }
        return body.data;
    };

    const handleRewrite = async () => {
        setIsRewriting(true);
        setRewrittenContent(null);

        try {
            const { result } = await callClauseAI('rewrite', { style: selectedStyle });
            setRewrittenContent(result);
            onRewrite?.(result, selectedStyle);
        } catch (error) {
            console.error('Clause rewrite error:', error);
            setRewrittenContent("Sorry, I couldn't reach the AI service. Please check the MINIMAX_API_KEY configuration and try again.");
        } finally {
            setIsRewriting(false);
        }
    };

    const handleExplain = async () => {
        setIsRewriting(true);
        setExplanation(null);

        try {
            const { result } = await callClauseAI('explain');
            setExplanation(result);
            onExplain?.(result);
        } catch (error) {
            console.error('Clause explain error:', error);
            setExplanation("Sorry, I couldn't reach the AI service. Please check the MINIMAX_API_KEY configuration and try again.");
        } finally {
            setIsRewriting(false);
        }
    };

    const handleSuggestVariables = async () => {
        setIsRewriting(true);
        setVariableSuggestions([]);

        try {
            const { suggestions } = await callClauseAI('variables');
            setVariableSuggestions(suggestions);
            onSuggestVariables?.(suggestions);
        } catch (error) {
            console.error('Clause variable suggestion error:', error);
        } finally {
            setIsRewriting(false);
        }
    };

    return (
        <div className="los-clause-ai border rounded-lg bg-card">
            {/* Tab Header */}
            <div className="flex border-b">
                <button
                    onClick={() => setActiveTab('rewrite')}
                    className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'rewrite'
                            ? 'text-primary border-b-2 border-primary bg-primary/5'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                >
                    <div className="flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Rewrite
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab('explain')}
                    className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'explain'
                            ? 'text-primary border-b-2 border-primary bg-primary/5'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                >
                    <div className="flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Explain
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab('variables')}
                    className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'variables'
                            ? 'text-primary border-b-2 border-primary bg-primary/5'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                >
                    <div className="flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                        </svg>
                        Variables
                    </div>
                </button>
            </div>

            {/* Tab Content */}
            <div className="p-4">
                {/* Rewrite Tab */}
                {activeTab === 'rewrite' && (
                    <div className="space-y-4">
                        <p className="text-xs text-muted-foreground">
                            Select a rewrite style to transform this clause. AI will maintain legal validity while adjusting tone and protection level.
                        </p>

                        {/* Rewrite Style Options */}
                        <div className="grid grid-cols-2 gap-2">
                            {REWRITE_OPTIONS.map((option) => (
                                <button
                                    key={option.style}
                                    onClick={() => setSelectedStyle(option.style)}
                                    className={`p-3 rounded-lg border text-left transition-all ${selectedStyle === option.style
                                            ? 'bg-primary/5 border-primary/30'
                                            : 'bg-muted/50 border-transparent hover:border-border'
                                        }`}
                                >
                                    <div className="flex items-start gap-2">
                                        <svg className={`w-4 h-4 mt-0.5 flex-shrink-0 ${selectedStyle === option.style ? 'text-primary' : 'text-muted-foreground'
                                            }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={option.icon} />
                                        </svg>
                                        <div className="min-w-0">
                                            <div className="text-xs font-medium truncate">{option.style}</div>
                                            <div className="text-[10px] text-muted-foreground line-clamp-2">{option.description}</div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Rewrite Button */}
                        <button
                            onClick={handleRewrite}
                            disabled={isRewriting}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isRewriting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                    Rewriting...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                    Rewrite with AI
                                </>
                            )}
                        </button>

                        {/* Rewritten Content */}
                        {rewrittenContent && (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-success">Rewritten Successfully</span>
                                    <button className="text-xs text-primary hover:underline">Apply to Clause</button>
                                </div>
                                <div className="p-3 rounded-lg bg-muted/50 font-mono text-xs whitespace-pre-wrap">
                                    {rewrittenContent}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Explain Tab */}
                {activeTab === 'explain' && (
                    <div className="space-y-4">
                        <p className="text-xs text-muted-foreground">
                            Get a plain English explanation of what this clause means and how it affects you.
                        </p>

                        <button
                            onClick={handleExplain}
                            disabled={isRewriting}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isRewriting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                    Explain This Clause
                                </>
                            )}
                        </button>

                        {explanation && (
                            <div className="prose prose-xs max-w-none p-3 rounded-lg bg-muted/50 text-xs">
                                <div className="whitespace-pre-wrap">{explanation}</div>
                            </div>
                        )}
                    </div>
                )}

                {/* Variables Tab */}
                {activeTab === 'variables' && (
                    <div className="space-y-4">
                        <p className="text-xs text-muted-foreground">
                            Suggest customizable variables that can be adapted when inserting this clause into contracts.
                        </p>

                        <button
                            onClick={handleSuggestVariables}
                            disabled={isRewriting}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isRewriting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                    Suggest Variables
                                </>
                            )}
                        </button>

                        {variableSuggestions.length > 0 && (
                            <div className="space-y-2">
                                {variableSuggestions.map((suggestion, idx) => (
                                    <div key={idx} className="p-3 rounded-lg border bg-muted/50">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium">{suggestion.label}</span>
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                                                {suggestion.type}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-[10px] text-muted-foreground">{suggestion.description}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default ClauseAI;
