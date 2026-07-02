// Clause Analysis Component - Detailed breakdown of contract clauses
'use client';

import React, { useState } from 'react';
import {
    AlertTriangle, CheckCircle, AlertCircle, Info, ChevronDown,
    ChevronUp, Scale, BookOpen, Lightbulb, ArrowRight, FileText
} from 'lucide-react';
import { Clause } from '@/lib/mock-review-data';

interface ClauseAnalysisProps {
    clauses: Clause[];
    onSelectClause: (clause: Clause) => void;
    onCompareClause?: (clause: Clause) => void;
    selectedClauseId?: string;
}

const RISK_CONFIG = {
    Critical: { color: '#DC2626', bgColor: '#FEE2E2', icon: AlertTriangle, label: 'Critical' },
    High: { color: '#EA580C', bgColor: '#FFEDD5', icon: AlertCircle, label: 'High' },
    Medium: { color: '#CA8A04', bgColor: '#FEF9C3', icon: AlertTriangle, label: 'Medium' },
    Low: { color: '#16A34A', bgColor: '#DCFCE7', icon: CheckCircle, label: 'Low' }
};

export default function ClauseAnalysis({
    clauses,
    onSelectClause,
    onCompareClause,
    selectedClauseId
}: ClauseAnalysisProps) {
    const [expandedClause, setExpandedClause] = useState<string | null>(null);
    const [filterRisk, setFilterRisk] = useState<string>('all');
    const [filterCategory, setFilterCategory] = useState<string>('all');

    const categories = [...new Set(clauses.map(c => c.category))];

    const filteredClauses = clauses.filter(clause => {
        if (filterRisk !== 'all' && clause.risk !== filterRisk) return false;
        if (filterCategory !== 'all' && clause.category !== filterCategory) return false;
        return true;
    });

    const toggleExpand = (clauseId: string) => {
        setExpandedClause(expandedClause === clauseId ? null : clauseId);
    };

    const riskCounts = {
        Critical: clauses.filter(c => c.risk === 'Critical').length,
        High: clauses.filter(c => c.risk === 'High').length,
        Medium: clauses.filter(c => c.risk === 'Medium').length,
        Low: clauses.filter(c => c.risk === 'Low').length
    };

    return (
        <>
            <style>{`
        .clause-analysis {
          display: flex;
          flex-direction: column;
          gap: 20px;
          height: 100%;
        }

        .clause-analysis-header {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .clause-analysis-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .clause-analysis-title h3 {
          font-size: 16px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .clause-analysis-count {
          font-size: 13px;
          color: #666;
          font-weight: normal;
        }

        .clause-analysis-filters {
          display: flex;
          gap: 12px;
        }

        .clause-analysis-filter {
          flex: 1;
        }

        .clause-analysis-filter label {
          display: block;
          font-size: 12px;
          color: #666;
          margin-bottom: 4px;
        }

        .clause-analysis-filter select {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          font-size: 13px;
          background: white;
          cursor: pointer;
        }

        .clause-analysis-filter select:focus {
          outline: none;
          border-color: #6366f1;
        }

        .clause-analysis-summary {
          display: flex;
          gap: 8px;
        }

        .clause-analysis-risk-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 500;
        }

        .clause-analysis-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          overflow-y: auto;
          flex: 1;
          padding-right: 4px;
        }

        .clause-analysis-clause {
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          background: white;
          overflow: hidden;
          transition: all 0.2s;
        }

        .clause-analysis-clause:hover {
          border-color: #d0d0d0;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .clause-analysis-clause.selected {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .clause-analysis-clause.expanded {
          border-color: #6366f1;
        }

        .clause-clause-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          cursor: pointer;
        }

        .clause-risk-indicator {
          width: 4px;
          height: 100%;
          min-height: 40px;
          border-radius: 2px;
          flex-shrink: 0;
        }

        .clause-clause-content {
          flex: 1;
          min-width: 0;
        }

        .clause-clause-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .clause-clause-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .clause-clause-badge {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
        }

        .clause-clause-category {
          font-size: 12px;
          color: #666;
          margin-top: 4px;
        }

        .clause-clause-expand {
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

        .clause-clause-expand:hover {
          background: #e0e0e0;
          color: #333;
        }

        .clause-clause-expand.expanded {
          background: #6366f1;
          color: white;
        }

        .clause-clause-details {
          padding: 0 16px 16px 16px;
          border-top: 1px solid #f0f0f0;
          display: none;
        }

        .clause-clause-details.expanded {
          display: block;
        }

        .clause-detail-section {
          margin-top: 16px;
        }

        .clause-detail-label {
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

        .clause-detail-text {
          font-size: 13px;
          color: #333;
          line-height: 1.6;
        }

        .clause-plain-english {
          padding: 12px;
          background: #f8f9ff;
          border-radius: 8px;
          border-left: 3px solid #6366f1;
        }

        .clause-plain-english p {
          margin: 0;
          font-size: 13px;
          color: #333;
          line-height: 1.6;
        }

        .clause-original-text {
          padding: 12px;
          background: #fafafa;
          border-radius: 8px;
          font-size: 12px;
          color: #555;
          line-height: 1.7;
          max-height: 150px;
          overflow-y: auto;
        }

        .clause-risk-reasons {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .clause-risk-reason {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 13px;
          color: #333;
        }

        .clause-risk-reason svg {
          color: #f59e0b;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .clause-laws {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .clause-law-tag {
          padding: 4px 10px;
          background: #f0f0f0;
          border-radius: 4px;
          font-size: 11px;
          color: #555;
        }

        .clause-actions {
          display: flex;
          gap: 8px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #f0f0f0;
        }

        .clause-action-btn {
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

        .clause-action-btn.primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          color: white;
        }

        .clause-action-btn.primary:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .clause-action-btn.secondary {
          background: white;
          border: 1px solid #e0e0e0;
          color: #333;
        }

        .clause-action-btn.secondary:hover {
          background: #f5f5f5;
        }

        .clause-page-number {
          font-size: 11px;
          color: #999;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .clause-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          text-align: center;
        }

        .clause-empty-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #f5f5f5;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #999;
          margin-bottom: 12px;
        }

        .clause-empty h4 {
          font-size: 14px;
          font-weight: 600;
          color: #333;
          margin: 0 0 4px 0;
        }

        .clause-empty p {
          font-size: 13px;
          color: #666;
          margin: 0;
        }
      `}</style>

            <div className="clause-analysis">
                <div className="clause-analysis-header">
                    <div className="clause-analysis-title">
                        <h3>
                            <Scale size={18} />
                            Clause Analysis
                            <span className="clause-analysis-count">({clauses.length} clauses)</span>
                        </h3>
                    </div>

                    <div className="clause-analysis-summary">
                        {Object.entries(riskCounts).map(([risk, count]) => {
                            if (count === 0) return null;
                            const config = RISK_CONFIG[risk as keyof typeof RISK_CONFIG];
                            return (
                                <div
                                    key={risk}
                                    className="clause-analysis-risk-badge"
                                    style={{ backgroundColor: config.bgColor, color: config.color }}
                                >
                                    <span>{count}</span>
                                    <span>{risk}</span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="clause-analysis-filters">
                        <div className="clause-analysis-filter">
                            <label>Risk Level</label>
                            <select
                                value={filterRisk}
                                onChange={(e) => setFilterRisk(e.target.value)}
                            >
                                <option value="all">All Risks</option>
                                <option value="Critical">Critical</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>
                        <div className="clause-analysis-filter">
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
                    <div className="clause-empty">
                        <div className="clause-empty-icon">
                            <FileText size={24} />
                        </div>
                        <h4>No clauses match your filters</h4>
                        <p>Try adjusting your risk level or category filter</p>
                    </div>
                ) : (
                    <div className="clause-analysis-list">
                        {filteredClauses.map(clause => {
                            const riskConfig = RISK_CONFIG[clause.risk];
                            const RiskIcon = riskConfig.icon;
                            const isExpanded = expandedClause === clause.id;
                            const isSelected = selectedClauseId === clause.id;

                            return (
                                <div
                                    key={clause.id}
                                    className={`clause-analysis-clause ${isExpanded ? 'expanded' : ''} ${isSelected ? 'selected' : ''}`}
                                >
                                    <div
                                        className="clause-clause-header"
                                        onClick={() => {
                                            toggleExpand(clause.id);
                                            onSelectClause(clause);
                                        }}
                                    >
                                        <div
                                            className="clause-risk-indicator"
                                            style={{ backgroundColor: riskConfig.color }}
                                        />
                                        <div className="clause-clause-content">
                                            <div className="clause-clause-title-row">
                                                <span className="clause-clause-title">{clause.title}</span>
                                                <span
                                                    className="clause-clause-badge"
                                                    style={{ backgroundColor: riskConfig.bgColor, color: riskConfig.color }}
                                                >
                                                    <RiskIcon size={10} style={{ marginRight: 4 }} />
                                                    {riskConfig.label}
                                                </span>
                                                <span className="clause-page-number">
                                                    <FileText size={10} />
                                                    Page {clause.pageNumber}
                                                </span>
                                            </div>
                                            <div className="clause-clause-category">{clause.category}</div>
                                        </div>
                                        <button
                                            className={`clause-clause-expand ${isExpanded ? 'expanded' : ''}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleExpand(clause.id);
                                            }}
                                        >
                                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </button>
                                    </div>

                                    <div className={`clause-clause-details ${isExpanded ? 'expanded' : ''}`}>
                                        <div className="clause-detail-section">
                                            <div className="clause-detail-label">
                                                <Lightbulb size={12} />
                                                Plain English Summary
                                            </div>
                                            <div className="clause-plain-english">
                                                <p>{clause.plainEnglish}</p>
                                            </div>
                                        </div>

                                        <div className="clause-detail-section">
                                            <div className="clause-detail-label">
                                                <BookOpen size={12} />
                                                Original Clause Text
                                            </div>
                                            <div className="clause-original-text">
                                                {clause.originalText}
                                            </div>
                                        </div>

                                        {clause.riskReasons.length > 0 && (
                                            <div className="clause-detail-section">
                                                <div className="clause-detail-label">
                                                    <AlertTriangle size={12} />
                                                    Risk Factors
                                                </div>
                                                <div className="clause-risk-reasons">
                                                    {clause.riskReasons.map((reason, idx) => (
                                                        <div key={idx} className="clause-risk-reason">
                                                            <AlertCircle size={14} />
                                                            <span>{reason}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {clause.referencedLaws.length > 0 && (
                                            <div className="clause-detail-section">
                                                <div className="clause-detail-label">
                                                    <BookOpen size={12} />
                                                    Referenced Laws
                                                </div>
                                                <div className="clause-laws">
                                                    {clause.referencedLaws.map((law, idx) => (
                                                        <span key={idx} className="clause-law-tag">{law}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="clause-detail-section">
                                            <div className="clause-detail-label">
                                                <Info size={12} />
                                                Business Impact
                                            </div>
                                            <div className="clause-detail-text">{clause.businessImpact}</div>
                                        </div>

                                        <div className="clause-detail-section">
                                            <div className="clause-detail-label">
                                                <Lightbulb size={12} />
                                                AI Recommendation
                                            </div>
                                            <div className="clause-detail-text">{clause.recommendation}</div>
                                        </div>

                                        {clause.suggestedRewrite && (
                                            <div className="clause-actions">
                                                <button
                                                    className="clause-action-btn primary"
                                                    onClick={() => onCompareClause?.(clause)}
                                                >
                                                    <ArrowRight size={14} />
                                                    View Suggested Rewrite
                                                </button>
                                            </div>
                                        )}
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
