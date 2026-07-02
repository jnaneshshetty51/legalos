'use client';

import React, { useState } from 'react';
import { type Clause, type ClauseStatus } from '@/lib/clause-library-core';

interface ClauseApprovalProps {
    clause: Clause;
    isOpen: boolean;
    onClose: () => void;
    onApprove: (clauseId: string, approved: boolean, comments?: string) => void;
}

export function ClauseApproval({ clause, isOpen, onClose, onApprove }: ClauseApprovalProps) {
    const [comments, setComments] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showRejectForm, setShowRejectForm] = useState(false);

    const handleApprove = async () => {
        setIsSubmitting(true);
        await new Promise((resolve) => setTimeout(resolve, 800));
        onApprove(clause.id, true);
        setIsSubmitting(false);
        onClose();
    };

    const handleReject = async () => {
        if (!comments.trim()) return;
        setIsSubmitting(true);
        await new Promise((resolve) => setTimeout(resolve, 800));
        onApprove(clause.id, false, comments);
        setIsSubmitting(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
            <div className="h-full flex items-center justify-center p-4">
                <div className="w-full max-w-lg bg-card rounded-lg border shadow-lg">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b">
                        <div>
                            <h2 className="text-lg font-semibold">Clause Review</h2>
                            <p className="text-xs text-muted-foreground">
                                {clause.status === 'Review' ? 'Review and approve' : 'View approval status'}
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
                    <div className="p-6 space-y-6">
                        {/* Clause Preview */}
                        <div className="p-4 rounded-lg bg-muted/50 border space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-medium">{clause.title}</h3>
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${clause.riskLevel === 'Low' ? 'bg-success/10 text-success' :
                                        clause.riskLevel === 'Medium' ? 'bg-warning/10 text-warning' :
                                            clause.riskLevel === 'High' ? 'bg-orange-500/10 text-orange-600' :
                                                'bg-destructive/10 text-destructive'
                                    }`}>
                                    {clause.riskLevel} Risk
                                </span>
                            </div>
                            <p className="text-sm text-muted-foreground">{clause.summary}</p>
                            <div className="flex flex-wrap gap-2">
                                <span className="px-2 py-0.5 rounded bg-muted text-xs">{clause.category}</span>
                                <span className="px-2 py-0.5 rounded bg-muted text-xs">Version {clause.version}</span>
                                <span className="px-2 py-0.5 rounded bg-muted text-xs">Used in {clause.usageCount} contracts</span>
                            </div>
                        </div>

                        {/* Clause Content */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Clause Content</label>
                            <div className="p-3 rounded-lg border bg-background max-h-48 overflow-y-auto">
                                <pre className="text-xs whitespace-pre-wrap font-mono">{clause.content}</pre>
                            </div>
                        </div>

                        {/* Variables */}
                        {clause.variables.length > 0 && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Customizable Variables</label>
                                <div className="flex flex-wrap gap-2">
                                    {clause.variables.map((v) => (
                                        <span key={v.name} className="px-2 py-1 rounded bg-primary/10 text-primary text-xs">
                                            {v.label}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Legal References */}
                        {clause.references.length > 0 && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Legal References</label>
                                <div className="space-y-1">
                                    {clause.references.map((ref, idx) => (
                                        <div key={idx} className="text-xs text-muted-foreground">
                                            <span className="font-medium">{ref.act}</span>
                                            {ref.section && <span> - {ref.section}</span>}
                                            {ref.description && <p className="text-muted-foreground/70">{ref.description}</p>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Reject Form */}
                        {showRejectForm && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Rejection Comments (Required)</label>
                                <textarea
                                    value={comments}
                                    onChange={(e) => setComments(e.target.value)}
                                    placeholder="Please explain why this clause is being rejected and what changes are needed..."
                                    className="w-full h-24 p-3 rounded-lg border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                />
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-4 border-t">
                            {clause.status === 'Review' ? (
                                <>
                                    {showRejectForm ? (
                                        <>
                                            <button
                                                onClick={() => setShowRejectForm(false)}
                                                className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={handleReject}
                                                disabled={isSubmitting || !comments.trim()}
                                                className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium bg-destructive text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50 transition-colors"
                                            >
                                                {isSubmitting ? 'Rejecting...' : 'Reject'}
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                onClick={() => setShowRejectForm(true)}
                                                className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                                            >
                                                Reject
                                            </button>
                                            <button
                                                onClick={handleApprove}
                                                disabled={isSubmitting}
                                                className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium bg-success text-success-foreground hover:bg-success/90 disabled:opacity-50 transition-colors"
                                            >
                                                {isSubmitting ? (
                                                    <span className="flex items-center justify-center gap-2">
                                                        <div className="w-4 h-4 border-2 border-success-foreground/30 border-t-success-foreground rounded-full animate-spin" />
                                                        Approving...
                                                    </span>
                                                ) : (
                                                    'Approve'
                                                )}
                                            </button>
                                        </>
                                    )}
                                </>
                            ) : (
                                <button
                                    onClick={onClose}
                                    className="w-full px-4 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                                >
                                    Close
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ClauseApproval;
