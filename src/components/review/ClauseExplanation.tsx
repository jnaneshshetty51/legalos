// Clause Explanation Modal - Plain English explanation of legal clauses
'use client';

import React from 'react';
import {
    X, Lightbulb, BookOpen, AlertTriangle, CheckCircle,
    ChevronRight, Scale, Building, Gavel
} from 'lucide-react';
import { Clause } from '@/lib/mock-review-data';

interface ClauseExplanationProps {
    clause: Clause;
    onClose: () => void;
    onSuggestRewrite?: () => void;
}

const RISK_CONFIG = {
    Critical: { color: '#DC2626', bgColor: '#FEE2E2', icon: AlertTriangle, label: 'Critical Risk' },
    High: { color: '#EA580C', bgColor: '#FFEDD5', icon: AlertTriangle, label: 'High Risk' },
    Medium: { color: '#CA8A04', bgColor: '#FEF9C3', icon: AlertTriangle, label: 'Medium Risk' },
    Low: { color: '#16A34A', bgColor: '#DCFCE7', icon: CheckCircle, label: 'Low Risk' }
};

export default function ClauseExplanation({ clause, onClose, onSuggestRewrite }: ClauseExplanationProps) {
    const riskConfig = RISK_CONFIG[clause.risk];
    const RiskIcon = riskConfig.icon;

    return (
        <>
            <style>{`
        .clause-explanation-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 24px;
        }

        .clause-explanation-modal {
          background: white;
          border-radius: 20px;
          width: 100%;
          max-width: 700px;
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        .clause-explanation-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding: 24px 24px 20px 24px;
          border-bottom: 1px solid #e0e0e0;
        }

        .clause-explanation-header-content {
          flex: 1;
        }

        .clause-explanation-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 500;
          margin-bottom: 8px;
        }

        .clause-explanation-title {
          font-size: 20px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 4px 0;
        }

        .clause-explanation-category {
          font-size: 13px;
          color: #666;
        }

        .clause-explanation-close {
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
          flex-shrink: 0;
        }

        .clause-explanation-close:hover {
          background: #e0e0e0;
          color: #333;
        }

        .clause-explanation-body {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
        }

        .clause-explanation-section {
          margin-bottom: 24px;
        }

        .clause-explanation-section:last-child {
          margin-bottom: 0;
        }

        .clause-explanation-section-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .clause-explanation-section-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .clause-explanation-section-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .clause-explanation-plain-english {
          padding: 16px;
          background: linear-gradient(135deg, #f8f9ff 0%, #f0f0ff 100%);
          border-radius: 12px;
          border-left: 4px solid #6366f1;
        }

        .clause-explanation-plain-english p {
          font-size: 15px;
          color: #333;
          line-height: 1.6;
          margin: 0;
        }

        .clause-explanation-original {
          padding: 16px;
          background: #fafafa;
          border-radius: 12px;
          border: 1px solid #e0e0e0;
        }

        .clause-explanation-original-text {
          font-size: 13px;
          color: #555;
          line-height: 1.7;
          max-height: 200px;
          overflow-y: auto;
        }

        .clause-explanation-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        .clause-explanation-card {
          padding: 16px;
          background: #f9f9f9;
          border-radius: 12px;
        }

        .clause-explanation-card-title {
          font-size: 12px;
          font-weight: 600;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }

        .clause-explanation-card-content {
          font-size: 14px;
          color: #333;
          line-height: 1.5;
        }

        .clause-explanation-risks {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .clause-explanation-risk {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px;
          background: #fff;
          border-radius: 8px;
          border: 1px solid #e0e0e0;
        }

        .clause-explanation-risk-icon {
          color: #f59e0b;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .clause-explanation-risk-text {
          font-size: 13px;
          color: #333;
          line-height: 1.4;
        }

        .clause-explanation-laws {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .clause-explanation-law {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          background: #f0f0f0;
          border-radius: 8px;
        }

        .clause-explanation-law-icon {
          color: #6366f1;
          flex-shrink: 0;
        }

        .clause-explanation-law-text {
          font-size: 13px;
          color: #333;
        }

        .clause-explanation-recommendation {
          padding: 16px;
          background: #f0fdf4;
          border-radius: 12px;
          border-left: 4px solid #22c55e;
        }

        .clause-explanation-recommendation p {
          font-size: 14px;
          color: #166534;
          line-height: 1.6;
          margin: 0;
        }

        .clause-explanation-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 20px 24px;
          border-top: 1px solid #e0e0e0;
          background: #fafafa;
        }

        .clause-explanation-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .clause-explanation-btn-secondary {
          background: white;
          border: 1px solid #e0e0e0;
          color: #333;
        }

        .clause-explanation-btn-secondary:hover {
          background: #f5f5f5;
        }

        .clause-explanation-btn-primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          color: white;
        }

        .clause-explanation-btn-primary:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }
      `}</style>

            <div className="clause-explanation-overlay" onClick={onClose}>
                <div className="clause-explanation-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="clause-explanation-header">
                        <div className="clause-explanation-header-content">
                            <div
                                className="clause-explanation-badge"
                                style={{ backgroundColor: riskConfig.bgColor, color: riskConfig.color }}
                            >
                                <RiskIcon size={12} />
                                {riskConfig.label}
                            </div>
                            <h2 className="clause-explanation-title">{clause.title}</h2>
                            <div className="clause-explanation-category">{clause.category}</div>
                        </div>
                        <button className="clause-explanation-close" onClick={onClose}>
                            <X size={18} />
                        </button>
                    </div>

                    <div className="clause-explanation-body">
                        <div className="clause-explanation-section">
                            <div className="clause-explanation-section-header">
                                <div
                                    className="clause-explanation-section-icon"
                                    style={{ backgroundColor: '#ede9fe', color: '#7c3aed' }}
                                >
                                    <Lightbulb size={16} />
                                </div>
                                <h3 className="clause-explanation-section-title">Plain English Explanation</h3>
                            </div>
                            <div className="clause-explanation-plain-english">
                                <p>{clause.plainEnglish}</p>
                            </div>
                        </div>

                        <div className="clause-explanation-section">
                            <div className="clause-explanation-section-header">
                                <div
                                    className="clause-explanation-section-icon"
                                    style={{ backgroundColor: '#f5f5f5', color: '#666' }}
                                >
                                    <BookOpen size={16} />
                                </div>
                                <h3 className="clause-explanation-section-title">Original Legal Text</h3>
                            </div>
                            <div className="clause-explanation-original">
                                <div className="clause-explanation-original-text">{clause.originalText}</div>
                            </div>
                        </div>

                        <div className="clause-explanation-section">
                            <div className="clause-explanation-grid">
                                <div className="clause-explanation-card">
                                    <div className="clause-explanation-card-title">Legal Meaning</div>
                                    <div className="clause-explanation-card-content">{clause.summary}</div>
                                </div>
                                <div className="clause-explanation-card">
                                    <div className="clause-explanation-card-title">Business Impact</div>
                                    <div className="clause-explanation-card-content">{clause.businessImpact}</div>
                                </div>
                            </div>
                        </div>

                        {clause.riskReasons.length > 0 && (
                            <div className="clause-explanation-section">
                                <div className="clause-explanation-section-header">
                                    <div
                                        className="clause-explanation-section-icon"
                                        style={{ backgroundColor: '#fef3c7', color: '#d97706' }}
                                    >
                                        <AlertTriangle size={16} />
                                    </div>
                                    <h3 className="clause-explanation-section-title">Risk Factors</h3>
                                </div>
                                <div className="clause-explanation-risks">
                                    {clause.riskReasons.map((reason, idx) => (
                                        <div key={idx} className="clause-explanation-risk">
                                            <AlertTriangle size={14} className="clause-explanation-risk-icon" />
                                            <span className="clause-explanation-risk-text">{reason}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {clause.referencedLaws.length > 0 && (
                            <div className="clause-explanation-section">
                                <div className="clause-explanation-section-header">
                                    <div
                                        className="clause-explanation-section-icon"
                                        style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}
                                    >
                                        <Scale size={16} />
                                    </div>
                                    <h3 className="clause-explanation-section-title">Referenced Laws & Regulations</h3>
                                </div>
                                <div className="clause-explanation-laws">
                                    {clause.referencedLaws.map((law, idx) => (
                                        <div key={idx} className="clause-explanation-law">
                                            <Gavel size={14} className="clause-explanation-law-icon" />
                                            <span className="clause-explanation-law-text">{law}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="clause-explanation-section">
                            <div className="clause-explanation-section-header">
                                <div
                                    className="clause-explanation-section-icon"
                                    style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}
                                >
                                    <CheckCircle size={16} />
                                </div>
                                <h3 className="clause-explanation-section-title">AI Recommendation</h3>
                            </div>
                            <div className="clause-explanation-recommendation">
                                <p>{clause.recommendation}</p>
                            </div>
                        </div>
                    </div>

                    <div className="clause-explanation-footer">
                        <button className="clause-explanation-btn clause-explanation-btn-secondary" onClick={onClose}>
                            Close
                        </button>
                        {clause.suggestedRewrite && (
                            <button className="clause-explanation-btn clause-explanation-btn-primary" onClick={onSuggestRewrite}>
                                View Suggested Rewrite
                                <ChevronRight size={16} />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
