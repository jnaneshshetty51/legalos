/**
 * Clause Analytics - LegalOS
 * Usage tracking and analytics for clause library
 */

import { CLAUSE_LIBRARY_DATA, type Clause, type ClauseCategory, type ClauseRiskLevel, type ContractType } from './clause-library-core';

// ============================================
// TYPES
// ============================================

export interface ClauseUsageRecord {
    clauseId: string;
    contractId: string;
    contractName: string;
    usedAt: Date;
    usedBy: string;
    variables?: Record<string, string>;
}

export interface ClauseAnalytics {
    clauseId: string;
    totalUsage: number;
    usageByMonth: { month: string; count: number }[];
    usageByContractType: { type: string; count: number }[];
    avgTimeToInsert: number; // in seconds
    successRate: number; // percentage
    alternativeUsage: { alternativeId: string; count: number }[];
    lastUsed: Date | null;
    trendingScore: number; // -100 to +100
}

export interface ClauseHealthScore {
    clauseId: string;
    overall: number; // 0-100
    usageScore: number; // 0-100
    freshnessScore: number; // 0-100
    completenessScore: number; // 0-100
    riskScore: number; // 0-100
    suggestions: string[];
}

export interface LibraryAnalytics {
    totalClauses: number;
    totalUsage: number;
    avgUsagePerClause: number;
    topClauses: { clauseId: string; usage: number }[];
    categoryDistribution: { category: string; count: number; usage: number }[];
    riskDistribution: { risk: ClauseRiskLevel; count: number }[];
    monthlyTrend: { month: string; added: number; used: number }[];
    healthDistribution: { healthy: number; needsAttention: number; atRisk: number };
}

// ============================================
// MOCK USAGE DATA
// ============================================

const generateMockUsageData = (): ClauseUsageRecord[] => {
    const records: ClauseUsageRecord[] = [];
    const contractNames = [
        'Service Agreement - TechCorp',
        'NDA - Startup Inc',
        'Consulting Agreement - ABC Ltd',
        'MSA - Global Services',
        'Vendor Agreement - SupplyCo',
        'Employment Contract - Senior Dev',
        'Freelancer Agreement - Design Studio',
        'SaaS Subscription - CloudTech'
    ];
    const users = ['Priya Sharma', 'Amit Kumar', 'Vikram Singh', 'Neha Patel', 'Rajesh Gupta'];
    const contractTypes = ['NDA', 'MSA', 'Service', 'Consulting', 'Vendor', 'Employment', 'Freelancer', 'SaaS'];

    CLAUSE_LIBRARY_DATA.forEach((clause) => {
        const usageCount = clause.usageCount;
        for (let i = 0; i < Math.min(usageCount, 20); i++) {
            const daysAgo = Math.floor(Math.random() * 365);
            records.push({
                clauseId: clause.id,
                contractId: `CTR-${String(Math.floor(Math.random() * 100)).padStart(3, '0')}`,
                contractName: contractNames[Math.floor(Math.random() * contractNames.length)],
                usedAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
                usedBy: users[Math.floor(Math.random() * users.length)],
                variables: clause.variables.length > 0
                    ? clause.variables.reduce((acc, v) => {
                        acc[v.name] = v.defaultValue || '';
                        return acc;
                    }, {} as Record<string, string>)
                    : undefined
            });
        }
    });

    return records;
};

const USAGE_RECORDS = generateMockUsageData();

// ============================================
// ANALYTICS FUNCTIONS
// ============================================

export function getClauseAnalytics(clauseId: string): ClauseAnalytics {
    const clause = CLAUSE_LIBRARY_DATA.find((c) => c.id === clauseId);
    if (!clause) {
        throw new Error(`Clause not found: ${clauseId}`);
    }

    const clauseUsage = USAGE_RECORDS.filter((r) => r.clauseId === clauseId);

    // Usage by month (last 12 months)
    const now = new Date();
    const monthCounts: Record<string, number> = {};
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        monthCounts[key] = 0;
    }
    clauseUsage.forEach((r) => {
        const key = `${r.usedAt.getFullYear()}-${String(r.usedAt.getMonth() + 1).padStart(2, '0')}`;
        if (monthCounts[key] !== undefined) {
            monthCounts[key]++;
        }
    });

    // Usage by contract type
    const contractTypeCounts: Record<string, number> = {};
    clauseUsage.forEach((r) => {
        const ct = clause.contractTypes[0] || 'Other';
        contractTypeCounts[ct] = (contractTypeCounts[ct] || 0) + 1;
    });

    // Calculate trending score
    const recentUsage = clauseUsage.filter((r) => {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        return r.usedAt >= thirtyDaysAgo;
    }).length;
    const previousUsage = clauseUsage.filter((r) => {
        const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        return r.usedAt >= sixtyDaysAgo && r.usedAt < thirtyDaysAgo;
    }).length;
    const trendingScore = previousUsage > 0
        ? Math.round(((recentUsage - previousUsage) / previousUsage) * 100)
        : recentUsage > 0 ? 100 : 0;

    return {
        clauseId,
        totalUsage: clause.usageCount,
        usageByMonth: Object.entries(monthCounts).map(([month, count]) => ({ month, count })),
        usageByContractType: Object.entries(contractTypeCounts).map(([type, count]) => ({ type, count })),
        avgTimeToInsert: Math.floor(Math.random() * 60) + 30, // 30-90 seconds
        successRate: 94 + Math.floor(Math.random() * 6), // 94-100%
        alternativeUsage: clause.alternativeClauses.map((alt) => ({
            alternativeId: alt.id,
            count: Math.floor(Math.random() * 20)
        })),
        lastUsed: clauseUsage.length > 0
            ? clauseUsage.sort((a, b) => b.usedAt.getTime() - a.usedAt.getTime())[0].usedAt
            : null,
        trendingScore: Math.max(-100, Math.min(100, trendingScore))
    };
}

export function getClauseHealthScore(clauseId: string): ClauseHealthScore {
    const clause = CLAUSE_LIBRARY_DATA.find((c) => c.id === clauseId);
    if (!clause) {
        throw new Error(`Clause not found: ${clauseId}`);
    }

    const suggestions: string[] = [];

    // Usage score (based on relative usage)
    const avgUsage = CLAUSE_LIBRARY_DATA.reduce((sum, c) => sum + c.usageCount, 0) / CLAUSE_LIBRARY_DATA.length;
    const usageScore = Math.min(100, Math.round((clause.usageCount / (avgUsage * 3)) * 100));
    if (usageScore < 30) suggestions.push('Low usage - consider promoting or reviewing this clause');

    // Freshness score (based on last update)
    const daysSinceUpdate = Math.floor((Date.now() - clause.updatedAt.getTime()) / (24 * 60 * 60 * 1000));
    const freshnessScore = daysSinceUpdate < 90 ? 100 : daysSinceUpdate < 180 ? 80 : daysSinceUpdate < 365 ? 60 : 40;
    if (daysSinceUpdate > 365) suggestions.push('Clause not updated in over a year - consider reviewing for accuracy');

    // Completeness score (based on metadata completeness)
    let completenessScore = 100;
    if (clause.summary.length < 50) completenessScore -= 20;
    if (clause.keywords.length < 3) completenessScore -= 15;
    if (clause.references.length === 0) completenessScore -= 15;
    if (clause.alternativeClauses.length === 0) completenessScore -= 10;
    if (clause.variables.length === 0) completenessScore -= 10;
    if (suggestions.length > 0) suggestions.push('Add more keywords and references to improve searchability');

    // Risk score (inverse of risk level)
    const riskScoreMap: Record<ClauseRiskLevel, number> = { Low: 100, Medium: 70, High: 40, Critical: 20 };
    const riskScore = riskScoreMap[clause.riskLevel];

    // Overall score
    const overall = Math.round(
        (usageScore * 0.3) + (freshnessScore * 0.2) + (completenessScore * 0.3) + (riskScore * 0.2)
    );

    return {
        clauseId,
        overall,
        usageScore,
        freshnessScore,
        completenessScore,
        riskScore,
        suggestions
    };
}

export function getLibraryAnalytics(): LibraryAnalytics {
    // Top clauses
    const topClauses = [...CLAUSE_LIBRARY_DATA]
        .sort((a, b) => b.usageCount - a.usageCount)
        .slice(0, 10)
        .map((c) => ({ clauseId: c.id, usage: c.usageCount }));

    // Category distribution
    const categoryData: Record<string, { count: number; usage: number }> = {};
    CLAUSE_LIBRARY_DATA.forEach((c) => {
        if (!categoryData[c.category]) {
            categoryData[c.category] = { count: 0, usage: 0 };
        }
        categoryData[c.category].count++;
        categoryData[c.category].usage += c.usageCount;
    });
    const categoryDistribution = Object.entries(categoryData).map(([category, data]) => ({
        category,
        count: data.count,
        usage: data.usage
    }));

    // Risk distribution
    const riskDistribution: { risk: ClauseRiskLevel; count: number }[] = [
        { risk: 'Low', count: CLAUSE_LIBRARY_DATA.filter((c) => c.riskLevel === 'Low').length },
        { risk: 'Medium', count: CLAUSE_LIBRARY_DATA.filter((c) => c.riskLevel === 'Medium').length },
        { risk: 'High', count: CLAUSE_LIBRARY_DATA.filter((c) => c.riskLevel === 'High').length },
        { risk: 'Critical', count: CLAUSE_LIBRARY_DATA.filter((c) => c.riskLevel === 'Critical').length }
    ];

    // Monthly trend (last 12 months)
    const now = new Date();
    const monthlyTrend: { month: string; added: number; used: number }[] = [];
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const added = CLAUSE_LIBRARY_DATA.filter((c) => {
            const created = new Date(c.createdAt);
            return created.getFullYear() === d.getFullYear() && created.getMonth() === d.getMonth();
        }).length;
        const used = USAGE_RECORDS.filter((r) => {
            return r.usedAt.getFullYear() === d.getFullYear() && r.usedAt.getMonth() === d.getMonth();
        }).length;
        monthlyTrend.push({ month: key, added, used });
    }

    // Health distribution
    const clausesByHealth = CLAUSE_LIBRARY_DATA.map((c) => getClauseHealthScore(c.id).overall);
    const healthy = clausesByHealth.filter((s) => s >= 70).length;
    const needsAttention = clausesByHealth.filter((s) => s >= 40 && s < 70).length;
    const atRisk = clausesByHealth.filter((s) => s < 40).length;

    return {
        totalClauses: CLAUSE_LIBRARY_DATA.length,
        totalUsage: CLAUSE_LIBRARY_DATA.reduce((sum, c) => sum + c.usageCount, 0),
        avgUsagePerClause: Math.round(CLAUSE_LIBRARY_DATA.reduce((sum, c) => sum + c.usageCount, 0) / CLAUSE_LIBRARY_DATA.length),
        topClauses,
        categoryDistribution,
        riskDistribution,
        monthlyTrend,
        healthDistribution: { healthy, needsAttention, atRisk }
    };
}

export function getRecommendedClauses(
    context: {
        contractType?: ContractType;
        category?: ClauseCategory;
        riskTolerance?: 'low' | 'medium' | 'high';
        keywords?: string[];
    }
): Clause[] {
    let results = [...CLAUSE_LIBRARY_DATA];

    // Filter by contract type
    if (context.contractType) {
        const contractType = context.contractType;
        results = results.filter((c) => c.contractTypes.includes(contractType));
    }

    // Filter by category
    if (context.category) {
        results = results.filter((c) => c.category === context.category);
    }

    // Filter by risk tolerance
    if (context.riskTolerance) {
        const riskMap: Record<string, ClauseRiskLevel[]> = {
            low: ['Low'],
            medium: ['Low', 'Medium'],
            high: ['Low', 'Medium', 'High', 'Critical']
        };
        results = results.filter((c) => riskMap[context.riskTolerance!].includes(c.riskLevel));
    }

    // Keyword matching
    if (context.keywords && context.keywords.length > 0) {
        results = results.map((c) => {
            const keywordMatches = context.keywords!.filter((kw) =>
                c.keywords.some((k) => k.toLowerCase().includes(kw.toLowerCase())) ||
                c.title.toLowerCase().includes(kw.toLowerCase()) ||
                c.summary.toLowerCase().includes(kw.toLowerCase())
            ).length;
            return { clause: c, matches: keywordMatches };
        })
            .filter((r) => r.matches > 0)
            .sort((a, b) => b.matches - a.matches)
            .map((r) => r.clause);
    }

    // Sort by usage and company standard
    return results
        .sort((a, b) => {
            if (a.isCompanyStandard && !b.isCompanyStandard) return -1;
            if (!a.isCompanyStandard && b.isCompanyStandard) return 1;
            return b.usageCount - a.usageCount;
        })
        .slice(0, 10);
}

export function getClauseSimilarity(clause1Id: string, clause2Id: string): number {
    const clause1 = CLAUSE_LIBRARY_DATA.find((c) => c.id === clause1Id);
    const clause2 = CLAUSE_LIBRARY_DATA.find((c) => c.id === clause2Id);

    if (!clause1 || !clause2) return 0;

    let score = 0;
    let maxScore = 0;

    // Category match (25 points)
    maxScore += 25;
    if (clause1.category === clause2.category) score += 25;

    // Contract type overlap (25 points)
    maxScore += 25;
    const contractTypeOverlap = clause1.contractTypes.filter((ct) => clause2.contractTypes.includes(ct)).length;
    const maxOverlap = Math.max(clause1.contractTypes.length, clause2.contractTypes.length);
    if (maxOverlap > 0) score += (contractTypeOverlap / maxOverlap) * 25;

    // Keyword overlap (25 points)
    maxScore += 25;
    const keywordOverlap = clause1.keywords.filter((kw) => clause2.keywords.includes(kw)).length;
    const maxKeywordOverlap = Math.max(clause1.keywords.length, clause2.keywords.length);
    if (maxKeywordOverlap > 0) score += (keywordOverlap / maxKeywordOverlap) * 25;

    // Risk level similarity (25 points)
    maxScore += 25;
    const riskOrder = ['Low', 'Medium', 'High', 'Critical'];
    const riskDiff = Math.abs(riskOrder.indexOf(clause1.riskLevel) - riskOrder.indexOf(clause2.riskLevel));
    score += (1 - riskDiff / 3) * 25;

    return Math.round((score / maxScore) * 100);
}

export function getAlternativeSuggestions(clauseId: string): { clause: Clause; similarity: number }[] {
    const clause = CLAUSE_LIBRARY_DATA.find((c) => c.id === clauseId);
    if (!clause) return [];

    return CLAUSE_LIBRARY_DATA
        .filter((c) => c.id !== clauseId && c.category === clause.category)
        .map((c) => ({ clause: c, similarity: getClauseSimilarity(clauseId, c.id) }))
        .filter((r) => r.similarity >= 40)
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 5);
}
