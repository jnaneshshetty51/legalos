'use client';

import React, { useState, useEffect } from 'react';
import { type Clause, type ClauseCategory, type ClauseRiskLevel, type ClauseStatus, type ContractType, type Industry, type Jurisdiction, type Variable } from '@/lib/clause-library-core';

interface ClauseEditorProps {
    clause?: Clause;
    isOpen: boolean;
    onClose: () => void;
    onSave: (clause: Partial<Clause>) => void;
    mode?: 'create' | 'edit';
}

const CATEGORIES: ClauseCategory[] = [
    'Employment', 'Commercial', 'Corporate', 'Technology', 'Finance',
    'Vendor', 'Real Estate', 'Compliance', 'Privacy', 'Litigation', 'Intellectual Property'
];

const CONTRACT_TYPES: ContractType[] = ['NDA', 'MSA', 'Employment', 'Freelancer', 'Vendor', 'Service', 'SaaS', 'Partnership', 'Shareholder', 'Consulting'];

const RISK_LEVELS: ClauseRiskLevel[] = ['Low', 'Medium', 'High', 'Critical'];

const STATUSES: ClauseStatus[] = ['Draft', 'Review', 'Approved', 'Published'];

export function ClauseEditor({ clause, isOpen, onClose, onSave, mode = 'create' }: ClauseEditorProps) {
    const [formData, setFormData] = useState({
        title: '',
        summary: '',
        purpose: '',
        content: '',
        category: 'Commercial' as ClauseCategory,
        contractTypes: [] as ContractType[],
        jurisdiction: 'India' as Jurisdiction,
        industry: 'General' as 'General' | Industry,
        riskLevel: 'Medium' as ClauseRiskLevel,
        keywords: [] as string[],
        variables: [] as Variable[],
        status: 'Draft' as ClauseStatus,
        isCompanyStandard: false
    });
    const [keywordInput, setKeywordInput] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (clause && mode === 'edit') {
            setFormData({
                title: clause.title,
                summary: clause.summary,
                purpose: clause.purpose,
                content: clause.content,
                category: clause.category,
                contractTypes: clause.contractTypes,
                jurisdiction: clause.jurisdiction,
                industry: clause.industry,
                riskLevel: clause.riskLevel,
                keywords: clause.keywords,
                variables: clause.variables,
                status: clause.status,
                isCompanyStandard: clause.isCompanyStandard
            });
        } else {
            setFormData({
                title: '',
                summary: '',
                purpose: '',
                content: '',
                category: 'Commercial',
                contractTypes: [],
                jurisdiction: 'India',
                industry: 'General',
                riskLevel: 'Medium',
                keywords: [],
                variables: [],
                status: 'Draft',
                isCompanyStandard: false
            });
        }
    }, [clause, mode, isOpen]);

    const handleAddKeyword = () => {
        if (keywordInput.trim() && !formData.keywords.includes(keywordInput.trim())) {
            setFormData({ ...formData, keywords: [...formData.keywords, keywordInput.trim()] });
            setKeywordInput('');
        }
    };

    const handleRemoveKeyword = (keyword: string) => {
        setFormData({ ...formData, keywords: formData.keywords.filter((k) => k !== keyword) });
    };

    const handleToggleContractType = (ct: ContractType) => {
        setFormData({
            ...formData,
            contractTypes: formData.contractTypes.includes(ct)
                ? formData.contractTypes.filter((c) => c !== ct)
                : [...formData.contractTypes, ct]
        });
    };

    const handleSave = async () => {
        setIsSaving(true);
        await new Promise((resolve) => setTimeout(resolve, 800));
        onSave(formData);
        setIsSaving(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
            <div className="h-full flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b bg-card">
                    <div>
                        <h2 className="text-lg font-semibold">
                            {mode === 'create' ? 'Create New Clause' : 'Edit Clause'}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            {mode === 'create' ? 'Add a new clause to your library' : 'Make changes to the clause'}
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
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="max-w-3xl mx-auto space-y-6">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-medium">Clause Title *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="e.g., Standard Confidentiality"
                                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-medium">Summary *</label>
                                <textarea
                                    value={formData.summary}
                                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                                    placeholder="Brief description of what this clause does..."
                                    rows={2}
                                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Category *</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value as ClauseCategory })}
                                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                >
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Risk Level *</label>
                                <select
                                    value={formData.riskLevel}
                                    onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value as ClauseRiskLevel })}
                                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                >
                                    {RISK_LEVELS.map((risk) => (
                                        <option key={risk} value={risk}>{risk}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ClauseStatus })}
                                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                >
                                    {STATUSES.map((status) => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Company Standard</label>
                                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-muted/50 cursor-pointer hover:bg-muted">
                                    <input
                                        type="checkbox"
                                        checked={formData.isCompanyStandard}
                                        onChange={(e) => setFormData({ ...formData, isCompanyStandard: e.target.checked })}
                                        className="rounded border-border text-primary focus:ring-primary/20"
                                    />
                                    <span className="text-sm">Mark as Company Standard</span>
                                </label>
                            </div>
                        </div>

                        {/* Contract Types */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Applicable Contract Types</label>
                            <div className="flex flex-wrap gap-2">
                                {CONTRACT_TYPES.map((ct) => (
                                    <button
                                        key={ct}
                                        onClick={() => handleToggleContractType(ct)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${formData.contractTypes.includes(ct)
                                            ? 'bg-primary/10 text-primary border border-primary/20'
                                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                            }`}
                                    >
                                        {ct}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Keywords */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Keywords</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={keywordInput}
                                    onChange={(e) => setKeywordInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                                    placeholder="Add a keyword..."
                                    className="flex-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                />
                                <button
                                    onClick={handleAddKeyword}
                                    className="px-3 py-2 rounded-lg bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors"
                                >
                                    Add
                                </button>
                            </div>
                            {formData.keywords.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {formData.keywords.map((keyword) => (
                                        <span
                                            key={keyword}
                                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-muted text-xs"
                                        >
                                            {keyword}
                                            <button
                                                onClick={() => handleRemoveKeyword(keyword)}
                                                className="text-muted-foreground hover:text-foreground"
                                            >
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Clause Content */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Clause Content *</label>
                            <textarea
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                placeholder="Enter the full clause text here. Use {{variable_name}} for customizable variables..."
                                rows={12}
                                className="w-full px-3 py-2 rounded-lg border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono"
                            />
                            <p className="text-xs text-muted-foreground">
                                Tip: Use {'{{variable_name}}'} syntax for customizable parts (e.g., {'{{notice_period}}'})
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t bg-muted/50 flex items-center justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving || !formData.title || !formData.content}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                    >
                        {isSaving ? (
                            <span className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                Saving...
                            </span>
                        ) : (
                            mode === 'create' ? 'Create Clause' : 'Save Changes'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ClauseEditor;
