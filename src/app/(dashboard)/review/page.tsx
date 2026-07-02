// AI Contract Due Diligence Dashboard - Review Page
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
    Bot, FileText, Upload, Clock, Shield, AlertTriangle,
    CheckCircle, ArrowRight, File, Search, Sparkles,
    ChevronRight, Activity, Eye, Calendar
} from 'lucide-react';
import {
    RECENT_REVIEWS, CONTRACT_TYPES, ContractReview
} from '@/lib/mock-review-data';
import ReviewWorkspace from '@/components/review/ReviewWorkspace';
import ReviewUpload from '@/components/review/ReviewUpload';

export default function ReviewPage() {
    const [currentView, setCurrentView] = useState<'dashboard' | 'upload' | 'workspace'>('dashboard');
    const [selectedReview, setSelectedReview] = useState<ContractReview | null>(null);

    const handleUploadComplete = (file: unknown, reviewId: string) => {
        // Simulate loading the sample review
        setTimeout(() => {
            setSelectedReview(RECENT_REVIEWS[0]);
            setCurrentView('workspace');
        }, 1000);
    };

    const handleSelectReview = (review: ContractReview) => {
        setSelectedReview(review);
        setCurrentView('workspace');
    };

    const handleBackToDashboard = () => {
        setCurrentView('dashboard');
        setSelectedReview(null);
    };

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

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    if (currentView === 'workspace' && selectedReview) {
        return (
            <ReviewWorkspace
                review={selectedReview}
                onBack={handleBackToDashboard}
            />
        );
    }

    return (
        <>
            <style>{`
        .review-dashboard {
          display: flex;
          flex-direction: column;
          min-height: calc(100vh - 64px);
          background: #f5f5f5;
        }

        .review-hero {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%);
          padding: 48px 32px;
          color: white;
        }

        .review-hero-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
        }

        .review-hero-text {
          flex: 1;
        }

        .review-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
          margin-bottom: 16px;
        }

        .review-hero-title {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 12px 0;
          line-height: 1.2;
        }

        .review-hero-description {
          font-size: 16px;
          opacity: 0.9;
          margin: 0 0 24px 0;
          line-height: 1.6;
          max-width: 600px;
        }

        .review-hero-stats {
          display: flex;
          gap: 32px;
        }

        .review-hero-stat {
          text-align: center;
        }

        .review-hero-stat-value {
          font-size: 28px;
          font-weight: 700;
        }

        .review-hero-stat-label {
          font-size: 12px;
          opacity: 0.8;
          margin-top: 4px;
        }

        .review-hero-upload {
          background: white;
          border-radius: 20px;
          padding: 32px;
          width: 400px;
          flex-shrink: 0;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        }

        .review-hero-upload-title {
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 8px 0;
          text-align: center;
        }

        .review-hero-upload-desc {
          font-size: 13px;
          color: #666;
          text-align: center;
          margin: 0 0 20px 0;
        }

        .review-hero-upload-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 24px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          color: white;
          cursor: pointer;
          transition: all 0.2s;
        }

        .review-hero-upload-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
        }

        .review-hero-upload-formats {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-top: 16px;
        }

        .review-hero-upload-format {
          padding: 4px 10px;
          background: #f5f5f5;
          border-radius: 6px;
          font-size: 11px;
          color: #666;
          font-weight: 500;
        }

        .review-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 32px;
          width: 100%;
          box-sizing: border-box;
        }

        .review-section {
          margin-bottom: 32px;
        }

        .review-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .review-section-title {
          font-size: 20px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .review-section-title svg {
          color: #6366f1;
        }

        .review-section-link {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          color: #6366f1;
          font-weight: 500;
          cursor: pointer;
        }

        .review-section-link:hover {
          text-decoration: underline;
        }

        .review-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }

        .review-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 16px;
          padding: 20px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .review-card:hover {
          border-color: #6366f1;
          box-shadow: 0 4px 20px rgba(99, 102, 241, 0.1);
          transform: translateY(-2px);
        }

        .review-card-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 16px;
        }

        .review-card-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: #f5f5f5;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6366f1;
          flex-shrink: 0;
        }

        .review-card-info {
          flex: 1;
          min-width: 0;
        }

        .review-card-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .review-card-type {
          font-size: 12px;
          color: #666;
          margin-top: 4px;
        }

        .review-card-score {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .review-card-score-value {
          font-size: 24px;
          font-weight: 700;
        }

        .review-card-score-label {
          font-size: 12px;
          color: #666;
        }

        .review-card-risk {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 500;
        }

        .review-card-meta {
          display: flex;
          align-items: center;
          gap: 16px;
          padding-top: 12px;
          border-top: 1px solid #f0f0f0;
        }

        .review-card-meta-item {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: #666;
        }

        .review-types-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 16px;
        }

        .review-type-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          padding: 20px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .review-type-card:hover {
          border-color: #6366f1;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.1);
        }

        .review-type-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          margin-bottom: 12px;
        }

        .review-type-name {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 4px;
        }

        .review-type-desc {
          font-size: 12px;
          color: #666;
          line-height: 1.4;
        }

        .review-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          background: white;
          border: 2px dashed #e0e0e0;
          border-radius: 16px;
          text-align: center;
        }

        .review-empty-icon {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          background: #f5f5f5;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #999;
          margin-bottom: 16px;
        }

        .review-empty h4 {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          margin: 0 0 8px 0;
        }

        .review-empty p {
          font-size: 14px;
          color: #666;
          margin: 0;
        }
      `}</style>

            <div className="review-dashboard">
                <div className="review-hero">
                    <div className="review-hero-content">
                        <div className="review-hero-text">
                            <div className="review-hero-badge">
                                <Sparkles size={14} />
                                AI-Powered Legal Analysis
                            </div>
                            <h1 className="review-hero-title">
                                AI Contract Due Diligence
                            </h1>
                            <p className="review-hero-description">
                                Upload your contracts and get comprehensive AI-powered analysis. Identify risks,
                                detect missing clauses, compare against industry standards, and get plain English
                                explanations—all in minutes.
                            </p>
                            <div className="review-hero-stats">
                                <div className="review-hero-stat">
                                    <div className="review-hero-stat-value">500+</div>
                                    <div className="review-hero-stat-label">Contracts Analyzed</div>
                                </div>
                                <div className="review-hero-stat">
                                    <div className="review-hero-stat-value">95%</div>
                                    <div className="review-hero-stat-label">Accuracy Rate</div>
                                </div>
                                <div className="review-hero-stat">
                                    <div className="review-hero-stat-value">50+</div>
                                    <div className="review-hero-stat-label">Clause Types</div>
                                </div>
                            </div>
                        </div>
                        <div className="review-hero-upload">
                            <h3 className="review-hero-upload-title">Upload Document</h3>
                            <p className="review-hero-upload-desc">
                                Drag & drop or click to upload
                            </p>
                            <button
                                className="review-hero-upload-btn"
                                onClick={() => setCurrentView('upload')}
                            >
                                <Upload size={18} />
                                Start AI Analysis
                            </button>
                            <div className="review-hero-upload-formats">
                                <span className="review-hero-upload-format">PDF</span>
                                <span className="review-hero-upload-format">DOCX</span>
                                <span className="review-hero-upload-format">DOC</span>
                                <span className="review-hero-upload-format">PNG</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="review-content">
                    {/* Recent Reviews */}
                    <div className="review-section">
                        <div className="review-section-header">
                            <h2 className="review-section-title">
                                <Clock size={22} />
                                Recent Reviews
                            </h2>
                            <span className="review-section-link">
                                View All
                                <ChevronRight size={14} />
                            </span>
                        </div>
                        <div className="review-grid">
                            {RECENT_REVIEWS.map(review => (
                                <div
                                    key={review.id}
                                    className="review-card"
                                    onClick={() => handleSelectReview(review)}
                                >
                                    <div className="review-card-header">
                                        <div className="review-card-icon">
                                            <FileText size={20} />
                                        </div>
                                        <div className="review-card-info">
                                            <div className="review-card-title">{review.documentName}</div>
                                            <div className="review-card-type">{review.documentType}</div>
                                        </div>
                                    </div>
                                    <div className="review-card-score">
                                        <span
                                            className="review-card-score-value"
                                            style={{ color: getScoreColor(review.overallScore) }}
                                        >
                                            {review.overallScore}
                                        </span>
                                        <span className="review-card-score-label">/100</span>
                                    </div>
                                    <div
                                        className="review-card-risk"
                                        style={{
                                            backgroundColor: `${getRiskColor(review.overallRisk)}15`,
                                            color: getRiskColor(review.overallRisk)
                                        }}
                                    >
                                        <Shield size={12} />
                                        {review.overallRisk} Risk
                                    </div>
                                    <div className="review-card-meta">
                                        <span className="review-card-meta-item">
                                            <Calendar size={12} />
                                            {formatDate(review.uploadedAt)}
                                        </span>
                                        <span className="review-card-meta-item">
                                            <File size={12} />
                                            {review.pages} pages
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Contract Types */}
                    <div className="review-section">
                        <div className="review-section-header">
                            <h2 className="review-section-title">
                                <Bot size={22} />
                                Supported Contract Types
                            </h2>
                        </div>
                        <div className="review-types-grid">
                            {CONTRACT_TYPES.slice(0, 6).map(type => (
                                <div key={type.id} className="review-type-card">
                                    <div className="review-type-icon">
                                        <FileText size={18} />
                                    </div>
                                    <div className="review-type-name">{type.name}</div>
                                    <div className="review-type-desc">{type.description}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Features */}
                    <div className="review-section">
                        <div className="review-section-header">
                            <h2 className="review-section-title">
                                <Sparkles size={22} />
                                What Our AI Analyzes
                            </h2>
                        </div>
                        <div className="review-grid">
                            <div className="review-card">
                                <div className="review-card-icon" style={{ background: '#ede9fe', color: '#7c3aed' }}>
                                    <Shield size={20} />
                                </div>
                                <div className="review-card-title">Risk Identification</div>
                                <div className="review-card-type" style={{ marginTop: '8px' }}>
                                    Identifies legal, financial, and operational risks across 8 risk categories with severity ratings.
                                </div>
                            </div>
                            <div className="review-card">
                                <div className="review-card-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
                                    <AlertTriangle size={20} />
                                </div>
                                <div className="review-card-title">Missing Clause Detection</div>
                                <div className="review-card-type" style={{ marginTop: '8px' }}>
                                    Compares your contract against industry standards and legal best practices to find gaps.
                                </div>
                            </div>
                            <div className="review-card">
                                <div className="review-card-icon" style={{ background: '#dcfce7', color: '#16a34a' }}>
                                    <Eye size={20} />
                                </div>
                                <div className="review-card-title">Plain English Translation</div>
                                <div className="review-card-type" style={{ marginTop: '8px' }}>
                                    Converts complex legal jargon into simple, understandable language for stakeholders.
                                </div>
                            </div>
                            <div className="review-card">
                                <div className="review-card-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
                                    <Activity size={20} />
                                </div>
                                <div className="review-card-title">Indian Law Compliance</div>
                                <div className="review-card-type" style={{ marginTop: '8px' }}>
                                    Checks compliance with Companies Act, GST, Labour laws, DPDP Act, and more.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {currentView === 'upload' && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'white',
                        zIndex: 1000
                    }}>
                        <ReviewUpload
                            onUploadComplete={handleUploadComplete}
                            onCancel={() => setCurrentView('dashboard')}
                        />
                    </div>
                )}
            </div>
        </>
    );
}
