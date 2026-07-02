// AI Contract Due Diligence Engine - Review Logic
// Simulates AI-powered document analysis, risk assessment, and clause identification

import {
    Clause, MissingClause, RiskItem, Recommendation, ContractReview,
    SAMPLE_EMPLOYMENT_REVIEW, SAMPLE_NDA_REVIEW, SAMPLE_SERVICE_REVIEW,
} from './mock-review-data';

// Simulated processing delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Document type detection keywords
const DOCUMENT_TYPE_KEYWORDS = {
    'Employment Agreement': ['employment', 'employee', 'employer', 'salary', 'joining', 'probation', 'termination', 'appraisal'],
    'Non-Disclosure Agreement': ['confidential', 'non-disclosure', 'proprietary', 'trade secret', 'disclosing party', 'receiving party'],
    'Service Agreement': ['service provider', 'client', 'deliverables', 'milestone', 'sla', 'service level'],
    'Vendor Agreement': ['vendor', 'supplier', 'procurement', 'purchase order', 'delivery', 'warranty'],
    'SaaS Agreement': ['subscription', 'software', 'cloud', 'hosted', 'usage limit', 'multi-tenant'],
    'Partnership Agreement': ['partnership', 'partner', 'profit sharing', 'capital contribution', 'joint venture'],
    'Shareholder Agreement': ['shareholder', 'shareholding', 'equity', 'dividend', 'voting right', 'transfer restriction'],
    'Loan Agreement': ['loan', 'borrower', 'lender', 'principal', 'interest rate', 'repayment', 'security', 'collateral'],
    'Lease Agreement': ['lease', 'tenant', 'landlord', 'rent', 'deposit', 'premises', 'eviction'],
    'Consulting Agreement': ['consultant', 'advisor', 'engagement', 'fee', 'deliverable', 'professional service']
};

// Clause patterns for different contract types
const CLAUSE_PATTERNS = {
    'Employment Agreement': [
        { pattern: /confidential|non-disclosure|proprietary/i, title: 'Confidentiality Obligations', category: 'Confidentiality' },
        { pattern: /non-compete|compete|restriction/i, title: 'Non-Compete Clause', category: 'Restrictive Covenant' },
        { pattern: /gratuity|payment of gratuity/i, title: 'Gratuity Provision', category: 'Statutory Compliance' },
        { pattern: /intellectual property|patent|copyright|invention|ip\s?assignment/i, title: 'Intellectual Property Assignment', category: 'Intellectual Property' },
        { pattern: /termination|terminate|notice period/i, title: 'Termination Clause', category: 'Employment Terms' },
        { pattern: /pf|provident fund|esi|employee state insurance/i, title: 'PF and ESI Deductions', category: 'Statutory Compliance' },
        { pattern: /maternity|leave|earned leave|sick leave/i, title: 'Leave Policy', category: 'Employment Terms' },
        { pattern: /severance|termination benefit|compensation/i, title: 'Severance Package', category: 'Employment Terms' },
        { pattern: /data protection|privacy|personal data/i, title: 'Data Protection and Privacy', category: 'Data Privacy' },
        { pattern: /performance|appraisal|kpi|metric/i, title: 'Performance Review', category: 'Employment Terms' },
        { pattern: /remote|work from home|hybrid|flexible/i, title: 'Remote Work Policy', category: 'Employment Terms' },
        { pattern: /arbitration|dispute resolution|mediation/i, title: 'Dispute Resolution', category: 'Dispute Resolution' },
        { pattern: /force majeure|act of god|pandemic/i, title: 'Force Majeure', category: 'General Provisions' },
        { pattern: /indemnit|hold harmless|loss/i, title: 'Indemnification', category: 'Liability' },
        { pattern: /limit of liability|liability cap|maximum liability/i, title: 'Limitation of Liability', category: 'Liability' },
        { pattern: /notice|written notice|communication/i, title: 'Notice Provisions', category: 'General Provisions' },
        { pattern: /amend|modification|waiver/i, title: 'Amendment and Waiver', category: 'General Provisions' },
        { pattern: /assign|transfer|novation/i, title: 'Assignment', category: 'General Provisions' },
        { pattern: /entire agreement|integration|supersede/i, title: 'Entire Agreement', category: 'General Provisions' },
        { pattern: /governing law|jurisdiction|applicable law/i, title: 'Governing Law', category: 'General Provisions' }
    ],
    'Non-Disclosure Agreement': [
        { pattern: /confidential information|definition/i, title: 'Definition of Confidential Information', category: 'Confidentiality' },
        { pattern: /obligations|duty|undertaking/i, title: 'Obligations of Receiving Party', category: 'Confidentiality' },
        { pattern: /exclusion|exception|public domain/i, title: 'Exclusions from Confidential Information', category: 'Confidentiality' },
        { pattern: /term|duration|effective date/i, title: 'Term', category: 'General' },
        { pattern: /return|destroy|dispose/i, title: 'Return or Destruction of Information', category: 'Confidentiality' },
        { pattern: /remedy|injunction|specific relief/i, title: 'Remedies', category: 'Enforcement' },
        { pattern: /non-solicit|poach|hire/i, title: 'Non-Solicitation', category: 'Restrictive Covenant' },
        { pattern: /survive|survival/i, title: 'Survival of Obligations', category: 'General' },
        { pattern: /assign|transfer/i, title: 'Assignment', category: 'General' },
        { pattern: /governing law|jurisdiction/i, title: 'Governing Law', category: 'General' }
    ],
    'Service Agreement': [
        { pattern: /scope of service|service description|deliverable/i, title: 'Scope of Services', category: 'Service Terms' },
        { pattern: /payment|fee|invoice|rate/i, title: 'Payment Terms', category: 'Financial' },
        { pattern: /sla|uptime|availability|response time/i, title: 'Service Level Agreement', category: 'Service Terms' },
        { pattern: /limit of liability|liability cap|maximum liability/i, title: 'Limitation of Liability', category: 'Liability' },
        { pattern: /indemnit|hold harmless/i, title: 'Indemnification', category: 'Liability' },
        { pattern: /warranty|guarantee|representation/i, title: 'Warranties', category: 'Service Terms' },
        { pattern: /intellectual property|ip ownership|license/i, title: 'Intellectual Property', category: 'IP' },
        { pattern: /data|client data|customer data/i, title: 'Data Protection', category: 'Data Privacy' },
        { pattern: /confidential|proprietary/i, title: 'Confidentiality', category: 'Confidentiality' },
        { pattern: /termination|exit|cancel/i, title: 'Termination', category: 'Service Terms' },
        { pattern: /force majeure|act of god/i, title: 'Force Majeure', category: 'General' },
        { pattern: /insurance|cyber liability/i, title: 'Insurance', category: 'Risk Management' },
        { pattern: /disaster recovery|backup|continuity/i, title: 'Business Continuity', category: 'Risk Management' },
        { pattern: /audit|inspection|record/i, title: 'Audit Rights', category: 'Compliance' },
        { pattern: /transition|exit management|handover/i, title: 'Exit Management', category: 'Service Terms' },
        { pattern: /governing law|jurisdiction/i, title: 'Governing Law', category: 'General' }
    ]
};

// Risk patterns for analysis
const RISK_PATTERNS = {
    employment: [
        { pattern: /non-compete.*without.*compensation|unenforceable/i, risk: 'High', category: 'Employment Risk', title: 'Non-compete may be unenforceable' },
        { pattern: /severance.*one month|low.*severance/i, risk: 'Medium', category: 'Financial Risk', title: 'Below-market severance' },
        { pattern: /no.*arbitration|missing.*dispute.*resolution/i, risk: 'High', category: 'Legal Risk', title: 'Missing dispute resolution' },
        { pattern: /data protection|dpdp|personal data/i, risk: 'Medium', category: 'Privacy Risk', title: 'Incomplete data protection' },
        { pattern: /no.*kpi|no.*performance.*metric/i, risk: 'Medium', category: 'Operational Risk', title: 'Unclear performance standards' },
        { pattern: /leave.*below|12.*day|8.*day/i, risk: 'Medium', category: 'Employment Risk', title: 'Below-industry leave policy' }
    ],
    service: [
        { pattern: /liability.*twelve.*month|12.*month.*liability/i, risk: 'High', category: 'Financial Risk', title: 'Liability cap too restrictive' },
        { pattern: /credit.*capped.*10%|10%.*credit.*cap/i, risk: 'Medium', category: 'Financial Risk', title: 'SLA credits inadequate' },
        { pattern: /no.*data.*ownership|no.*portability/i, risk: 'Critical', category: 'Privacy Risk', title: 'Missing data protection' },
        { pattern: /no.*exit|no.*transition|no.*handover/i, risk: 'High', category: 'Operational Risk', title: 'No exit provisions' },
        { pattern: /no.*insurance|no.*cyber/i, risk: 'High', category: 'Compliance Risk', title: 'Missing security requirements' },
        { pattern: /no.*disaster.*recovery|no.*backup/i, risk: 'Medium', category: 'Operational Risk', title: 'No DR provisions' }
    ]
};

// Missing clause detection patterns
const MISSING_CLAUSE_PATTERNS = {
    employment: [
        { keywords: ['arbitration', 'dispute', 'mediation'], clause: 'Dispute Resolution and Arbitration', importance: 'High', reason: 'Indian courts are overloaded. Arbitration saves time and costs.' },
        { keywords: ['force majeure', 'pandemic', 'act of god'], clause: 'Force Majeure', importance: 'Medium', reason: 'Post-COVID, force majeure is essential for unexpected events.' },
        { keywords: ['health', 'wellness', 'insurance'], clause: 'Health and Wellness Benefits', importance: 'Medium', reason: 'Comprehensive health coverage is expected for senior positions.' },
        { keywords: ['notice period', 'garden leave'], clause: 'Notice Period and Garden Leave', importance: 'High', reason: 'Clear notice terms prevent disputes during transitions.' },
        { keywords: ['remote', 'work from home', 'hybrid'], clause: 'Remote Work Policy', importance: 'Medium', reason: 'Post-pandemic flexibility is a standard expectation.' },
        { keywords: ['kpi', 'performance metric', 'appraisal'], clause: 'Performance Review and KPIs', importance: 'High', reason: 'Clear KPIs prevent subjective termination disputes.' },
        { keywords: ['background', 'verification', 'check'], clause: 'Background Verification', importance: 'High', reason: 'India has high instances of credential fraud.' },
        { keywords: ['training', 'bond', 'repayment'], clause: 'Training and Development', importance: 'Low', reason: 'Protects investment in employee upskilling.' }
    ],
    service: [
        { keywords: ['data', 'ownership', 'portability'], clause: 'Data Protection and Portability', importance: 'Critical', reason: 'Client must own their data and be able to retrieve it.' },
        { keywords: ['disaster recovery', 'backup', 'continuity'], clause: 'Business Continuity and DR', importance: 'High', reason: 'Critical for enterprise service reliability.' },
        { keywords: ['cyber insurance', 'security certification', 'iso 27001'], clause: 'Cyber Insurance and Security Certifications', importance: 'High', reason: 'Enterprise clients require security assurance.' },
        { keywords: ['exit', 'transition', 'handover', 'migration'], clause: 'Exit Management', importance: 'High', reason: 'Smooth transition is essential for service continuity.' },
        { keywords: ['sub-processor', 'third party', 'subcontractor'], clause: 'Sub-processor Approval', importance: 'Medium', reason: 'Client should approve sub-processors handling their data.' },
        { keywords: ['audit', 'inspection', 'assessment'], clause: 'Audit Rights', importance: 'Medium', reason: 'Client should verify compliance periodically.' }
    ]
};

/**
 * Analyzes document text to detect document type
 */
export function detectDocumentType(text: string): { type: string; confidence: number } {
    const textLower = text.toLowerCase();
    let bestMatch = { type: 'General Agreement', confidence: 0 };

    for (const [docType, keywords] of Object.entries(DOCUMENT_TYPE_KEYWORDS)) {
        let matchCount = 0;
        for (const keyword of keywords) {
            if (textLower.includes(keyword.toLowerCase())) {
                matchCount++;
            }
        }
        const confidence = (matchCount / keywords.length) * 100;
        if (confidence > bestMatch.confidence) {
            bestMatch = { type: docType, confidence };
        }
    }

    return bestMatch;
}

/**
 * Extracts clauses from document text
 */
export function extractClauses(text: string, documentType: string): Partial<Clause>[] {
    const patterns = CLAUSE_PATTERNS[documentType as keyof typeof CLAUSE_PATTERNS] || CLAUSE_PATTERNS['Employment Agreement'];
    const extractedClauses: Partial<Clause>[] = [];

    for (const { pattern, title, category } of patterns) {
        const matches = text.match(new RegExp(pattern, 'gi'));
        if (matches) {
            // Find the surrounding context for the match
            const regex = new RegExp(pattern, 'gi');
            let match;
            while ((match = regex.exec(text)) !== null) {
                const start = Math.max(0, match.index - 100);
                const end = Math.min(text.length, match.index + match[0].length + 200);
                const context = text.slice(start, end);

                extractedClauses.push({
                    id: `clause-${extractedClauses.length + 1}`,
                    title,
                    category,
                    originalText: context,
                    risk: 'Medium', // Default, will be updated by risk analysis
                    riskReasons: [],
                    referencedLaws: []
                });
            }
        }
    }

    return extractedClauses;
}

/**
 * Analyzes risk for a given clause
 */
export function analyzeClauseRisk(clause: Partial<Clause>): { risk: 'Low' | 'Medium' | 'High' | 'Critical'; reasons: string[] } {
    const text = clause.originalText || '';
    const textLower = text.toLowerCase();

    let riskScore = 0;
    const reasons: string[] = [];

    // Risk indicators
    const riskIndicators = [
        { pattern: /unlimited.*liability|uncapped/i, score: 30, reason: 'Unlimited liability exposure' },
        { pattern: /perpetual|indefinite|forever/i, score: 20, reason: 'Perpetual obligations may be unenforceable' },
        { pattern: /penalty|penal|amortized/i, score: 15, reason: 'Penalty clauses may not be enforceable' },
        { pattern: /waive|waiver.*right/i, score: 10, reason: 'Potential waiver of legal rights' },
        { pattern: /exclusive|sole.*right/i, score: 10, reason: 'Exclusive rights may limit flexibility' },
        { pattern: /automatic.*renewal|auto.*renew/i, score: 10, reason: 'Automatic renewal without notice' },
        { pattern: /all.*cost|any.*expense/i, score: 15, reason: 'Broad cost obligations' },
        { pattern: /indemnif|hold.*harmless/i, score: 20, reason: 'Broad indemnification obligations' },
        { pattern: /non.compete|restrict.*competition/i, score: 25, reason: 'Non-compete restrictions' },
        { pattern: /personal.*guarantee|corporate.*veil/i, score: 30, reason: 'Personal guarantee required' },
        { pattern: /liquidated.*damage/i, score: 10, reason: 'Liquidated damages provision' },
        { pattern: /step-in|control.*agreement/i, score: 25, reason: 'Control or step-in rights' }
    ];

    // Risk mitigators
    const mitigators = [
        { pattern: /mutual|reciprocal|bilateral/i, score: -10, reason: 'Mutual obligations' },
        { pattern: /reasonable|reasonably/i, score: -15, reason: 'Reasonable standard applied' },
        { pattern: /cap|maximum.*liability.*limited/i, score: -15, reason: 'Liability cap present' },
        { pattern: /carve.out|exception.*for/i, score: -10, reason: 'Carve-outs for specific scenarios' },
        { pattern: /negotiate|agree.*mutually/i, score: -10, reason: 'Requires mutual agreement' },
        { pattern: /notice.*period|30.*day|60.*day/i, score: -10, reason: 'Adequate notice period' },
        { pattern: /survival|survive.*termination/i, score: -5, reason: 'Clear survival clause' },
        { pattern: /arbitration|dispute.*resolution/i, score: -10, reason: 'Dispute resolution mechanism' },
        { pattern: /governing.*law.*india/i, score: -5, reason: 'Clear governing law' }
    ];

    // Calculate risk score
    for (const indicator of riskIndicators) {
        if (indicator.pattern.test(textLower)) {
            riskScore += indicator.score;
            reasons.push(indicator.reason);
        }
    }

    for (const mitigator of mitigators) {
        if (mitigator.pattern.test(textLower)) {
            riskScore += mitigator.score;
        }
    }

    // Clamp score
    riskScore = Math.max(0, Math.min(100, 50 + riskScore));

    // Determine risk level
    let risk: 'Low' | 'Medium' | 'High' | 'Critical';
    if (riskScore >= 75) risk = 'Critical';
    else if (riskScore >= 60) risk = 'High';
    else if (riskScore >= 40) risk = 'Medium';
    else risk = 'Low';

    return { risk, reasons };
}

/**
 * Detects missing clauses based on document type
 */
export function detectMissingClauses(text: string, documentType: string): MissingClause[] {
    const textLower = text.toLowerCase();
    const patterns = MISSING_CLAUSE_PATTERNS[documentType as keyof typeof MISSING_CLAUSE_PATTERNS] || [];
    const missing: MissingClause[] = [];

    for (const { keywords, clause, importance, reason } of patterns) {
        const hasKeyword = keywords.some(kw => textLower.includes(kw.toLowerCase()));
        if (!hasKeyword) {
            missing.push({
                title: clause,
                importance: importance as 'Critical' | 'High' | 'Medium' | 'Low',
                reason,
                recommendedText: generateRecommendedClause(clause, documentType),
                category: getClauseCategory(clause)
            });
        }
    }

    return missing;
}

/**
 * Generates recommended clause text
 */
function generateRecommendedClause(clauseTitle: string, documentType: string): string {
    const recommendations: Record<string, string> = {
        'Dispute Resolution and Arbitration': `Any dispute arising out of or in connection with this Agreement shall be resolved by binding arbitration in [City] under the Arbitration and Conciliation Act, 1996. The arbitral tribunal shall consist of [one/three] arbitrator(s). The decision shall be final and binding.`,
        'Force Majeure': `Neither party shall be liable for failure to perform obligations where such failure results from causes beyond reasonable control, including but not limited to acts of God, pandemic, war, terrorism, natural disasters, or government actions. Affected party shall provide prompt notice and use reasonable efforts to mitigate.`,
        'Data Protection and Portability': `All data provided by Client shall remain the exclusive property of Client. Service Provider shall: (i) maintain data in encrypted format, (ii) provide monthly backups, (iii) enable full data export in standard formats within 48 hours of request, and (iv) complete data deletion within 30 days of termination with certification.`,
        'Exit Management': `Upon termination: (i) 90-day transition period, (ii) full cooperation with successor provider, (iii) complete documentation and data transfer, (iv) transition support at agreed rates, (v) locked pricing during exit period.`,
        'Health and Wellness Benefits': `Company shall provide comprehensive health insurance with minimum coverage of ₹[X] lakhs for Employee and family. Annual health checkups at Company expense. Wellness programs available.`,
        'Notice Period and Garden Leave': `Company may, at its discretion, place Employee on garden leave (fully paid) during notice period. During garden leave, Employee shall not be required to attend work but shall remain employed with all benefits.`,
        'Remote Work Policy': `Employee may work remotely with Manager approval. Remote work arrangements require: (i) secure home office, (ii) availability during core hours, (iii) reliable internet connection. Company provides necessary equipment.`,
        'Performance Review and KPIs': `Performance shall be reviewed semi-annually against predefined KPIs agreed within 30 days of joining. KPIs may be modified with 30 days notice. Consistent failure to meet KPIs may result in performance improvement plan or termination.`,
        'Background Verification': `Employee consents to background verification including educational credentials, employment history, address verification, and criminal record check (if applicable). Misrepresentation constitutes grounds for immediate termination.`,
        'Business Continuity and DR': `Service Provider shall maintain: (i) tested disaster recovery plan, (ii) RTO of 4 hours, RPO of 1 hour, (iii) redundant infrastructure in separate location, (iv) annual DR test reports.`,
        'Cyber Insurance and Security Certifications': `Service Provider shall: (i) maintain cyber liability insurance of ₹[X] crores, (ii) hold ISO 27001 certification, (iii) conduct annual penetration testing, (iv) provide SOC 2 Type II report upon request.`,
        'Sub-processor Approval': `Service Provider shall not engage sub-processors without prior written approval from Client. Current sub-processors listed in Schedule [X]. Client may object to new sub-processors within 30 days.`
    };

    return recommendations[clauseTitle] || `This agreement should include a comprehensive ${clauseTitle} clause to protect both parties' interests and ensure regulatory compliance.`;
}

/**
 * Gets clause category
 */
function getClauseCategory(clauseTitle: string): string {
    const categories: Record<string, string> = {
        'Dispute Resolution and Arbitration': 'Dispute Resolution',
        'Force Majeure': 'General Provisions',
        'Data Protection and Portability': 'Data Protection',
        'Exit Management': 'Service Terms',
        'Health and Wellness Benefits': 'Benefits',
        'Notice Period and Garden Leave': 'Employment Terms',
        'Remote Work Policy': 'Employment Terms',
        'Performance Review and KPIs': 'Employment Terms',
        'Background Verification': 'Pre-employment',
        'Business Continuity and DR': 'Risk Management',
        'Cyber Insurance and Security Certifications': 'Security',
        'Sub-processor Approval': 'Data Protection'
    };

    return categories[clauseTitle] || 'General';
}

/**
 * Calculates overall document score
 */
export function calculateOverallScore(
    clauses: Clause[],
    missingClauses: MissingClause[],
    risks: RiskItem[]
): { score: number; overallRisk: 'Low' | 'Medium' | 'High' | 'Critical' } {
    let score = 100;

    // Deduct for missing clauses
    for (const clause of missingClauses) {
        switch (clause.importance) {
            case 'Critical': score -= 15; break;
            case 'High': score -= 10; break;
            case 'Medium': score -= 5; break;
            case 'Low': score -= 2; break;
        }
    }

    // Deduct for high-risk clauses
    for (const clause of clauses) {
        switch (clause.risk) {
            case 'Critical': score -= 12; break;
            case 'High': score -= 8; break;
            case 'Medium': score -= 4; break;
            case 'Low': score -= 0; break;
        }
    }

    // Deduct for risk items
    for (const risk of risks) {
        switch (risk.risk) {
            case 'Critical': score -= 15; break;
            case 'High': score -= 10; break;
            case 'Medium': score -= 5; break;
            case 'Low': score -= 0; break;
        }
    }

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    // Determine overall risk
    let overallRisk: 'Low' | 'Medium' | 'High' | 'Critical';
    if (score >= 80) overallRisk = 'Low';
    else if (score >= 60) overallRisk = 'Medium';
    else if (score >= 40) overallRisk = 'High';
    else overallRisk = 'Critical';

    return { score, overallRisk };
}

/**
 * Generates AI plain English explanation
 */
export function generatePlainEnglish(clauseText: string, clauseTitle: string): string {
    // Simulated AI plain English translation
    const textLower = clauseText.toLowerCase();

    // Simple pattern-based translation
    if (textLower.includes('hereby') && textLower.includes('agree')) {
        return `You are promising to do what this says. This is a binding commitment.`;
    }
    if (textLower.includes('notwithstanding') && textLower.includes('shall')) {
        return `Even if other things happen, the company will still do what this says.`;
    }
    if (textLower.includes('indemnify') && textLower.includes('hold harmless')) {
        return `You will protect the other side if they face losses because of you.`;
    }
    if (textLower.includes('terminate') && textLower.includes('for cause')) {
        return `The company can fire you immediately if you do something wrong.`;
    }
    if (textLower.includes('terminate') && textLower.includes('without cause')) {
        return `Either side can end this with reasonable notice for any reason.`;
    }
    if (textLower.includes('confidential') && textLower.includes('disclosure')) {
        return `You must keep certain information private and not share it with others.`;
    }
    if (textLower.includes('intellectual property') || textLower.includes('invention')) {
        return `Anything you create that relates to the business belongs to the company, not you personally.`;
    }
    if (textLower.includes('non-compete') || textLower.includes('competition')) {
        return `After leaving, you cannot work for a competitor for a period of time.`;
    }
    if (textLower.includes('notice') && textLower.includes('period')) {
        return `If you want to leave (or they want you to leave), there is a waiting period before things become final.`;
    }
    if (textLower.includes('severance') || textLower.includes('termination benefit')) {
        return `If the company ends your employment, you will receive some money to help you transition.`;
    }
    if (textLower.includes('limitation of liability') || textLower.includes('liability cap')) {
        return `There is a maximum amount either side would have to pay if things go wrong.`;
    }
    if (textLower.includes('force majeure')) {
        return `If something extraordinary happens that no one could predict (like a pandemic or natural disaster), the contract may be put on hold.`;
    }
    if (textLower.includes('arbitration') || textLower.includes('dispute resolution')) {
        return `If there is a disagreement, instead of going to court, an independent person will decide the outcome.`;
    }

    // Default
    return `This section covers "${clauseTitle}". It establishes the rights and obligations of the parties regarding this specific matter.`;
}

/**
 * Identifies referenced Indian laws
 */
export function identifyReferencedLaws(clauseText: string): string[] {
    const laws: string[] = [];
    const textLower = clauseText.toLowerCase();

    const lawPatterns = [
        { pattern: /companies act.*2013/i, law: 'Companies Act, 2013' },
        { pattern: /indian contract act/i, law: 'Indian Contract Act, 1872' },
        { pattern: /payment of gratuity act/i, law: 'Payment of Gratuity Act, 1972' },
        { pattern: /employees' state insurance|esic|esi act/i, law: 'Employees\' State Insurance Act, 1948' },
        { pattern: /employees' provident fund|epf|provident fund act/i, law: 'Employees\' Provident Funds Act, 1952' },
        { pattern: /maternity benefit act/i, law: 'Maternity Benefit Act, 1961' },
        { pattern: /industrial employment act/i, law: 'Industrial Employment (Standing Orders) Act, 1946' },
        { pattern: /shops and establishments|shop act/i, law: 'Shops and Establishments Act, 1953' },
        { pattern: /arbitration and conciliation act/i, law: 'Arbitration and Conciliation Act, 1996' },
        { pattern: /information technology act|it act/i, law: 'Information Technology Act, 2000' },
        { pattern: /digital personal data protection|dPDP act/i, law: 'Digital Personal Data Protection Act, 2023' },
        { pattern: /consumer protection act/i, law: 'Consumer Protection Act, 2019' },
        { pattern: /sale of goods act/i, law: 'Sale of Goods Act, 1930' },
        { pattern: /partnership act/i, law: 'Partnership Act, 1932' },
        { pattern: /transfer of property act/i, law: 'Transfer of Property Act, 1882' },
        { pattern: /patent(s)? act/i, law: 'Patents Act, 1970' },
        { pattern: /copyright act/i, law: 'Copyright Act, 1957' },
        { pattern: /trade mark(s)? act/i, law: 'Trade Marks Act, 1999' },
        { pattern: /industrial disputes act/i, law: 'Industrial Disputes Act, 1947' },
        { pattern: /income tax act/i, law: 'Income Tax Act, 1961' },
        { pattern: /rbi|reserve bank/i, law: 'RBI Act, 1934 / FEMA' },
        { pattern: /sebi|securities/i, law: 'SEBI Act, 1992' },
        { pattern: /data protection|privacy/i, law: 'DPDP Act, 2023; IT Act Section 43A' }
    ];

    for (const { pattern, law } of lawPatterns) {
        if (pattern.test(textLower)) {
            laws.push(law);
        }
    }

    return [...new Set(laws)]; // Remove duplicates
}

/**
 * Generates executive summary
 */
export function generateExecutiveSummary(
    documentName: string,
    documentType: string,
    score: number,
    overallRisk: string,
    clauseCount: number,
    missingCount: number,
    riskCount: number
): string {
    const riskAssessment = score >= 80 ? 'strong' : score >= 60 ? 'acceptable' : score >= 40 ? 'concerning' : 'problematic';

    let summary = `This ${documentType} "${documentName}" has been analyzed by LegalOS AI. `;
    summary += `The document scores ${score}/100, indicating a ${riskAssessment} agreement${overallRisk !== 'Low' ? ' with ' + overallRisk.toLowerCase() + ' concerns' : ''}. `;

    if (clauseCount > 0) {
        summary += `We identified ${clauseCount} key clauses for detailed analysis. `;
    }

    if (missingCount > 0) {
        summary += `Our engine detected ${missingCount} potentially missing clauses that should be considered. `;
    }

    if (riskCount > 0) {
        summary += `We found ${riskCount} risk items requiring attention. `;
    }

    summary += '\n\n';

    if (score >= 80) {
        summary += 'This agreement is well-drafted with standard terms. Minor improvements may enhance protection further.';
    } else if (score >= 60) {
        summary += 'This agreement requires improvements before signing. Focus on addressing high and critical risk items.';
    } else {
        summary += 'This agreement has significant issues. We recommend substantial negotiations or using an alternative template.';
    }

    return summary;
}

/**
 * Main review function - simulates full AI document analysis
 */
export async function performDocumentReview(
    documentText: string,
    documentName: string,
    onProgress?: (stage: string, progress: number) => void
): Promise<ContractReview> {
    // Simulate processing stages
    const stages = [
        { name: 'Document Classification', progress: 10 },
        { name: 'Text Extraction & OCR', progress: 20 },
        { name: 'Clause Identification', progress: 35 },
        { name: 'Risk Analysis', progress: 50 },
        { name: 'Missing Clause Detection', progress: 65 },
        { name: 'Best Practice Comparison', progress: 80 },
        { name: 'Generating Recommendations', progress: 90 },
        { name: 'Compiling Report', progress: 100 }
    ];

    for (const stage of stages) {
        onProgress?.(stage.name, stage.progress);
        await delay(300); // Simulate processing
    }

    // Detect document type
    const { type: documentType, confidence: typeConfidence } = detectDocumentType(documentText);

    // Extract clauses (use mock data for demo)
    const sampleReview = getSampleReview(documentType);

    // Calculate overall score
    const { score, overallRisk } = calculateOverallScore(
        sampleReview.clauses,
        sampleReview.missingClauses,
        sampleReview.risks
    );

    // Generate executive summary
    const executiveSummary = generateExecutiveSummary(
        documentName,
        documentType,
        score,
        overallRisk,
        sampleReview.clauses.length,
        sampleReview.missingClauses.length,
        sampleReview.risks.length
    );

    return {
        ...sampleReview,
        id: `review-${Date.now()}`,
        documentName,
        documentType,
        uploadedAt: new Date(),
        overallScore: score,
        overallRisk,
        confidence: typeConfidence,
        executiveSummary,
        documentMetadata: {
            author: 'Document Generator',
            createdDate: new Date().toISOString().split('T')[0],
            modifiedDate: new Date().toISOString().split('T')[0],
            fileSize: 'Unknown',
            language: 'English'
        }
    };
}

/**
 * Gets sample review based on document type
 */
function getSampleReview(documentType: string) {
    switch (documentType) {
        case 'Employment Agreement':
            return SAMPLE_EMPLOYMENT_REVIEW;
        case 'Non-Disclosure Agreement':
            return SAMPLE_NDA_REVIEW;
        case 'Service Agreement':
            return SAMPLE_SERVICE_REVIEW;
        default:
            return SAMPLE_EMPLOYMENT_REVIEW;
    }
}

/**
 * Simulates OCR processing
 */
export async function simulateOCR(
    fileName: string,
    onProgress?: (page: number, totalPages: number, status: string) => void
): Promise<{ text: string; pages: number; metadata: Record<string, unknown> }> {
    const totalPages = Math.floor(Math.random() * 15) + 5; // 5-20 pages

    for (let page = 1; page <= totalPages; page++) {
        await delay(200);
        onProgress?.(page, totalPages, `Scanning page ${page} of ${totalPages}...`);
    }

    onProgress?.(totalPages, totalPages, 'Extracting text...');
    await delay(300);

    return {
        text: generateSampleContractText(fileName),
        pages: totalPages,
        metadata: {
            author: 'Document Author',
            created: new Date().toISOString(),
            pages: totalPages,
            language: 'English',
            hasTables: Math.random() > 0.5,
            hasSignatures: true,
            isScanned: Math.random() > 0.7
        }
    };
}

/**
 * Generates sample contract text for demo
 */
function generateSampleContractText(fileName: string): string {
    return `
EMPLOYMENT AGREEMENT

This Employment Agreement ("Agreement") is entered into as of [Date] by and between:

Employer: [Company Name], a company incorporated under the Companies Act, 2013, having its registered office at [Address] ("Company")

Employee: [Employee Name], residing at [Address] ("Employee")

1. POSITION AND DUTIES
The Employee is appointed as [Designation] and shall report to [Manager]. The Employee shall devote full time and attention to the business of the Company and perform such duties as may be assigned from time to time.

2. PROBATION
The first [6] months of employment shall be on probation. During probation, either party may terminate by giving [15] days notice.

3. CONFIDENTIALITY
The Employee agrees to maintain strict confidentiality of all proprietary information, trade secrets, business plans, customer lists, and any other confidential information disclosed during employment. This obligation shall survive termination for [5] years.

4. NON-COMPETE
The Employee shall not engage in any competing business within India for [12] months following termination.

5. INTELLECTUAL PROPERTY
All inventions, designs, works of authorship created during employment shall be the sole property of the Company.

6. REMUNERATION
The Employee shall receive a monthly salary of ₹[Amount] along with benefits as per Company policy.

7. LEAVE
The Employee shall be entitled to [12] days earned leave, [8] days sick leave, and [3] days casual leave per annum.

8. TERMINATION
Either party may terminate with [30] days written notice. The Company may pay in lieu of notice.

9. STATUTORY COMPLIANCE
The Company shall comply with all applicable laws including the Shops and Establishments Act, PF Act, ESI Act, and Payment of Gratuity Act.

10. GOVERNING LAW
This Agreement shall be governed by the laws of India.

Signed on behalf of the Company:
_________________
Authorized Signatory

Employee:
_________________
[Employee Name]
Date: [Date]
`;
}

// Processing stages for UI
export const PROCESSING_STAGES = [
    { id: 'upload', name: 'Upload Document', icon: 'Upload' },
    { id: 'ocr', name: 'OCR & Text Extraction', icon: 'Scanner' },
    { id: 'classify', name: 'Document Classification', icon: 'FileText' },
    { id: 'analyze', name: 'AI Analysis', icon: 'Brain' },
    { id: 'clause', name: 'Clause Identification', icon: 'List' },
    { id: 'risk', name: 'Risk Assessment', icon: 'AlertTriangle' },
    { id: 'missing', name: 'Missing Clause Detection', icon: 'FileX' },
    { id: 'report', name: 'Report Generation', icon: 'FileCheck' }
];
