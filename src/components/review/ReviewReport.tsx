// Review Report Component - Comprehensive document review report
'use client';

import React, { useState } from 'react';
import {
    FileText, Download, Share2, Printer, Clock, User,
    AlertTriangle, CheckCircle, FileX, Scale, Shield,
    ChevronDown, ChevronRight, ExternalLink, Mail, Copy
} from 'lucide-react';
import { ContractReview, RISK_CATEGORIES } from '@/lib/mock-review-data';

interface ReviewReportProps {
    review: ContractReview;
    onExport?: (format: 'pdf' | 'docx' | 'html' | 'markdown') => void;
    onShare?: () => void;
}

export default function ReviewReport({ review, onExport, onShare }: ReviewReportProps) {
    const [expandedSections, setExpandedSections] = useState<Set<string>>(
        new Set(['summary', 'risks', 'clauses', 'missing'])
    );
    const [selectedFormat, setSelectedFormat] = useState<'pdf' | 'docx' | 'html' | 'markdown'>('pdf');

    const toggleSection = (section: string) => {
        const newExpanded = new Set(expandedSections);
        if (newExpanded.has(section)) {
            newExpanded.delete(section);
        } else {
            newExpanded.add(section);
        }
        setExpandedSections(newExpanded);
    };

    const getRiskColor = (risk: string) => {
        switch (risk) {
            case 'Critical': return '#DC2626';
            case 'High': return '#EA580C';
            case 'Medium': return '#CA8A04';
            case 'Low': return '#16A34A';
            default: return '#666';
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return '#16a34a';
        if (score >= 60) return '#ca8a04';
        if (score >= 40) return '#ea580c';
        return '#dc2626';
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <>
            <style>{`
        .review-report {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #fafafa;
        }

        .review-report-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          background: white;
          border-bottom: 1px solid #e0e0e0;
        }

        .review-report-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .review-report-title h2 {
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0;
        }

        .review-report-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 500;
        }

        .review-report-actions {
          display: flex;
          gap: 8px;
        }

        .review-report-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .review-report-btn-secondary {
          background: white;
          border: 1px solid #e0e0e0;
          color: #333;
        }

        .review-report-btn-secondary:hover {
          background: #f5f5f5;
        }

        .review-report-btn-primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          color: white;
        }

        .review-report-btn-primary:hover {
          opacity: 0.9;
        }

        .review-report-export-dropdown {
          position: relative;
        }

        .review-report-export-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 4px;
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 10px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
          overflow: hidden;
          z-index: 100;
          min-width: 180px;
        }

        .review-report-export-option {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          font-size: 13px;
          color: #333;
          cursor: pointer;
          transition: background 0.2s;
        }

        .review-report-export-option:hover {
          background: #f5f5f5;
        }

        .review-report-export-option.active {
          background: #f0f0ff;
          color: #6366f1;
        }

        .review-report-body {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
        }

        .review-report-section {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .review-report-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .review-report-section-header:hover {
          background: #f9f9f9;
        }

        .review-report-section-title {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 15px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .review-report-section-count {
          font-size: 12px;
          color: #666;
          font-weight: normal;
        }

        .review-report-section-toggle {
          color: #666;
        }

        .review-report-section-content {
          padding: 0 20px 20px 20px;
        }

        .review-report-metadata {
          display: flex;
          gap: 24px;
          padding: 16px;
          background: #f9f9f9;
          border-radius: 8px;
          margin-bottom: 16px;
        }

        .review-report-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .review-report-meta-item svg {
          color: #666;
        }

        .review-report-meta-item span {
          font-size: 13px;
          color: #333;
        }

        .review-report-meta-item strong {
          font-weight: 600;
        }

        .review-report-summary-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }

        .review-report-summary-card {
          padding: 16px;
          background: #f9f9f9;
          border-radius: 10px;
          text-align: center;
        }

        .review-report-summary-value {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .review-report-summary-label {
          font-size: 12px;
          color: #666;
        }

        .review-report-exec-summary {
          padding: 16px;
          background: linear-gradient(135deg, #f8f9ff 0%, #f0f0ff 100%);
          border-radius: 10px;
          border-left: 4px solid #6366f1;
        }

        .review-report-exec-summary p {
          font-size: 14px;
          color: #333;
          line-height: 1.7;
          margin: 0;
        }

        .review-report-risk-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .review-report-risk-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
          background: #f9f9f9;
          border-radius: 8px;
        }

        .review-report-risk-indicator {
          width: 4px;
          height: 100%;
          min-height: 32px;
          border-radius: 2px;
          flex-shrink: 0;
        }

        .review-report-risk-content {
          flex: 1;
        }

        .review-report-risk-title {
          font-size: 13px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .review-report-risk-desc {
          font-size: 12px;
          color: #666;
          margin-top: 4px;
        }

        .review-report-clause-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .review-report-clause-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          background: #f9f9f9;
          border-radius: 8px;
        }

        .review-report-clause-info {
          flex: 1;
        }

        .review-report-clause-title {
          font-size: 13px;
          font-weight: 500;
          color: #1a1a1a;
        }

        .review-report-clause-category {
          font-size: 11px;
          color: #666;
          margin-top: 2px;
        }
      `}</style>

            <div className="review-report">
                <div className="review-report-header">
                    <div className="review-report-title">
                        <FileText size={22} />
                        <h2>Review Report</h2>
                        <span
                            className="review-report-badge"
                            style={{
                                backgroundColor: `${getScoreColor(review.overallScore)}20`,
                                color: getScoreColor(review.overallScore)
                            }}
                        >
                            <Shield size={12} />
                            {review.overallScore}/100
                        </span>
                    </div>
                    <div className="review-report-actions">
                        <button className="review-report-btn review-report-btn-secondary" onClick={() => window.print()}>
                            <Printer size={14} />
                            Print
                        </button>
                        <button className="review-report-btn review-report-btn-secondary" onClick={onShare}>
                            <Share2 size={14} />
                            Share
                        </button>
                        <div className="review-report-export-dropdown">
                            <button className="review-report-btn review-report-btn-primary">
                                <Download size={14} />
                                Export
                            </button>
                        </div>
                    </div>
                </div>

                <div className="review-report-body">
                    {/* Executive Summary Section */}
                    <div className="review-report-section">
                        <div
                            className="review-report-section-header"
                            onClick={() => toggleSection('summary')}
                        >
                            <div className="review-report-section-title">
                                <FileText size={18} />
                                Executive Summary
                            </div>
                            <div className="review-report-section-toggle">
                                {expandedSections.has('summary') ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                            </div>
                        </div>
                        {expandedSections.has('summary') && (
                            <div className="review-report-section-content">
                                <div className="review-report-metadata">
                                    <div className="review-report-meta-item">
                                        <FileText size={14} />
                                        <span><strong>{review.documentName}</strong></span>
                                    </div>
                                    <div className="review-report-meta-item">
                                        <Clock size={14} />
                                        <span>{formatDate(review.uploadedAt)}</span>
                                    </div>
                                    <div className="review-report-meta-item">
                                        <User size={14} />
                                        <span>{review.documentType}</span>
                                    </div>
                                </div>

                                <div className="review-report-summary-grid">
                                    <div className="review-report-summary-card">
                                        <div
                                            className="review-report-summary-value"
                                            style={{ color: getScoreColor(review.overallScore) }}
                                        >
                                            {review.overallScore}
                                        </div>
                                        <div className="review-report-summary-label">Overall Score</div>
                                    </div>
                                    <div className="review-report-summary-card">
                                        <div
                                            className="review-report-summary-value"
                                            style={{ color: getRiskColor(review.overallRisk) }}
                                        >
                                            {review.overallRisk}
                                        </div>
                                        <div className="review-report-summary-label">Risk Level</div>
                                    </div>
                                    <div className="review-report-summary-card">
                                        <div className="review-report-summary-value">
                                            {review.clauses.length}
                                        </div>
                                        <div className="review-report-summary-label">Clauses Analyzed</div>
                                    </div>
                                    <div className="review-report-summary-card">
                                        <div className="review-report-summary-value">
                                            {review.missingClauses.length}
                                        </div>
                                        <div className="review-report-summary-label">Missing Clauses</div>
                                    </div>
                                </div>

                                <div className="review-report-exec-summary">
                                    <p>{review.executiveSummary}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Risk Summary Section */}
                    <div className="review-report-section">
                        <div
                            className="review-report-section-header"
                            onClick={() => toggleSection('risks')}
                        >
                            <div className="review-report-section-title">
                                <AlertTriangle size={18} />
                                Risk Assessment
                                <span className="review-report-section-count">({review.risks.length} risks)</span>
                            </div>
                            <div className="review-report-section-toggle">
                                {expandedSections.has('risks') ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                            </div>
                        </div>
                        {expandedSections.has('risks') && (
                            <div className="review-report-section-content">
                                <div className="review-report-risk-list">
                                    {review.risks.slice(0, 5).map((risk, idx) => (
                                        <div key={idx} className="review-report-risk-item">
                                            <div
                                                className="review-report-risk-indicator"
                                                style={{ backgroundColor: getRiskColor(risk.risk) }}
                                            />
                                            <div className="review-report-risk-content">
                                                <div className="review-report-risk-title">{risk.title}</div>
                                                <div className="review-report-risk-desc">{risk.description}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Clause Analysis Section */}
                    <div className="review-report-section">
                        <div
                            className="review-report-section-header"
                            onClick={() => toggleSection('clauses')}
                        >
                            <div className="review-report-section-title">
                                <Scale size={18} />
                                Clause Analysis
                                <span className="review-report-section-count">({review.clauses.length} clauses)</span>
                            </div>
                            <div className="review-report-section-toggle">
                                {expandedSections.has('clauses') ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                            </div>
                        </div>
                        {expandedSections.has('clauses') && (
                            <div className="review-report-section-content">
                                <div className="review-report-clause-list">
                                    {review.clauses.map(clause => (
                                        <div key={clause.id} className="review-report-clause-item">
                                            <div
                                                style={{
                                                    width: 8,
                                                    height: 8,
                                                    borderRadius: '50%',
                                                    backgroundColor: getRiskColor(clause.risk),
                                                    flexShrink: 0
                                                }}
                                            />
                                            <div className="review-report-clause-info">
                                                <div className="review-report-clause-title">{clause.title}</div>
                                                <div className="review-report-clause-category">{clause.category} • Page {clause.pageNumber}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Missing Clauses Section */}
                    <div className="review-report-section">
                        <div
                            className="review-report-section-header"
                            onClick={() => toggleSection('missing')}
                        >
                            <div className="review-report-section-title">
                                <FileX size={18} />
                                Missing Clauses
                                <span className="review-report-section-count">({review.missingClauses.length} detected)</span>
                            </div>
                            <div className="review-report-section-toggle">
                                {expandedSections.has('missing') ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                            </div>
                        </div>
                        {expandedSections.has('missing') && (
                            <div className="review-report-section-content">
                                <div className="review-report-clause-list">
                                    {review.missingClauses.map((clause, idx) => (
                                        <div key={idx} className="review-report-clause-item">
                                            <div
                                                style={{
                                                    width: 8,
                                                    height: 8,
                                                    borderRadius: '50%',
                                                    backgroundColor: getRiskColor(clause.importance),
                                                    flexShrink: 0
                                                }}
                                            />
                                            <div className="review-report-clause-info">
                                                <div className="review-report-clause-title">{clause.title}</div>
                                                <div className="review-report-clause-category">{clause.category} • {clause.importance} priority</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
