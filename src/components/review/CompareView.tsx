// Compare View Component - Side-by-side comparison of original vs suggested clauses
'use client';

import React, { useState } from 'react';
import {
    X, Check, ChevronRight, ArrowRight, RefreshCw,
    AlertTriangle, Lightbulb
} from 'lucide-react';
import { Clause } from '@/lib/mock-review-data';

interface CompareViewProps {
    clause: Clause;
    onClose: () => void;
    onApplyChange?: (clause: Clause) => void;
    onDiscard?: () => void;
}

export default function CompareView({ clause, onClose, onApplyChange, onDiscard }: CompareViewProps) {
    const [showDiff, setShowDiff] = useState(false);

    // Simple word-by-word comparison to highlight differences
    const originalWords = clause.originalText.split(/\s+/);
    const suggestedWords = (clause.suggestedRewrite || '').split(/\s+/);

    return (
        <>
            <style>{`
        .compare-overlay {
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

        .compare-modal {
          background: white;
          border-radius: 20px;
          width: 100%;
          max-width: 900px;
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        .compare-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid #e0e0e0;
        }

        .compare-title {
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .compare-subtitle {
          font-size: 13px;
          color: #666;
          margin-top: 4px;
        }

        .compare-close {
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

        .compare-close:hover {
          background: #e0e0e0;
          color: #333;
        }

        .compare-tabs {
          display: flex;
          padding: 0 24px;
          border-bottom: 1px solid #e0e0e0;
          background: #fafafa;
        }

        .compare-tab {
          padding: 12px 20px;
          border: none;
          background: transparent;
          font-size: 13px;
          font-weight: 500;
          color: #666;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all 0.2s;
        }

        .compare-tab.active {
          color: #6366f1;
          border-bottom-color: #6366f1;
        }

        .compare-tab:hover:not(.active) {
          color: #333;
        }

        .compare-body {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
        }

        .compare-panels {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .compare-panel {
          display: flex;
          flex-direction: column;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          overflow: hidden;
        }

        .compare-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: #f5f5f5;
          border-bottom: 1px solid #e0e0e0;
        }

        .compare-panel-label {
          font-size: 13px;
          font-weight: 600;
          color: #333;
        }

        .compare-panel-badge {
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 4px;
          font-weight: 500;
        }

        .compare-panel-badge.original {
          background: #f3f4f6;
          color: #666;
        }

        .compare-panel-badge.suggested {
          background: #dcfce7;
          color: #166534;
        }

        .compare-panel-content {
          flex: 1;
          padding: 16px;
          font-size: 13px;
          line-height: 1.7;
          color: #333;
          max-height: 400px;
          overflow-y: auto;
        }

        .compare-panel-content.original {
          background: #fff;
        }

        .compare-panel-content.suggested {
          background: #f0fdf4;
        }

        .compare-diff-highlight {
          background: #fef08a;
          padding: 1px 2px;
          border-radius: 2px;
        }

        .compare-summary {
          display: flex;
          gap: 16px;
          margin-bottom: 20px;
          padding: 16px;
          background: #f8f9ff;
          border-radius: 12px;
          border: 1px solid #e0e0ff;
        }

        .compare-summary-item {
          flex: 1;
          text-align: center;
        }

        .compare-summary-value {
          font-size: 24px;
          font-weight: 700;
          color: #6366f1;
        }

        .compare-summary-value.positive {
          color: #16a34a;
        }

        .compare-summary-label {
          font-size: 12px;
          color: #666;
          margin-top: 4px;
        }

        .compare-legend {
          display: flex;
          gap: 16px;
          justify-content: center;
          margin-bottom: 20px;
        }

        .compare-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #666;
        }

        .compare-legend-dot {
          width: 12px;
          height: 12px;
          border-radius: 3px;
        }

        .compare-legend-dot.original {
          background: #f3f4f6;
          border: 1px solid #d1d5db;
        }

        .compare-legend-dot.suggested {
          background: #fef08a;
        }

        .compare-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 24px;
          border-top: 1px solid #e0e0e0;
          background: #fafafa;
        }

        .compare-footer-left {
          display: flex;
          gap: 12px;
        }

        .compare-footer-right {
          display: flex;
          gap: 12px;
        }

        .compare-btn {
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

        .compare-btn-secondary {
          background: white;
          border: 1px solid #e0e0e0;
          color: #333;
        }

        .compare-btn-secondary:hover {
          background: #f5f5f5;
        }

        .compare-btn-primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          color: white;
        }

        .compare-btn-primary:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .compare-btn-accept {
          background: #16a34a;
          border: none;
          color: white;
        }

        .compare-btn-accept:hover {
          background: #15803d;
        }
      `}</style>

            <div className="compare-overlay" onClick={onClose}>
                <div className="compare-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="compare-header">
                        <div>
                            <h2 className="compare-title">
                                <RefreshCw size={20} />
                                Compare Clause Versions
                            </h2>
                            <div className="compare-subtitle">{clause.title}</div>
                        </div>
                        <button className="compare-close" onClick={onClose}>
                            <X size={18} />
                        </button>
                    </div>

                    <div className="compare-tabs">
                        <button className={`compare-tab ${!showDiff ? 'active' : ''}`} onClick={() => setShowDiff(false)}>
                            Side by Side
                        </button>
                        <button className={`compare-tab ${showDiff ? 'active' : ''}`} onClick={() => setShowDiff(true)}>
                            Highlighted Changes
                        </button>
                    </div>

                    <div className="compare-body">
                        {!showDiff ? (
                            <>
                                <div className="compare-summary">
                                    <div className="compare-summary-item">
                                        <div className="compare-summary-value">
                                            {clause.originalText.split(/\s+/).length}
                                        </div>
                                        <div className="compare-summary-label">Original Words</div>
                                    </div>
                                    <div className="compare-summary-item">
                                        <div className="compare-summary-value positive">
                                            {clause.suggestedRewrite?.split(/\s+/).length || 0}
                                        </div>
                                        <div className="compare-summary-label">Suggested Words</div>
                                    </div>
                                    <div className="compare-summary-item">
                                        <div className="compare-summary-value positive">+{clause.riskReasons.length}</div>
                                        <div className="compare-summary-label">Risk Mitigations</div>
                                    </div>
                                </div>

                                <div className="compare-panels">
                                    <div className="compare-panel">
                                        <div className="compare-panel-header">
                                            <span className="compare-panel-label">Current Version</span>
                                            <span className="compare-panel-badge original">Original</span>
                                        </div>
                                        <div className="compare-panel-content original">
                                            {clause.originalText}
                                        </div>
                                    </div>
                                    <div className="compare-panel">
                                        <div className="compare-panel-header">
                                            <span className="compare-panel-label">AI Suggested Version</span>
                                            <span className="compare-panel-badge suggested">Improved</span>
                                        </div>
                                        <div className="compare-panel-content suggested">
                                            {clause.suggestedRewrite}
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="compare-legend">
                                    <div className="compare-legend-item">
                                        <div className="compare-legend-dot original"></div>
                                        <span>Original text</span>
                                    </div>
                                    <div className="compare-legend-item">
                                        <div className="compare-legend-dot suggested"></div>
                                        <span>AI suggestions</span>
                                    </div>
                                </div>
                                <div className="compare-panel" style={{ width: '100%' }}>
                                    <div className="compare-panel-header">
                                        <span className="compare-panel-label">Comparison View</span>
                                        <span className="compare-panel-badge suggested">Highlighted Changes</span>
                                    </div>
                                    <div className="compare-panel-content suggested">
                                        <p style={{ marginBottom: '12px', color: '#666', fontSize: '12px' }}>
                                            <Lightbulb size={14} style={{ marginRight: '4px' }} />
                                            Yellow highlights indicate AI-suggested additions or modifications.
                                        </p>
                                        <div className="compare-diff-highlight">
                                            {clause.suggestedRewrite}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="compare-footer">
                        <div className="compare-footer-left">
                            <button className="compare-btn compare-btn-secondary" onClick={onDiscard}>
                                Discard Changes
                            </button>
                        </div>
                        <div className="compare-footer-right">
                            <button className="compare-btn compare-btn-secondary" onClick={onClose}>
                                Cancel
                            </button>
                            <button className="compare-btn compare-btn-accept" onClick={() => onApplyChange?.(clause)}>
                                <Check size={16} />
                                Apply Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
