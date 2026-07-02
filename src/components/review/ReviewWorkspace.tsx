// Review Workspace Component - Main workspace for AI Contract Due Diligence
'use client';

import React, { useState } from 'react';
import {
    FileText, AlertTriangle, Shield, Clock, Download, Share2,
    ChevronLeft, Layers, Scale, FileX, FileCheck, Bot, ArrowRight
} from 'lucide-react';
import { ContractReview, Clause } from '@/lib/mock-review-data';
import ClauseAnalysis from './ClauseAnalysis';
import RiskDashboard from './RiskDashboard';
import MissingClauses from './MissingClauses';
import ClauseExplanation from './ClauseExplanation';
import CompareView from './CompareView';
import ReviewReport from './ReviewReport';
import ShareReport from './ShareReport';

interface ReviewWorkspaceProps {
    review: ContractReview;
    onBack: () => void;
    onExport?: (format: string) => void;
}

type ActiveTab = 'overview' | 'clauses' | 'risks' | 'missing' | 'report';

export default function ReviewWorkspace({ review, onBack, onExport }: ReviewWorkspaceProps) {
    const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
    const [selectedClause, setSelectedClause] = useState<Clause | null>(null);
    const [showExplanation, setShowExplanation] = useState(false);
    const [showCompare, setShowCompare] = useState(false);
    const [showShare, setShowShare] = useState(false);
    const [showReport, setShowReport] = useState(false);

    const getScoreColor = (score: number) => {
        if (score >= 80) return '#16a34a';
        if (score >= 60) return '#ca8a04';
        if (score >= 40) return '#ea580c';
        return '#dc2626';
    };

    const getRiskColor = (risk: string) => {
        switch (risk) {
            case 'Critical': return '#dc2626';
            case 'High': return '#ea580c';
            case 'Medium': return '#ca8a04';
            case 'Low': return '#16a34a';
            default: return '#666';
        }
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: Bot },
        { id: 'clauses', label: 'Clauses', icon: FileText, count: review.clauses.length },
        { id: 'risks', label: 'Risks', icon: AlertTriangle, count: review.risks.length },
        { id: 'missing', label: 'Missing', icon: FileX, count: review.missingClauses.length },
        { id: 'report', label: 'Report', icon: FileCheck }
    ];

    const handleSelectClause = (clause: Clause) => {
        setSelectedClause(clause);
        setShowExplanation(true);
    };

    const handleCompareClause = (clause: Clause) => {
        setSelectedClause(clause);
        setShowExplanation(false);
        setShowCompare(true);
    };

    return (
        <>
            <style>{`
        .review-workspace {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #f5f5f5;
        }

        .review-workspace-header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 24px;
          background: white;
          border-bottom: 1px solid #e0e0e0;
        }

        .review-workspace-back {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: none;
          background: #f5f5f5;
          cursor: pointer;
          color: #666;
          transition: all 0.2s;
        }

        .review-workspace-back:hover {
          background: #e0e0e0;
          color: #333;
        }

        .review-workspace-info {
          flex: 1;
        }

        .review-workspace-title {
          font-size: 16px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .review-workspace-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 4px;
        }

        .review-workspace-meta-item {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: #666;
        }

        .review-workspace-score {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .review-workspace-score-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
        }

        .review-workspace-score-value {
          font-size: 20px;
          font-weight: 700;
        }

        .review-workspace-actions {
          display: flex;
          gap: 8px;
        }

        .review-workspace-btn {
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

        .review-workspace-btn-secondary {
          background: white;
          border: 1px solid #e0e0e0;
          color: #333;
        }

        .review-workspace-btn-secondary:hover {
          background: #f5f5f5;
        }

        .review-workspace-btn-primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          color: white;
        }

        .review-workspace-btn-primary:hover {
          opacity: 0.9;
        }

        .review-workspace-tabs {
          display: flex;
          gap: 4px;
          padding: 0 24px;
          background: white;
          border-bottom: 1px solid #e0e0e0;
        }

        .review-workspace-tab {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 14px 18px;
          border: none;
          background: transparent;
          font-size: 13px;
          font-weight: 500;
          color: #666;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all 0.2s;
        }

        .review-workspace-tab:hover {
          color: #333;
        }

        .review-workspace-tab.active {
          color: #6366f1;
          border-bottom-color: #6366f1;
        }

        .review-workspace-tab-count {
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 20px;
          height: 20px;
          padding: 0 6px;
          border-radius: 10px;
          background: #f0f0f0;
          font-size: 11px;
          font-weight: 600;
        }

        .review-workspace-tab.active .review-workspace-tab-count {
          background: #e0e0ff;
          color: #6366f1;
        }

        .review-workspace-body {
          flex: 1;
          overflow: hidden;
        }

        .review-workspace-overview {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          padding: 24px;
          height: 100%;
          overflow-y: auto;
        }

        .review-workspace-overview-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e0e0e0;
          overflow: hidden;
        }

        .review-workspace-overview-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          border-bottom: 1px solid #f0f0f0;
        }

        .review-workspace-overview-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .review-workspace-overview-content {
          padding: 20px;
          max-height: 400px;
          overflow-y: auto;
        }

        .review-workspace-score-display {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px;
          text-align: center;
        }

        .review-workspace-score-circle {
          position: relative;
          width: 160px;
          height: 160px;
          margin-bottom: 20px;
        }

        .review-workspace-score-circle svg {
          transform: rotate(-90deg);
        }

        .review-workspace-score-circle-bg {
          fill: none;
          stroke: #e0e0e0;
          stroke-width: 12;
        }

        .review-workspace-score-circle-progress {
          fill: none;
          stroke-width: 12;
          stroke-linecap: round;
          stroke-dasharray: ${2 * Math.PI * 68};
          transition: stroke-dashoffset 1s ease;
        }

        .review-workspace-score-circle-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
        }

        .review-workspace-score-circle-value {
          font-size: 48px;
          font-weight: 700;
          line-height: 1;
        }

        .review-workspace-score-circle-label {
          font-size: 14px;
          color: #666;
          margin-top: 4px;
        }

        .review-workspace-score-risk {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          margin-top: 16px;
        }

        .review-workspace-stats {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          margin-top: 20px;
        }

        .review-workspace-stat {
          padding: 16px;
          background: #f9f9f9;
          border-radius: 12px;
          text-align: center;
        }

        .review-workspace-stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #1a1a1a;
        }

        .review-workspace-stat-label {
          font-size: 12px;
          color: #666;
          margin-top: 4px;
        }

        .review-workspace-full {
          height: 100%;
          padding: 24px;
          overflow-y: auto;
        }

        .review-workspace-full-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e0e0e0;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .review-workspace-full-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          border-bottom: 1px solid #f0f0f0;
          flex-shrink: 0;
        }

        .review-workspace-full-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .review-workspace-full-content {
          flex: 1;
          overflow: hidden;
          padding: 20px;
        }
      `}</style>

            <div className="review-workspace">
                <div className="review-workspace-header">
                    <button className="review-workspace-back" onClick={onBack}>
                        <ChevronLeft size={18} />
                    </button>
                    <div className="review-workspace-info">
                        <div className="review-workspace-title">
                            <FileText size={20} />
                            {review.documentName}
                        </div>
                        <div className="review-workspace-meta">
                            <span className="review-workspace-meta-item">
                                <Clock size={12} />
                                {new Date(review.uploadedAt).toLocaleDateString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric'
                                })}
                            </span>
                            <span className="review-workspace-meta-item">
                                <FileText size={12} />
                                {review.pages} pages
                            </span>
                            <span className="review-workspace-meta-item">
                                <Layers size={12} />
                                {review.documentType}
                            </span>
                        </div>
                    </div>
                    <div className="review-workspace-score">
                        <div
                            className="review-workspace-score-badge"
                            style={{ backgroundColor: `${getScoreColor(review.overallScore)}15` }}
                        >
                            <Shield size={16} style={{ color: getScoreColor(review.overallScore) }} />
                            <span style={{ color: getScoreColor(review.overallScore) }}>{review.overallScore}</span>
                            <span style={{ color: '#666', fontWeight: 400 }}>/100</span>
                        </div>
                    </div>
                    <div className="review-workspace-actions">
                        <button className="review-workspace-btn review-workspace-btn-secondary">
                            <Download size={14} />
                            Export
                        </button>
                        <button className="review-workspace-btn review-workspace-btn-primary" onClick={() => setShowShare(true)}>
                            <Share2 size={14} />
                            Share
                        </button>
                    </div>
                </div>

                <div className="review-workspace-tabs">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                className={`review-workspace-tab ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id as ActiveTab)}
                            >
                                <Icon size={16} />
                                {tab.label}
                                {tab.count !== undefined && (
                                    <span className="review-workspace-tab-count">{tab.count}</span>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="review-workspace-body">
                    {activeTab === 'overview' && (
                        <div className="review-workspace-overview">
                            <div className="review-workspace-overview-card">
                                <div className="review-workspace-overview-header">
                                    <span className="review-workspace-overview-title">
                                        <Shield size={18} />
                                        Overall Assessment
                                    </span>
                                </div>
                                <div className="review-workspace-score-display">
                                    <div className="review-workspace-score-circle">
                                        <svg width="160" height="160" viewBox="0 0 160 160">
                                            <circle
                                                className="review-workspace-score-circle-bg"
                                                cx="80" cy="80" r="68"
                                            />
                                            <circle
                                                className="review-workspace-score-circle-progress"
                                                cx="80" cy="80" r="68"
                                                stroke={getScoreColor(review.overallScore)}
                                                stroke-dashoffset={2 * Math.PI * 68 * (1 - review.overallScore / 100)}
                                            />
                                        </svg>
                                        <div className="review-workspace-score-circle-text">
                                            <div
                                                className="review-workspace-score-circle-value"
                                                style={{ color: getScoreColor(review.overallScore) }}
                                            >
                                                {review.overallScore}
                                            </div>
                                            <div className="review-workspace-score-circle-label">Overall Score</div>
                                        </div>
                                    </div>
                                    <div
                                        className="review-workspace-score-risk"
                                        style={{
                                            backgroundColor: `${getRiskColor(review.overallRisk)}15`,
                                            color: getRiskColor(review.overallRisk)
                                        }}
                                    >
                                        <AlertTriangle size={16} />
                                        {review.overallRisk} Risk
                                    </div>
                                    <div className="review-workspace-stats">
                                        <div className="review-workspace-stat">
                                            <div className="review-workspace-stat-value">{review.clauses.length}</div>
                                            <div className="review-workspace-stat-label">Clauses Analyzed</div>
                                        </div>
                                        <div className="review-workspace-stat">
                                            <div className="review-workspace-stat-value">{review.missingClauses.length}</div>
                                            <div className="review-workspace-stat-label">Missing Clauses</div>
                                        </div>
                                        <div className="review-workspace-stat">
                                            <div className="review-workspace-stat-value">{review.risks.length}</div>
                                            <div className="review-workspace-stat-label">Risk Items</div>
                                        </div>
                                        <div className="review-workspace-stat">
                                            <div className="review-workspace-stat-value">{Math.round(review.confidence)}%</div>
                                            <div className="review-workspace-stat-label">AI Confidence</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="review-workspace-overview-card">
                                <div className="review-workspace-overview-header">
                                    <span className="review-workspace-overview-title">
                                        <AlertTriangle size={18} />
                                        Key Risks
                                    </span>
                                </div>
                                <div className="review-workspace-overview-content">
                                    {review.risks.slice(0, 5).map((risk, idx) => (
                                        <div
                                            key={idx}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                gap: '12px',
                                                padding: '12px',
                                                background: '#f9f9f9',
                                                borderRadius: '10px',
                                                marginBottom: idx < 4 ? '10px' : 0
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: '4px',
                                                    height: '100%',
                                                    minHeight: '32px',
                                                    borderRadius: '2px',
                                                    backgroundColor: getRiskColor(risk.risk),
                                                    flexShrink: 0
                                                }}
                                            />
                                            <div>
                                                <div style={{ fontSize: '13px', fontWeight: 600, color: '#1a1a1a' }}>
                                                    {risk.title}
                                                </div>
                                                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                                    {risk.description.substring(0, 100)}...
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="review-workspace-overview-card" style={{ gridColumn: 'span 2' }}>
                                <div className="review-workspace-overview-header">
                                    <span className="review-workspace-overview-title">
                                        <FileCheck size={18} />
                                        Executive Summary
                                    </span>
                                </div>
                                <div className="review-workspace-overview-content" style={{ maxHeight: 'none' }}>
                                    <p style={{ fontSize: '14px', color: '#333', lineHeight: 1.7, margin: 0 }}>
                                        {review.executiveSummary}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'clauses' && (
                        <div className="review-workspace-full">
                            <div className="review-workspace-full-card">
                                <ClauseAnalysis
                                    clauses={review.clauses}
                                    onSelectClause={handleSelectClause}
                                    onCompareClause={handleCompareClause}
                                    selectedClauseId={selectedClause?.id}
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'risks' && (
                        <div className="review-workspace-full">
                            <div className="review-workspace-full-card">
                                <RiskDashboard
                                    risks={review.risks}
                                    overallScore={review.overallScore}
                                    overallRisk={review.overallRisk}
                                    industryStandard={review.comparedTo?.industryStandard}
                                    companyStandard={review.comparedTo?.companyStandard}
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'missing' && (
                        <div className="review-workspace-full">
                            <div className="review-workspace-full-card">
                                <MissingClauses
                                    missingClauses={review.missingClauses}
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'report' && (
                        <div className="review-workspace-full">
                            <ReviewReport
                                review={review}
                                onShare={() => setShowShare(true)}
                            />
                        </div>
                    )}
                </div>

                {showExplanation && selectedClause && (
                    <ClauseExplanation
                        clause={selectedClause}
                        onClose={() => setShowExplanation(false)}
                        onSuggestRewrite={() => {
                            setShowExplanation(false);
                            setShowCompare(true);
                        }}
                    />
                )}

                {showCompare && selectedClause && (
                    <CompareView
                        clause={selectedClause}
                        onClose={() => setShowCompare(false)}
                        onApplyChange={() => {
                            setShowCompare(false);
                        }}
                        onDiscard={() => setShowCompare(false)}
                    />
                )}

                {showShare && (
                    <ShareReport
                        reportName={review.documentName}
                        onClose={() => setShowShare(false)}
                    />
                )}
            </div>
        </>
    );
}
