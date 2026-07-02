// Missing Clauses Component - Detection and recommendations for absent contract provisions
'use client';

import React, { useState } from 'react';
import {
    FileX, AlertTriangle, CheckCircle, Plus, ChevronDown,
    ChevronUp, Lightbulb, BookOpen, ArrowRight, Sparkles
} from 'lucide-react';
import { MissingClause } from '@/lib/mock-review-data';

interface MissingClausesProps {
    missingClauses: MissingClause[];
    onInsertClause?: (clause: MissingClause) => void;
    onViewComparison?: (clause: MissingClause) => void;
}

const IMPORTANCE_CONFIG = {
    Critical: {
        color: '#DC2626',
        bgColor: '#FEE2E2',
        textColor: '#991b1b',
        icon: AlertTriangle,
        label: 'Critical',
        description: 'Must add before signing'
    },
    High: {
        color: '#EA580C',
        bgColor: '#FFEDD5',
        textColor: '#9a3412',
        icon: AlertTriangle,
        label: 'High',
        description: 'Important to add'
    },
    Medium: {
        color: '#CA8A04',
        bgColor: '#FEF9C3',
        textColor: '#854d0e',
        icon: Lightbulb,
        label: 'Medium',
        description: 'Consider adding'
    },
    Low: {
        color: '#16A34A',
        bgColor: '#DCFCE7',
        textColor: '#166534',
        icon: CheckCircle,
        label: 'Low',
        description: 'Nice to have'
    }
};

export default function MissingClauses({
    missingClauses,
    onInsertClause,
    onViewComparison
}: MissingClausesProps) {
    const [expandedClause, setExpandedClause] = useState<string | null>(null);
    const [filterImportance, setFilterImportance] = useState<string>('all');
    const [filterCategory, setFilterCategory] = useState<string>('all');

    const categories = [...new Set(missingClauses.map(c => c.category))];

    const filteredClauses = missingClauses.filter(clause => {
        if (filterImportance !== 'all' && clause.importance !== filterImportance) return false;
        if (filterCategory !== 'all' && clause.category !== filterCategory) return false;
        return true;
    });

    const toggleExpand = (clauseTitle: string) => {
        setExpandedClause(expandedClause === clauseTitle ? null : clauseTitle);
    };

    const importanceCounts = {
        Critical: missingClauses.filter(c => c.importance === 'Critical').length,
        High: missingClauses.filter(c => c.importance === 'High').length,
        Medium: missingClauses.filter(c => c.importance === 'Medium').length,
        Low: missingClauses.filter(c => c.importance === 'Low').length
    };

    const criticalCount = missingClauses.filter(c => c.importance === 'Critical' || c.importance === 'High').length;

    return (
        <>
            <style>{`
        .missing-clauses {
          display: flex;
          flex-direction: column;
          gap: 20px;
          height: 100%;
        }

        .missing-clauses-header {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .missing-clauses-title {
          font-size: 16px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .missing-clauses-alert {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: linear-gradient(135deg, #fff7ed 0%, white 100%);
          border: 1px solid #fed7aa;
          border-radius: 12px;
        }

        .missing-clauses-alert-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #fff7ed;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ea580c;
          flex-shrink: 0;
        }

        .missing-clauses-alert-content h4 {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 4px 0;
        }

        .missing-clauses-alert-content p {
          font-size: 13px;
          color: #666;
          margin: 0;
        }

        .missing-clauses-summary {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .missing-clauses-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 500;
        }

        .missing-clauses-filters {
          display: flex;
          gap: 12px;
        }

        .missing-clauses-filter {
          flex: 1;
        }

        .missing-clauses-filter label {
          display: block;
          font-size: 12px;
          color: #666;
          margin-bottom: 4px;
        }

        .missing-clauses-filter select {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          font-size: 13px;
          background: white;
          cursor: pointer;
        }

        .missing-clauses-filter select:focus {
          outline: none;
          border-color: #6366f1;
        }

        .missing-clauses-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          overflow-y: auto;
          flex: 1;
          padding-right: 4px;
        }

        .missing-clause-card {
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          background: white;
          overflow: hidden;
          transition: all 0.2s;
        }

        .missing-clause-card:hover {
          border-color: #d0d0d0;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .missing-clause-card.expanded {
          border-color: #6366f1;
        }

        .missing-clause-card.critical {
          border-left: 4px solid #dc2626;
        }

        .missing-clause-card.high {
          border-left: 4px solid #ea580c;
        }

        .missing-clause-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          cursor: pointer;
        }

        .missing-clause-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .missing-clause-content {
          flex: 1;
          min-width: 0;
        }

        .missing-clause-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .missing-clause-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .missing-clause-badge {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
        }

        .missing-clause-category {
          font-size: 12px;
          color: #666;
          margin-top: 4px;
        }

        .missing-clause-reason-preview {
          font-size: 13px;
          color: #555;
          margin-top: 8px;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .missing-clause-expand {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: none;
          background: #f5f5f5;
          cursor: pointer;
          color: #666;
          flex-shrink: 0;
          transition: all 0.2s;
        }

        .missing-clause-expand:hover {
          background: #e0e0e0;
          color: #333;
        }

        .missing-clause-expand.expanded {
          background: #6366f1;
          color: white;
        }

        .missing-clause-details {
          padding: 0 16px 16px 16px;
          border-top: 1px solid #f0f0f0;
          display: none;
        }

        .missing-clause-details.expanded {
          display: block;
        }

        .missing-clause-section {
          margin-top: 16px;
        }

        .missing-clause-label {
          font-size: 11px;
          font-weight: 600;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .missing-clause-text {
          padding: 12px;
          background: #f8f9ff;
          border-radius: 8px;
          border-left: 3px solid #6366f1;
          font-size: 13px;
          color: #333;
          line-height: 1.6;
          max-height: 200px;
          overflow-y: auto;
        }

        .missing-clause-reason {
          font-size: 13px;
          color: #333;
          line-height: 1.6;
        }

        .missing-clause-actions {
          display: flex;
          gap: 8px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #f0f0f0;
        }

        .missing-clause-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .missing-clause-btn.primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          color: white;
        }

        .missing-clause-btn.primary:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .missing-clause-btn.secondary {
          background: white;
          border: 1px solid #e0e0e0;
          color: #333;
        }

        .missing-clause-btn.secondary:hover {
          background: #f5f5f5;
        }

        .missing-clauses-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          text-align: center;
        }

        .missing-clauses-empty-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #dcfce7;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #16a34a;
          margin-bottom: 12px;
        }

        .missing-clauses-empty h4 {
          font-size: 14px;
          font-weight: 600;
          color: #333;
          margin: 0 0 4px 0;
        }

        .missing-clauses-empty p {
          font-size: 13px;
          color: #666;
          margin: 0;
        }
      `}</style>

            <div className="missing-clauses">
                <div className="missing-clauses-header">
                    <div className="missing-clauses-title">
                        <FileX size={18} />
                        Missing Clauses
                        <span style={{ fontWeight: 'normal', color: '#666', fontSize: '14px' }}>
                            ({missingClauses.length} detected)
                        </span>
                    </div>

                    {criticalCount > 0 && (
                        <div className="missing-clauses-alert">
                            <div className="missing-clauses-alert-icon">
                                <AlertTriangle size={24} />
                            </div>
                            <div className="missing-clauses-alert-content">
                                <h4>{criticalCount} critical clause{criticalCount !== 1 ? 's' : ''} missing</h4>
                                <p>These clauses are essential for comprehensive protection. Add them before signing.</p>
                            </div>
                        </div>
                    )}

                    <div className="missing-clauses-summary">
                        {Object.entries(importanceCounts).map(([importance, count]) => {
                            if (count === 0) return null;
                            const config = IMPORTANCE_CONFIG[importance as keyof typeof IMPORTANCE_CONFIG];
                            return (
                                <div
                                    key={importance}
                                    className="missing-clauses-badge"
                                    style={{ backgroundColor: config.bgColor, color: config.textColor }}
                                >
                                    <span>{count}</span>
                                    <span>{importance}</span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="missing-clauses-filters">
                        <div className="missing-clauses-filter">
                            <label>Importance</label>
                            <select
                                value={filterImportance}
                                onChange={(e) => setFilterImportance(e.target.value)}
                            >
                                <option value="all">All Levels</option>
                                <option value="Critical">Critical</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>
                        <div className="missing-clauses-filter">
                            <label>Category</label>
                            <select
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value)}
                            >
                                <option value="all">All Categories</option>
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {filteredClauses.length === 0 ? (
                    <div className="missing-clauses-empty">
                        <div className="missing-clauses-empty-icon">
                            <CheckCircle size={24} />
                        </div>
                        <h4>No missing clauses detected</h4>
                        <p>Your contract appears to have all essential clauses covered.</p>
                    </div>
                ) : (
                    <div className="missing-clauses-list">
                        {filteredClauses.map(clause => {
                            const config = IMPORTANCE_CONFIG[clause.importance];
                            const Icon = config.icon;
                            const isExpanded = expandedClause === clause.title;

                            return (
                                <div
                                    key={clause.title}
                                    className={`missing-clause-card ${clause.importance.toLowerCase()} ${isExpanded ? 'expanded' : ''}`}
                                >
                                    <div
                                        className="missing-clause-header"
                                        onClick={() => toggleExpand(clause.title)}
                                    >
                                        <div
                                            className="missing-clause-icon"
                                            style={{ backgroundColor: config.bgColor, color: config.color }}
                                        >
                                            <Icon size={18} />
                                        </div>
                                        <div className="missing-clause-content">
                                            <div className="missing-clause-title-row">
                                                <span className="missing-clause-title">{clause.title}</span>
                                                <span
                                                    className="missing-clause-badge"
                                                    style={{ backgroundColor: config.bgColor, color: config.textColor }}
                                                >
                                                    {config.label}
                                                </span>
                                            </div>
                                            <div className="missing-clause-category">{clause.category}</div>
                                            <div className="missing-clause-reason-preview">{clause.reason}</div>
                                        </div>
                                        <button
                                            className={`missing-clause-expand ${isExpanded ? 'expanded' : ''}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleExpand(clause.title);
                                            }}
                                        >
                                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </button>
                                    </div>

                                    <div className={`missing-clause-details ${isExpanded ? 'expanded' : ''}`}>
                                        <div className="missing-clause-section">
                                            <div className="missing-clause-label">
                                                <Lightbulb size={12} />
                                                Why This Clause is Important
                                            </div>
                                            <div className="missing-clause-reason">{clause.reason}</div>
                                        </div>

                                        <div className="missing-clause-section">
                                            <div className="missing-clause-label">
                                                <BookOpen size={12} />
                                                Recommended Clause Text
                                            </div>
                                            <div className="missing-clause-text">
                                                {clause.recommendedText}
                                            </div>
                                        </div>

                                        <div className="missing-clause-actions">
                                            <button
                                                className="missing-clause-btn primary"
                                                onClick={() => onInsertClause?.(clause)}
                                            >
                                                <Plus size={14} />
                                                Add to Contract
                                            </button>
                                            <button
                                                className="missing-clause-btn secondary"
                                                onClick={() => onViewComparison?.(clause)}
                                            >
                                                <Sparkles size={14} />
                                                View Examples
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
