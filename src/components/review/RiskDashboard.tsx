// Risk Dashboard Component - Visual risk assessment and breakdown
'use client';

import React, { useState } from 'react';
import {
    AlertTriangle, TrendingUp, Shield, DollarSign, Scale,
    Users, Eye, Hammer, ChevronRight, Activity, Target
} from 'lucide-react';
import { RiskItem, RISK_CATEGORIES } from '@/lib/mock-review-data';

interface RiskDashboardProps {
    risks: RiskItem[];
    overallScore: number;
    overallRisk: 'Low' | 'Medium' | 'High' | 'Critical';
    industryStandard?: number;
    companyStandard?: number;
}

const RISK_CONFIG = {
    Critical: {
        color: '#DC2626',
        bgColor: '#FEE2E2',
        textColor: '#991b1b',
        icon: AlertTriangle,
        label: 'Critical',
        description: 'Immediate action required'
    },
    High: {
        color: '#EA580C',
        bgColor: '#FFEDD5',
        textColor: '#9a3412',
        icon: AlertTriangle,
        label: 'High',
        description: 'Address before signing'
    },
    Medium: {
        color: '#CA8A04',
        bgColor: '#FEF9C3',
        textColor: '#854d0e',
        icon: AlertTriangle,
        label: 'Medium',
        description: 'Consider improving'
    },
    Low: {
        color: '#16A34A',
        bgColor: '#DCFCE7',
        textColor: '#166534',
        icon: Shield,
        label: 'Low',
        description: 'Standard terms acceptable'
    }
};

const CATEGORY_ICONS: Record<string, React.ElementType> = {
    'Financial Risk': DollarSign,
    'Legal Risk': Scale,
    'Operational Risk': Activity,
    'Compliance Risk': Shield,
    'Privacy Risk': Eye,
    'Employment Risk': Users,
    'IP Risk': Target,
    'Litigation Risk': Hammer
};

export default function RiskDashboard({
    risks,
    overallScore,
    overallRisk,
    industryStandard = 75,
    companyStandard = 70
}: RiskDashboardProps) {
    const [selectedRisk, setSelectedRisk] = useState<RiskItem | null>(null);
    const [activeTab, setActiveTab] = useState<'overview' | 'detailed'>('overview');

    const riskConfig = RISK_CONFIG[overallRisk];
    const RiskIcon = riskConfig.icon;

    // Group risks by category
    const risksByCategory = RISK_CATEGORIES.map(category => ({
        ...category,
        risks: risks.filter(r => r.category === category.name),
        count: risks.filter(r => r.category === category.name).length
    })).filter(c => c.count > 0);

    // Calculate category scores
    const getCategoryScore = (category: string) => {
        const categoryRisks = risks.filter(r => r.category === category);
        if (categoryRisks.length === 0) return 100;

        const weights = { Critical: 0, High: 25, Medium: 50, Low: 100 };
        const avgWeight = categoryRisks.reduce((sum, r) => sum + (weights[r.risk] || 50), 0) / categoryRisks.length;
        return Math.round(avgWeight);
    };

    // Calculate overall distribution
    const riskDistribution = {
        Critical: risks.filter(r => r.risk === 'Critical').length,
        High: risks.filter(r => r.risk === 'High').length,
        Medium: risks.filter(r => r.risk === 'Medium').length,
        Low: risks.filter(r => r.risk === 'Low').length
    };

    return (
        <>
            <style>{`
        .risk-dashboard {
          display: flex;
          flex-direction: column;
          gap: 20px;
          height: 100%;
        }

        .risk-dashboard-header {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .risk-dashboard-title {
          font-size: 16px;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .risk-overall-score {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 20px;
          background: linear-gradient(135deg, ${riskConfig.bgColor} 0%, white 100%);
          border: 1px solid ${riskConfig.color}20;
          border-radius: 16px;
        }

        .risk-score-circle {
          position: relative;
          width: 100px;
          height: 100px;
          flex-shrink: 0;
        }

        .risk-score-circle svg {
          transform: rotate(-90deg);
        }

        .risk-score-circle-bg {
          fill: none;
          stroke: #e0e0e0;
          stroke-width: 8;
        }

        .risk-score-circle-progress {
          fill: none;
          stroke: ${riskConfig.color};
          stroke-width: 8;
          stroke-linecap: round;
          stroke-dasharray: ${2 * Math.PI * 42};
          stroke-dashoffset: ${2 * Math.PI * 42 * (1 - overallScore / 100)};
          transition: stroke-dashoffset 1s ease;
        }

        .risk-score-value {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
        }

        .risk-score-number {
          font-size: 28px;
          font-weight: 700;
          color: ${riskConfig.color};
          line-height: 1;
        }

        .risk-score-label {
          font-size: 11px;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-top: 4px;
        }

        .risk-score-info {
          flex: 1;
        }

        .risk-score-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: ${riskConfig.bgColor};
          color: ${riskConfig.textColor};
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .risk-score-description {
          font-size: 13px;
          color: #555;
          margin-bottom: 12px;
        }

        .risk-benchmarks {
          display: flex;
          gap: 16px;
        }

        .risk-benchmark {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #666;
        }

        .risk-benchmark-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .risk-distribution {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }

        .risk-dist-bar {
          flex: 1;
          height: 8px;
          border-radius: 4px;
          background: #e0e0e0;
          overflow: hidden;
          display: flex;
        }

        .risk-dist-segment {
          height: 100%;
          transition: width 0.5s ease;
        }

        .risk-tabs {
          display: flex;
          gap: 4px;
          background: #f5f5f5;
          padding: 4px;
          border-radius: 8px;
        }

        .risk-tab {
          flex: 1;
          padding: 8px 16px;
          border: none;
          background: transparent;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #666;
          cursor: pointer;
          transition: all 0.2s;
        }

        .risk-tab.active {
          background: white;
          color: #1a1a1a;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .risk-content {
          flex: 1;
          overflow-y: auto;
          padding-right: 4px;
        }

        .risk-categories-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .risk-category-card {
          padding: 16px;
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .risk-category-card:hover {
          border-color: #d0d0d0;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .risk-category-card.expanded {
          border-color: #6366f1;
        }

        .risk-category-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .risk-category-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f5f5f5;
          color: #666;
        }

        .risk-category-info {
          flex: 1;
        }

        .risk-category-name {
          font-size: 13px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .risk-category-count {
          font-size: 12px;
          color: #666;
        }

        .risk-category-score {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .risk-category-score-bar {
          width: 60px;
          height: 6px;
          background: #e0e0e0;
          border-radius: 3px;
          overflow: hidden;
        }

        .risk-category-score-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.5s ease;
        }

        .risk-category-score-value {
          font-size: 12px;
          font-weight: 600;
          color: #333;
          min-width: 28px;
        }

        .risk-items-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .risk-item-card {
          padding: 16px;
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .risk-item-card:hover {
          border-color: #d0d0d0;
        }

        .risk-item-card.selected {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .risk-item-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .risk-item-indicator {
          width: 4px;
          height: 100%;
          min-height: 36px;
          border-radius: 2px;
          flex-shrink: 0;
        }

        .risk-item-content {
          flex: 1;
          min-width: 0;
        }

        .risk-item-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .risk-item-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .risk-item-badge {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
        }

        .risk-item-category {
          font-size: 12px;
          color: #666;
          margin-top: 4px;
        }

        .risk-item-description {
          font-size: 13px;
          color: #555;
          margin-top: 8px;
          line-height: 1.5;
        }

        .risk-item-expand {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 12px;
          font-size: 12px;
          color: #6366f1;
          font-weight: 500;
        }

        .risk-item-details {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #f0f0f0;
          display: none;
        }

        .risk-item-details.expanded {
          display: block;
        }

        .risk-item-section {
          margin-bottom: 12px;
        }

        .risk-item-section:last-child {
          margin-bottom: 0;
        }

        .risk-item-section-title {
          font-size: 11px;
          font-weight: 600;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
        }

        .risk-item-section-text {
          font-size: 13px;
          color: #333;
          line-height: 1.5;
        }

        .risk-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          text-align: center;
        }

        .risk-empty-icon {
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

        .risk-empty h4 {
          font-size: 14px;
          font-weight: 600;
          color: #333;
          margin: 0 0 4px 0;
        }

        .risk-empty p {
          font-size: 13px;
          color: #666;
          margin: 0;
        }
      `}</style>

            <div className="risk-dashboard">
                <div className="risk-dashboard-header">
                    <div className="risk-dashboard-title">
                        <Shield size={18} />
                        Risk Assessment
                    </div>

                    <div className="risk-overall-score">
                        <div className="risk-score-circle">
                            <svg width="100" height="100" viewBox="0 0 100 100">
                                <circle className="risk-score-circle-bg" cx="50" cy="50" r="42" />
                                <circle className="risk-score-circle-progress" cx="50" cy="50" r="42" />
                            </svg>
                            <div className="risk-score-value">
                                <div className="risk-score-number">{overallScore}</div>
                                <div className="risk-score-label">Score</div>
                            </div>
                        </div>
                        <div className="risk-score-info">
                            <div className="risk-score-status">
                                <RiskIcon size={14} />
                                {riskConfig.label} Risk
                            </div>
                            <div className="risk-score-description">
                                {riskConfig.description}. This agreement requires attention to {risks.length} risk items across {risksByCategory.length} categories.
                            </div>
                            <div className="risk-benchmarks">
                                <div className="risk-benchmark">
                                    <div className="risk-benchmark-dot" style={{ backgroundColor: '#6366f1' }} />
                                    <span>Industry: {industryStandard}</span>
                                </div>
                                <div className="risk-benchmark">
                                    <div className="risk-benchmark-dot" style={{ backgroundColor: '#8b5cf6' }} />
                                    <span>Company: {companyStandard}</span>
                                </div>
                            </div>
                            <div className="risk-distribution">
                                <div className="risk-dist-bar">
                                    {riskDistribution.Critical > 0 && (
                                        <div
                                            className="risk-dist-segment"
                                            style={{ width: `${(riskDistribution.Critical / risks.length) * 100}%`, backgroundColor: RISK_CONFIG.Critical.color }}
                                        />
                                    )}
                                    {riskDistribution.High > 0 && (
                                        <div
                                            className="risk-dist-segment"
                                            style={{ width: `${(riskDistribution.High / risks.length) * 100}%`, backgroundColor: RISK_CONFIG.High.color }}
                                        />
                                    )}
                                    {riskDistribution.Medium > 0 && (
                                        <div
                                            className="risk-dist-segment"
                                            style={{ width: `${(riskDistribution.Medium / risks.length) * 100}%`, backgroundColor: RISK_CONFIG.Medium.color }}
                                        />
                                    )}
                                    {riskDistribution.Low > 0 && (
                                        <div
                                            className="risk-dist-segment"
                                            style={{ width: `${(riskDistribution.Low / risks.length) * 100}%`, backgroundColor: RISK_CONFIG.Low.color }}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="risk-tabs">
                        <button
                            className={`risk-tab ${activeTab === 'overview' ? 'active' : ''}`}
                            onClick={() => setActiveTab('overview')}
                        >
                            By Category
                        </button>
                        <button
                            className={`risk-tab ${activeTab === 'detailed' ? 'active' : ''}`}
                            onClick={() => setActiveTab('detailed')}
                        >
                            Detailed View
                        </button>
                    </div>
                </div>

                <div className="risk-content">
                    {activeTab === 'overview' ? (
                        <div className="risk-categories-grid">
                            {risksByCategory.map(category => {
                                const score = getCategoryScore(category.name);
                                const Icon = CATEGORY_ICONS[category.name] || Shield;
                                const scoreColor = score >= 75 ? '#16a34a' : score >= 50 ? '#ca8a04' : '#dc2626';

                                return (
                                    <div
                                        key={category.id}
                                        className="risk-category-card"
                                        onClick={() => setActiveTab('detailed')}
                                    >
                                        <div className="risk-category-header">
                                            <div className="risk-category-icon">
                                                <Icon size={18} />
                                            </div>
                                            <div className="risk-category-info">
                                                <div className="risk-category-name">{category.name}</div>
                                                <div className="risk-category-count">{category.count} risk{category.count !== 1 ? 's' : ''}</div>
                                            </div>
                                        </div>
                                        <div className="risk-category-score">
                                            <div className="risk-category-score-bar">
                                                <div
                                                    className="risk-category-score-fill"
                                                    style={{ width: `${score}%`, backgroundColor: scoreColor }}
                                                />
                                            </div>
                                            <span className="risk-category-score-value">{score}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="risk-items-list">
                            {risks.map(risk => {
                                const config = RISK_CONFIG[risk.risk];
                                const isSelected = selectedRisk?.title === risk.title;

                                return (
                                    <div
                                        key={risk.title}
                                        className={`risk-item-card ${isSelected ? 'selected' : ''}`}
                                        onClick={() => setSelectedRisk(isSelected ? null : risk)}
                                    >
                                        <div className="risk-item-header">
                                            <div
                                                className="risk-item-indicator"
                                                style={{ backgroundColor: config.color }}
                                            />
                                            <div className="risk-item-content">
                                                <div className="risk-item-title-row">
                                                    <span className="risk-item-title">{risk.title}</span>
                                                    <span
                                                        className="risk-item-badge"
                                                        style={{ backgroundColor: config.bgColor, color: config.textColor }}
                                                    >
                                                        {config.label}
                                                    </span>
                                                </div>
                                                <div className="risk-item-category">{risk.category}</div>
                                                <div className="risk-item-description">{risk.description}</div>
                                                <div className="risk-item-expand">
                                                    {isSelected ? 'Show less' : 'Show details'}
                                                    <ChevronRight size={14} style={{ transform: isSelected ? 'rotate(90deg)' : 'none' }} />
                                                </div>
                                            </div>
                                        </div>

                                        <div className={`risk-item-details ${isSelected ? 'expanded' : ''}`}>
                                            <div className="risk-item-section">
                                                <div className="risk-item-section-title">Business Impact</div>
                                                <div className="risk-item-section-text">{risk.businessImpact}</div>
                                            </div>
                                            <div className="risk-item-section">
                                                <div className="risk-item-section-title">Recommendation</div>
                                                <div className="risk-item-section-text">{risk.recommendation}</div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
