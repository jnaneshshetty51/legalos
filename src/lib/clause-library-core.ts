/**
 * Clause Library Core - LegalOS
 * Comprehensive clause management system with versioning, analytics, and AI features
 */

// ============================================
// TYPES & INTERFACES
// ============================================

export type ClauseStatus = 'Draft' | 'Review' | 'Approved' | 'Published';
export type ClauseRiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type ContractType = 'NDA' | 'MSA' | 'Employment' | 'Freelancer' | 'Vendor' | 'Service' | 'SaaS' | 'Partnership' | 'Shareholder' | 'Consulting' | 'Lease' | 'Custom';
export type Jurisdiction = 'India' | 'Karnataka' | 'Maharashtra' | 'Delhi' | 'Tamil Nadu' | 'Gujarat' | 'International';
export type Industry = 'Technology' | 'Healthcare' | 'Finance' | 'Manufacturing' | 'Retail' | 'Real Estate' | 'Education' | 'Media' | 'Telecommunications' | 'Transportation';

export type ClauseCategory =
    | 'Employment'
    | 'Commercial'
    | 'Corporate'
    | 'Technology'
    | 'Finance'
    | 'Vendor'
    | 'Real Estate'
    | 'Compliance'
    | 'Privacy'
    | 'Litigation'
    | 'Intellectual Property';

export interface Variable {
    name: string;
    label: string;
    type: 'text' | 'number' | 'date' | 'select' | 'currency' | 'percentage';
    required: boolean;
    defaultValue?: string;
    options?: string[];
    description?: string;
}

export interface ClauseReference {
    act?: string;
    section?: string;
    description?: string;
    url?: string;
}

export interface ClauseVersion {
    version: number;
    content: string;
    changedBy: string;
    changedAt: Date;
    changes: string;
    riskLevel?: ClauseRiskLevel;
}

export interface ClauseAlternative {
    id: string;
    name: string;
    text: string;
    riskLevel: ClauseRiskLevel;
    recommendation?: string;
}

export interface Clause {
    id: string;
    title: string;
    content: string;
    summary: string;
    purpose: string;
    category: ClauseCategory;
    contractTypes: ContractType[];
    jurisdiction: Jurisdiction;
    industry: Industry | 'General';
    riskLevel: ClauseRiskLevel;
    keywords: string[];
    variables: Variable[];
    dependencies: string[];
    alternativeClauses: ClauseAlternative[];
    version: number;
    versionHistory: ClauseVersion[];
    status: ClauseStatus;
    owner: string;
    createdBy: string;
    approvedBy?: string;
    usageCount: number;
    linkedContracts: string[];
    createdAt: Date;
    updatedAt: Date;
    isCompanyStandard: boolean;
    isFavorite: boolean;
    readingTime: number;
    references: ClauseReference[];
}

export interface ClauseCollection {
    id: string;
    name: string;
    description: string;
    category: ClauseCategory;
    clauseIds: string[];
    isPublic: boolean;
    usageCount: number;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// INDIAN LEGAL REFERENCES
// ============================================

const LEGAL_REFS = {
    confidentiality: [
        { act: 'Indian Contract Act, 1872', section: 'Section 17', description: 'Definition of fraud includes concealment' },
        { act: 'Information Technology Act, 2000', section: 'Section 72', description: 'Penalties for breach of confidentiality' },
        { act: 'DPDP Act, 2023', section: 'Section 8', description: 'Data fiduciary obligations' }
    ],
    termination: [
        { act: 'Indian Contract Act, 1872', section: 'Section 39', description: 'Obligor abandons performance before completion' },
        { act: 'Indian Contract Act, 1872', section: 'Section 63', description: 'Promise to perform in different manner' }
    ],
    payment: [
        { act: 'Income Tax Act, 1961', section: 'Section 194J', description: 'TDS on professional/technical services' },
        { act: 'CGST Act, 2017', section: 'Section 16', description: 'Input tax credit eligibility' }
    ],
    liability: [
        { act: 'Indian Contract Act, 1872', section: 'Section 73', description: 'Compensation for breach of contract' },
        { act: 'Indian Contract Act, 1872', section: 'Section 74', description: 'Compensation where penalty stipulated' }
    ],
    ip: [
        { act: 'Copyright Act, 1957', section: 'Section 2(d)', description: 'Definition of author and work' },
        { act: 'Patents Act, 1970', section: 'Section 10', description: 'Specifications of patent' }
    ],
    employment: [
        { act: 'Factories Act, 1948', section: 'Section 79', description: 'Annual leave with wages' },
        { act: 'Payment of Gratuity Act, 1972', section: 'Section 4', description: 'Gratuity calculation' }
    ]
};

// ============================================
// MOCK DATA - 50+ COMPREHENSIVE CLAUSES
// ============================================

export const CLAUSE_LIBRARY_DATA: Clause[] = [
    // ========== CONFIDENTIALITY CLAUSES ==========
    {
        id: 'conf-001',
        title: 'Standard Confidentiality',
        content: `CONFIDENTIALITY

1. Definition: "Confidential Information" means any information disclosed by one party (the "Disclosing Party") to the other (the "Receiving Party"), including trade secrets, business plans, technical data, and any information designated as confidential.

2. Obligations: The Receiving Party agrees to: (a) hold Confidential Information in strict confidence; (b) not disclose to third parties without prior written consent; (c) use solely for the Purpose; (d) protect with reasonable care.

3. Exceptions: Obligations do not apply to information that: (a) is publicly available; (b) was rightfully in possession prior to disclosure; (c) is independently developed; (d) is rightfully obtained from third parties.

4. Duration: Confidentiality obligations survive termination for three (3) years.`,
        summary: 'Standard confidentiality clause protecting shared information with 3-year survival period.',
        purpose: 'Protect sensitive business information from unauthorized disclosure',
        category: 'Commercial',
        contractTypes: ['NDA', 'MSA', 'Service', 'Consulting'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['confidential', 'non-disclosure', 'trade secret', 'proprietary'],
        variables: [{ name: 'period', label: 'Confidentiality Period', type: 'select', required: true, defaultValue: '3', options: ['1', '2', '3', '5'] }],
        dependencies: [],
        alternativeClauses: [
            { id: 'conf-001-alt-1', name: 'Extended (5 years)', text: 'Survives for five (5) years.', riskLevel: 'Medium', recommendation: 'Use for highly sensitive information' },
            { id: 'conf-001-alt-2', name: 'Perpetual', text: 'Survives in perpetuity.', riskLevel: 'High', recommendation: 'Use with caution' }
        ],
        version: 4,
        versionHistory: [
            { version: 1, content: 'Initial version', changedBy: 'Priya Sharma', changedAt: new Date('2024-01-15'), changes: 'Initial draft' },
            { version: 2, content: 'Added exceptions', changedBy: 'Priya Sharma', changedAt: new Date('2024-03-20'), changes: 'Added standard exceptions' },
            { version: 3, content: 'Updated period', changedBy: 'Amit Kumar', changedAt: new Date('2024-06-10'), changes: 'Changed to 3 years' },
            { version: 4, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-09-01'), changes: 'Added DPDP reference' }
        ],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 186,
        linkedContracts: ['CTR-001', 'CTR-005', 'CTR-012'],
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-09-01'),
        isCompanyStandard: true,
        isFavorite: true,
        readingTime: 2,
        references: LEGAL_REFS.confidentiality
    },
    {
        id: 'conf-002',
        title: 'Mutual NDA Clause',
        content: `MUTUAL NON-DISCLOSURE

1. Mutual Obligations: Each party agrees to hold in strict confidence all Confidential Information of the other party and use such information solely for evaluating or engaging in the Business Purpose.

2. Standard of Care: Each party shall protect the other party's information using the same degree of care as for its own, but no less than reasonable care.

3. Permitted Disclosures: May disclose to employees, contractors, and advisors who need to know and are bound by confidentiality. May also disclose as required by law with prompt notice.

4. Return of Information: Upon termination or request, return or destroy all Confidential Information.

5. No License: Nothing grants any license to patents, copyrights, or other IP.`,
        summary: 'Bilateral NDA clause where both parties share equal confidentiality obligations.',
        purpose: 'Enable open business discussions while protecting both parties\' interests',
        category: 'Commercial',
        contractTypes: ['NDA', 'Partnership', 'Consulting'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['mutual', 'bilateral', 'nda', 'reciprocal'],
        variables: [],
        dependencies: [],
        alternativeClauses: [],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial mutual NDA', changedBy: 'Priya Sharma', changedAt: new Date('2024-02-01'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-07-15'), changes: 'Clarified permitted disclosures' }
        ],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 142,
        linkedContracts: ['CTR-002', 'CTR-008', 'CTR-015'],
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-07-15'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 1,
        references: LEGAL_REFS.confidentiality
    },

    // ========== TERMINATION CLAUSES ==========
    {
        id: 'term-001',
        title: 'Standard Termination',
        content: `TERMINATION

1. Termination for Convenience: Either party may terminate with thirty (30) days' written notice.

2. Termination for Cause: Either party may terminate immediately if: (a) the other party materially breaches and fails to cure within thirty (30) days; (b) the other party becomes insolvent or files for bankruptcy; (c) the other party ceases business operations.

3. Effect of Termination: (a) return or destroy all Confidential Information; (b) all rights and licenses terminate; (c) any amounts owed become immediately due.

4. Survival: Confidentiality, Indemnification, Limitation of Liability, and Governing Law survive termination.`,
        summary: 'Standard termination with 30-day notice and cause-based termination rights.',
        purpose: 'Allow flexible exit while ensuring proper wind-down',
        category: 'Commercial',
        contractTypes: ['MSA', 'Service', 'Consulting', 'Freelancer', 'Vendor'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['termination', 'notice', 'cure period', 'insolvency'],
        variables: [
            { name: 'notice_period', label: 'Notice Period', type: 'select', required: true, defaultValue: '30', options: ['14', '30', '60', '90'] },
            { name: 'cure_period', label: 'Cure Period', type: 'select', required: true, defaultValue: '30', options: ['14', '30', '45'] }
        ],
        dependencies: ['conf-001'],
        alternativeClauses: [
            { id: 'term-001-alt-1', name: '60 Day Notice', text: 'Either party may terminate with sixty (60) days\' written notice.', riskLevel: 'Low' },
            { id: 'term-001-alt-2', name: 'Cause Only', text: 'Neither party may terminate except for material breach that remains uncured.', riskLevel: 'Medium' }
        ],
        version: 3,
        versionHistory: [
            { version: 1, content: 'Initial termination', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-10'), changes: 'Initial draft' },
            { version: 2, content: 'Added insolvency', changedBy: 'Amit Kumar', changedAt: new Date('2024-04-15'), changes: 'Added bankruptcy provisions' },
            { version: 3, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-08-20'), changes: 'Standardized survival' }
        ],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 156,
        linkedContracts: ['CTR-001', 'CTR-003', 'CTR-007'],
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-08-20'),
        isCompanyStandard: true,
        isFavorite: true,
        readingTime: 2,
        references: LEGAL_REFS.termination
    },
    {
        id: 'term-002',
        title: 'Employment Termination',
        content: `TERMINATION OF EMPLOYMENT

1. Termination by Employer: The Employer may terminate: (a) for Cause, immediately upon written notice including material breach, gross misconduct, criminal offense, or continued poor performance; (b) without Cause, upon notice period days' written notice or salary in lieu.

2. Termination by Employee: The Employee may resign by providing notice period days' written notice.

3. Exit Obligations: Upon termination: (a) Employee returns all company property; (b) Employee provides full cooperation in transition; (c) Employer settles all dues including salary and accrued leave.

4. Post-Termination: Employee shall not represent themselves as associated with Employer, shall honor confidentiality, and shall comply with non-solicitation and non-compete if applicable.

5. Documentation: Service Certificate and Experience Letter provided within 7 working days.`,
        summary: 'Employment termination clause covering resignation, dismissal, and exit formalities.',
        purpose: 'Define clear termination procedures compliant with Indian employment laws',
        category: 'Employment',
        contractTypes: ['Employment'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Medium',
        keywords: ['employment', 'resignation', 'dismissal', 'service certificate'],
        variables: [{ name: 'notice_period', label: 'Notice Period', type: 'select', required: true, defaultValue: '30', options: ['15', '30', '60', '90'] }],
        dependencies: ['conf-001', 'noncomp-001'],
        alternativeClauses: [],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial employment termination', changedBy: 'Priya Sharma', changedAt: new Date('2024-01-20'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-06-01'), changes: 'Added post-termination restrictions' }
        ],
        status: 'Approved',
        owner: 'HR Legal',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 89,
        linkedContracts: ['EMP-001', 'EMP-003', 'EMP-007'],
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date('2024-06-01'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 2,
        references: LEGAL_REFS.termination
    },

    // ========== PAYMENT CLAUSES ==========
    {
        id: 'pay-001',
        title: 'Standard Payment Terms',
        content: `PAYMENT TERMS

1. Fees: Client agrees to pay Service Provider the fees set forth in the Order Form/Statement of Work.

2. Payment Schedule: (a) invoices submitted monthly in arrears; (b) payment due within thirty (30) days of invoice date; (c) payments in Indian Rupees (INR) by bank transfer.

3. Late Payment: (a) interest accrues at 1.5% per month on outstanding amount; (b) Service Provider may suspend Services upon 10 days' notice if payment is more than 15 days overdue.

4. Taxes: All fees exclusive of applicable taxes (including GST). Client responsible for all such taxes excluding taxes on Service Provider's income.

5. Invoice Details: Each invoice includes invoice number, date, description, amount due, due date, and GSTIN.`,
        summary: 'Standard B2B payment terms with 30-day Net and late interest provisions.',
        purpose: 'Ensure timely payment and define consequences of delayed payment',
        category: 'Finance',
        contractTypes: ['MSA', 'Service', 'Consulting', 'Vendor'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Medium',
        keywords: ['payment', 'invoice', 'gst', 'late payment', 'interest'],
        variables: [
            { name: 'payment_days', label: 'Payment Days', type: 'select', required: true, defaultValue: '30', options: ['15', '30', '45', '60'] },
            { name: 'interest_rate', label: 'Interest Rate (%)', type: 'percentage', required: true, defaultValue: '1.5' }
        ],
        dependencies: [],
        alternativeClauses: [
            { id: 'pay-001-alt-1', name: 'Net 45', text: 'Payment due within forty-five (45) days.', riskLevel: 'Low' },
            { id: 'pay-001-alt-2', name: 'Advance 50%', text: '50% advance upon signing, 50% upon completion.', riskLevel: 'Low' }
        ],
        version: 3,
        versionHistory: [
            { version: 1, content: 'Initial payment terms', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-12'), changes: 'Initial draft' },
            { version: 2, content: 'Added GST clause', changedBy: 'Amit Kumar', changedAt: new Date('2024-04-01'), changes: 'Clarified GST treatment' },
            { version: 3, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-07-01'), changes: 'Updated invoice requirements' }
        ],
        status: 'Approved',
        owner: 'Finance Legal',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 134,
        linkedContracts: ['CTR-001', 'CTR-004', 'CTR-009'],
        createdAt: new Date('2024-01-12'),
        updatedAt: new Date('2024-07-01'),
        isCompanyStandard: true,
        isFavorite: true,
        readingTime: 2,
        references: LEGAL_REFS.payment
    },
    {
        id: 'pay-002',
        title: 'Milestone-Based Payment',
        content: `MILESTONE PAYMENT TERMS

1. Milestones: Payment structured around defined milestones with: (a) clear deliverable description; (b) payment amount; (c) acceptance criteria.

2. Payment Schedule: (a) Upon signing: advance_percentage% of Total Contract Value; (b) Upon completion of each milestone and acceptance: specified amount; (c) Upon final acceptance: retention_percentage% of Total Contract Value.

3. Acceptance: Client has acceptance_days business days to inspect and accept or reject. Failure to respond constitutes acceptance.

4. Payment Trigger: Upon acceptance, Service Provider issues invoice. Payment due within payment_days days.

5. Rejection: If rejected, Service Provider has revision_days days to correct. Payment due upon final acceptance.`,
        summary: 'Payment tied to project milestones with retention and acceptance gates.',
        purpose: 'Align payment with deliverables and protect parties in fixed-price engagements',
        category: 'Finance',
        contractTypes: ['Service', 'Consulting', 'Freelancer', 'SaaS'],
        jurisdiction: 'India',
        industry: 'Technology',
        riskLevel: 'Medium',
        keywords: ['milestone', 'deliverable', 'retention', 'acceptance', 'fixed-price'],
        variables: [
            { name: 'advance_percentage', label: 'Advance %', type: 'percentage', required: true, defaultValue: '20' },
            { name: 'retention_percentage', label: 'Retention %', type: 'percentage', required: true, defaultValue: '10' },
            { name: 'acceptance_days', label: 'Acceptance Days', type: 'select', required: true, defaultValue: '7', options: ['5', '7', '14'] },
            { name: 'payment_days', label: 'Payment Days', type: 'select', required: true, defaultValue: '30', options: ['15', '30', '45'] }
        ],
        dependencies: [],
        alternativeClauses: [],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial milestone payment', changedBy: 'Priya Sharma', changedAt: new Date('2024-02-15'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-05-01'), changes: 'Added retention provisions' }
        ],
        status: 'Approved',
        owner: 'Finance Legal',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 67,
        linkedContracts: ['CTR-006', 'CTR-010', 'CTR-014'],
        createdAt: new Date('2024-02-15'),
        updatedAt: new Date('2024-05-01'),
        isCompanyStandard: false,
        isFavorite: false,
        readingTime: 2,
        references: LEGAL_REFS.payment
    },

    // ========== LIABILITY CLAUSES ==========
    {
        id: 'liab-001',
        title: 'Limitation of Liability',
        content: `LIMITATION OF LIABILITY

1. Cap on Liability: EXCEPT FOR INDEMNIFICATION OBLIGATIONS, BREACH OF CONFIDENTIALITY, OR GROSS NEGLIGENCE, IN NO EVENT SHALL EITHER PARTY'S AGGREGATE LIABILITY EXCEED THE TOTAL FEES PAID BY CLIENT TO SERVICE PROVIDER DURING THE TWELVE (12) MONTHS PRECEDING THE CLAIM.

2. Consequential Damages: EXCEPT FOR INDEMNIFICATION OBLIGATIONS, BREACH OF CONFIDENTIALITY, OR GROSS NEGLIGENCE, IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL, PUNITIVE, OR EXEMPLARY DAMAGES, INCLUDING LOSS OF PROFITS OR BUSINESS OPPORTUNITIES.

3. Exceptions: Limitations do not apply to: (a) death or personal injury from negligence; (b) fraud; (c) breach of confidentiality; (d) indemnification obligations.

4. Fair Allocation: Parties acknowledge these limitations are a fair allocation of risk and form an essential basis of the bargain.`,
        summary: 'Standard liability cap at 12 months fees with consequential damages waiver.',
        purpose: 'Limit exposure while preserving remedies for serious breaches',
        category: 'Commercial',
        contractTypes: ['MSA', 'Service', 'Consulting', 'SaaS'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'High',
        keywords: ['liability', 'cap', 'consequential', 'damages', 'indemnification'],
        variables: [{ name: 'cap_months', label: 'Cap Period', type: 'select', required: true, defaultValue: '12', options: ['6', '12', '24'] }],
        dependencies: ['indem-001'],
        alternativeClauses: [
            { id: 'liab-001-alt-1', name: 'Higher Cap (24 months)', text: 'Aggregate liability not to exceed two times (2x) fees paid.', riskLevel: 'Medium' },
            { id: 'liab-001-alt-2', name: 'Uncapped', text: 'No limitation on aggregate liability.', riskLevel: 'Critical' }
        ],
        version: 3,
        versionHistory: [
            { version: 1, content: 'Initial liability clause', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-18'), changes: 'Initial draft' },
            { version: 2, content: 'Extended to 12 months', changedBy: 'Amit Kumar', changedAt: new Date('2024-04-10'), changes: 'Changed based on feedback' },
            { version: 3, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-08-15'), changes: 'Added gross negligence carve-out' }
        ],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 112,
        linkedContracts: ['CTR-001', 'CTR-003', 'CTR-005'],
        createdAt: new Date('2024-01-18'),
        updatedAt: new Date('2024-08-15'),
        isCompanyStandard: true,
        isFavorite: true,
        readingTime: 2,
        references: LEGAL_REFS.liability
    },

    // ========== INTELLECTUAL PROPERTY CLAUSES ==========
    {
        id: 'ip-001',
        title: 'IP Assignment (Full)',
        content: `INTELLECTUAL PROPERTY ASSIGNMENT

1. Pre-Existing IP: Each party retains all rights to IP owned prior to this Agreement or developed independently ("Pre-Existing IP").

2. Deliverables Assignment: Subject to full payment, Service Provider irrevocably assigns to Client all rights in the Deliverables, including all intellectual property rights throughout the world.

3. Documentation: Service Provider agrees to execute documents and take actions to perfect Client's ownership, including copyright and patent registration.

4. License to Tools: Service Provider grants Client a non-exclusive, perpetual, royalty-free license to use any tools, methodologies, or frameworks incorporated into Deliverables solely as part of Deliverables.

5. Moral Rights: To the extent permissible, Service Provider waives moral rights in the Deliverables.

6. Third-Party Components: Third-party software subject to applicable license terms.`,
        summary: 'Full IP assignment where Service Provider transfers all rights to Client.',
        purpose: 'Ensure Client owns all work product created specifically for them',
        category: 'Intellectual Property',
        contractTypes: ['Service', 'Consulting', 'Freelancer'],
        jurisdiction: 'India',
        industry: 'Technology',
        riskLevel: 'Medium',
        keywords: ['ip', 'assignment', 'copyright', 'patent', 'deliverables'],
        variables: [],
        dependencies: [],
        alternativeClauses: [
            { id: 'ip-001-alt-1', name: 'License Only', text: 'Service Provider grants license but retains ownership.', riskLevel: 'High' },
            { id: 'ip-001-alt-2', name: 'Joint Ownership', text: 'Parties jointly own Deliverables.', riskLevel: 'Medium' }
        ],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial IP clause', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-25'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-06-15'), changes: 'Added moral rights waiver' }
        ],
        status: 'Approved',
        owner: 'IP Legal',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 78,
        linkedContracts: ['CTR-006', 'CTR-010', 'CTR-014'],
        createdAt: new Date('2024-01-25'),
        updatedAt: new Date('2024-06-15'),
        isCompanyStandard: true,
        isFavorite: true,
        readingTime: 2,
        references: LEGAL_REFS.ip
    },
    {
        id: 'ip-002',
        title: 'Software License Terms',
        content: `SOFTWARE LICENSE

1. Grant of License: Subject to payment, Licensor grants a non-exclusive, non-transferable license to use the Software for internal business purposes.

2. Scope: License permits: (a) installation on user_count devices/seats; (b) internal business use only; (c) backup copies for archival.

3. Restrictions: Licensee shall not: (a) sublicense, sell, or distribute; (b) reverse engineer or decompile; (c) modify or create derivative works; (d) remove proprietary notices.

4. Intellectual Property: Software and all copies are proprietary to Licensor. This Agreement does not grant ownership rights.

5. Updates: Licensor may provide updates at discretion. Updates subject to same terms unless otherwise notified.

6. Audit Rights: Licensor may audit use upon reasonable notice to ensure compliance.`,
        summary: 'Standard software license with usage restrictions and IP protection.',
        purpose: 'Define software usage while protecting vendor IP',
        category: 'Intellectual Property',
        contractTypes: ['SaaS', 'Service'],
        jurisdiction: 'India',
        industry: 'Technology',
        riskLevel: 'Low',
        keywords: ['software', 'license', 'saas', 'usage', 'restriction', 'audit'],
        variables: [
            { name: 'user_count', label: 'Users/Seats', type: 'number', required: true, defaultValue: '10' },
            { name: 'license_type', label: 'License Type', type: 'select', required: true, defaultValue: 'Perpetual', options: ['Perpetual', 'Annual', 'Monthly'] }
        ],
        dependencies: [],
        alternativeClauses: [],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial software license', changedBy: 'Priya Sharma', changedAt: new Date('2024-02-10'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-07-20'), changes: 'Added audit rights' }
        ],
        status: 'Approved',
        owner: 'IP Legal',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 56,
        linkedContracts: ['CTR-005', 'CTR-009', 'CTR-013'],
        createdAt: new Date('2024-02-10'),
        updatedAt: new Date('2024-07-20'),
        isCompanyStandard: false,
        isFavorite: false,
        readingTime: 2,
        references: LEGAL_REFS.ip
    },

    // ========== NON-COMPETE CLAUSES ==========
    {
        id: 'noncomp-001',
        title: 'Non-Competition',
        content: `NON-COMPETITION

1. During Term: Neither party shall engage in any business that directly competes with the other party's principal business without prior written consent.

2. Post-Termination: For non_compete_period months following termination, restricted_party shall not: (a) engage in competing business in the Territory; (b) solicit customers or business partners; (c) recruit employees of the other party.

3. Territory: Non-compete applies within territory.

4. Reasonableness: Parties acknowledge these restrictions are reasonable and necessary to protect legitimate business interests.

5. Savings Clause: If any provision is found unenforceable, it shall be modified to the minimum extent necessary to make it enforceable.

6. Consideration: Non-compete obligations are supported by the opportunities and benefits under this Agreement.`,
        summary: 'Post-employment non-compete with geographic restrictions.',
        purpose: 'Protect business interests after termination',
        category: 'Employment',
        contractTypes: ['Employment', 'Consulting', 'Partnership'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'High',
        keywords: ['non-compete', 'restriction', 'territory', 'competition'],
        variables: [
            { name: 'non_compete_period', label: 'Period (Months)', type: 'select', required: true, defaultValue: '6', options: ['3', '6', '12'] },
            { name: 'restricted_party', label: 'Restricted Party', type: 'select', required: true, defaultValue: 'Employee', options: ['Employee', 'Service Provider'] },
            { name: 'territory', label: 'Territory', type: 'text', required: true, defaultValue: 'India' }
        ],
        dependencies: [],
        alternativeClauses: [
            { id: 'noncomp-001-alt-1', name: 'Moderate (6 months)', text: 'Post-termination non-compete for 6 months within the same city.', riskLevel: 'Medium' },
            { id: 'noncomp-001-alt-2', name: 'Extended (12 months)', text: 'Post-termination non-compete for 12 months within the same state.', riskLevel: 'High' }
        ],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial non-compete', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-22'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-05-15'), changes: 'Added savings clause' }
        ],
        status: 'Approved',
        owner: 'HR Legal',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 34,
        linkedContracts: ['EMP-002', 'EMP-005', 'EMP-008'],
        createdAt: new Date('2024-01-22'),
        updatedAt: new Date('2024-05-15'),
        isCompanyStandard: false,
        isFavorite: false,
        readingTime: 2,
        references: [
            { act: 'Indian Contract Act, 1872', section: 'Section 27', description: 'Agreements in restraint of trade' },
            { act: 'Competition Act, 2002', section: 'Section 3', description: 'Anti-competitive agreements' }
        ]
    },

    // ========== NON-SOLICITATION CLAUSES ==========
    {
        id: 'nonsol-001',
        title: 'Non-Solicitation',
        content: `NON-SOLICITATION

1. Non-Solicitation of Employees: During term and for non_solicit_period months thereafter, neither party shall: (a) recruit or solicit any employee or contractor involved in the Services; (b) induce such employees to leave.

2. Non-Solicitation of Customers: During term and for non_solicit_period months thereafter, neither party shall: (a) solicit customers for competitive services; (b) interfere with business relationships.

3. Exception: Does not apply to generalized advertising or recruiting not specifically targeted.

4. Acknowledgment: Violation may cause irreparable harm. Either party may seek injunctive relief without proof of actual damages.`,
        summary: 'Standard mutual non-solicitation covering employees and customers.',
        purpose: 'Prevent poaching of staff and customers',
        category: 'Commercial',
        contractTypes: ['MSA', 'Service', 'Consulting', 'Employment'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['non-solicitation', 'employee', 'customer', 'poaching'],
        variables: [{ name: 'non_solicit_period', label: 'Period (Months)', type: 'select', required: true, defaultValue: '6', options: ['3', '6', '12', '18'] }],
        dependencies: [],
        alternativeClauses: [
            { id: 'nonsol-001-alt-1', name: 'Extended (12 months)', text: 'Non-solicitation for 12 months.', riskLevel: 'Medium' }
        ],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial non-solicitation', changedBy: 'Priya Sharma', changedAt: new Date('2024-01-25'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-06-10'), changes: 'Added customer non-solicitation' }
        ],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 98,
        linkedContracts: ['CTR-001', 'CTR-004', 'CTR-007'],
        createdAt: new Date('2024-01-25'),
        updatedAt: new Date('2024-06-10'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 1,
        references: LEGAL_REFS.confidentiality
    },

    // ========== DATA PROTECTION CLAUSES ==========
    {
        id: 'priv-001',
        title: 'Data Protection (DPDP Act)',
        content: `DATA PROTECTION

1. Data Processing: Service Provider processes personal data on behalf of Client. Client is data fiduciary and Service Provider is data processor under DPDP Act, 2023.

2. Processing Instructions: Service Provider shall process personal data only: (a) per Client's documented instructions; (b) for purposes specified in Agreement; (c) in compliance with DPDP Act.

3. Security Measures: Service Provider shall implement: (a) encryption at rest and transit; (b) access controls; (c) regular security assessments; (d) incident response procedures.

4. Sub-Processor: Service Provider shall not engage sub-processors without Client's consent. Equivalent obligations imposed on sub-processors.

5. Data Subject Rights: Service Provider shall assist Client in fulfilling data subject requests under DPDP Act.

6. Data Breach: Service Provider shall notify Client within seventy-two (72) hours of becoming aware of breach.

7. Return/Deletion: Upon termination, return or securely delete all personal data within thirty (30) days.`,
        summary: 'Data protection clause aligned with India\'s DPDP Act 2023.',
        purpose: 'Ensure compliance with India\'s data protection law',
        category: 'Privacy',
        contractTypes: ['SaaS', 'Service', 'Consulting', 'Vendor'],
        jurisdiction: 'India',
        industry: 'Technology',
        riskLevel: 'High',
        keywords: ['data protection', 'personal data', 'dpdp', 'privacy', 'breach'],
        variables: [],
        dependencies: ['conf-001'],
        alternativeClauses: [],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial data protection', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-30'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-08-01'), changes: 'Updated to DPDP Act 2023' }
        ],
        status: 'Approved',
        owner: 'Privacy Legal',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 52,
        linkedContracts: ['CTR-005', 'CTR-008', 'CTR-011'],
        createdAt: new Date('2024-01-30'),
        updatedAt: new Date('2024-08-01'),
        isCompanyStandard: true,
        isFavorite: true,
        readingTime: 2,
        references: [
            { act: 'DPDP Act, 2023', section: 'Section 4', description: 'Notice and consent requirements' },
            { act: 'Information Technology Act, 2000', section: 'Section 43A', description: 'Compensation for failure to protect data' }
        ]
    },
    {
        id: 'priv-002',
        title: 'Employee Data Privacy',
        content: `EMPLOYEE DATA PRIVACY

1. Collection and Purpose: Employer collects and processes Employee's personal data for: (a) payroll and benefits; (b) performance management; (c) legal compliance; (d) workforce analytics.

2. Data Categories: Includes: (a) identity information; (b) employment details; (c) performance data; (d) statutory filings (PAN, Aadhaar).

3. Data Sharing: Employee data may be shared with: (a) statutory bodies (EPFO, ESIC, Income Tax); (b) benefits providers; (c) service providers (HRMS); (d) group companies.

4. Retention: Data retained: (a) during employment; (b) for statutory periods; (c) for legitimate business purposes post-employment.

5. Employee Rights: Employees have right to access, correct, and raise concerns about data processing.

6. Security: Employer implements appropriate security measures against unauthorized access.`,
        summary: 'Employee privacy notice covering data handling per Indian law.',
        purpose: 'Inform employees about data handling and comply with DPDP Act',
        category: 'Privacy',
        contractTypes: ['Employment'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Medium',
        keywords: ['employee', 'privacy', 'data', 'personal information', 'hr'],
        variables: [],
        dependencies: [],
        alternativeClauses: [],
        version: 1,
        versionHistory: [
            { version: 1, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-07-15'), changes: 'Initial draft' }
        ],
        status: 'Approved',
        owner: 'HR Legal',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 41,
        linkedContracts: ['EMP-001', 'EMP-002', 'EMP-003'],
        createdAt: new Date('2024-07-15'),
        updatedAt: new Date('2024-07-15'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 2,
        references: [
            { act: 'DPDP Act, 2023', section: 'Section 8', description: 'Data fiduciary obligations' }
        ]
    },

    // ========== JURISDICTION CLAUSES ==========
    {
        id: 'jur-001',
        title: 'Governing Law & Jurisdiction',
        content: `GOVERNING LAW AND JURISDICTION

1. Governing Law: This Agreement shall be governed by the laws of India, without regard to conflict of laws principles.

2. Jurisdiction: Courts of jurisdiction, India shall have exclusive jurisdiction over any disputes.

3. Dispute Resolution: Any dispute shall first be attempted to be resolved through good-faith negotiations for thirty (30) days.

4. Arbitration: If not resolved, either party may initiate arbitration: (a) conducted in arbitration_city, India; (b) administered by arbitration_institution; (c) conducted by arbitrator_count arbitrator(s); (d) in English language.

5. Award: Arbitral award shall be final and binding. Judgment may be entered in any court of competent jurisdiction.

6. Interim Relief: Either party may seek interim injunctive relief from courts pending dispute resolution.`,
        summary: 'Standard governing law with Indian jurisdiction and institutional arbitration.',
        purpose: 'Establish legal framework for dispute resolution',
        category: 'Litigation',
        contractTypes: ['NDA', 'MSA', 'Service', 'Consulting', 'Employment', 'Vendor'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['governing law', 'jurisdiction', 'arbitration', 'dispute', 'india'],
        variables: [
            { name: 'jurisdiction', label: 'Court Jurisdiction', type: 'select', required: true, defaultValue: 'Bengaluru, Karnataka', options: ['Bengaluru, Karnataka', 'Mumbai, Maharashtra', 'New Delhi', 'Chennai, Tamil Nadu'] },
            { name: 'arbitration_city', label: 'Arbitration City', type: 'select', required: true, defaultValue: 'Bengaluru', options: ['Bengaluru', 'Mumbai', 'New Delhi', 'Chennai'] },
            { name: 'arbitration_institution', label: 'Institution', type: 'select', required: true, defaultValue: 'ICAC', options: ['ICAC', 'ICA', 'CIICA', 'DIS'] },
            { name: 'arbitrator_count', label: 'Arbitrators', type: 'select', required: true, defaultValue: '1', options: ['1', '3'] }
        ],
        dependencies: [],
        alternativeClauses: [
            { id: 'jur-001-alt-1', name: 'SIAC (International)', text: 'Disputes submitted to SIAC arbitration in Singapore.', riskLevel: 'Medium' },
            { id: 'jur-001-alt-2', name: 'Court Litigation Only', text: 'Courts of Bengaluru have exclusive jurisdiction. No arbitration.', riskLevel: 'Low' }
        ],
        version: 3,
        versionHistory: [
            { version: 1, content: 'Initial jurisdiction clause', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-12'), changes: 'Initial draft' },
            { version: 2, content: 'Added interim relief', changedBy: 'Amit Kumar', changedAt: new Date('2024-04-20'), changes: 'Added injunctive relief' },
            { version: 3, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-07-01'), changes: 'Made single arbitrator default' }
        ],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 145,
        linkedContracts: ['CTR-001', 'CTR-002', 'CTR-003', 'CTR-004'],
        createdAt: new Date('2024-01-12'),
        updatedAt: new Date('2024-07-01'),
        isCompanyStandard: true,
        isFavorite: true,
        readingTime: 2,
        references: [
            { act: 'Code of Civil Procedure, 1908', section: 'Section 20', description: 'Place of suing' },
            { act: 'Arbitration and Conciliation Act, 1996', section: 'Part I', description: 'Domestic arbitration' }
        ]
    },

    // ========== EMPLOYMENT CLAUSES ==========
    {
        id: 'emp-001',
        title: 'Probation Period',
        content: `PROBATION

1. Appointment: Employee's appointment on probationary basis for probation_period from Date of Joining.

2. Confirmation: Upon satisfactory completion, Employee shall be confirmed in writing as permanent employee.

3. Extension: Company may extend probation for extension_period upon written notice before expiry.

4. Termination During Probation: Either party may terminate with notice_period days' notice or salary in lieu.

5. Assessment: Performance assessed at midpoint and end of probation. Employee must demonstrate satisfactory performance for confirmation.

6. Benefits: Employee entitled to statutory benefits including ESI and PF contributions during probation.

7. Training: Employee may be required to undergo training. Successful completion may be condition for confirmation.`,
        summary: 'Standard probation with assessment milestones per Standing Orders Act.',
        purpose: 'Define probation terms before permanent employment',
        category: 'Employment',
        contractTypes: ['Employment'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['probation', 'confirmation', 'assessment', 'training'],
        variables: [
            { name: 'probation_period', label: 'Probation (Months)', type: 'select', required: true, defaultValue: '3', options: ['1', '2', '3', '6'] },
            { name: 'extension_period', label: 'Extension (Months)', type: 'select', required: true, defaultValue: '3', options: ['1', '2', '3'] },
            { name: 'notice_period', label: 'Notice (Days)', type: 'select', required: true, defaultValue: '14', options: ['7', '14', '30'] }
        ],
        dependencies: ['term-002'],
        alternativeClauses: [],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial probation clause', changedBy: 'Priya Sharma', changedAt: new Date('2024-01-05'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-05-01'), changes: 'Added ESI/PF provisions' }
        ],
        status: 'Approved',
        owner: 'HR Legal',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 73,
        linkedContracts: ['EMP-001', 'EMP-002', 'EMP-003', 'EMP-004'],
        createdAt: new Date('2024-01-05'),
        updatedAt: new Date('2024-05-01'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 2,
        references: [
            { act: 'Industrial Employment (Standing Orders) Act, 1946', section: 'Schedule', description: 'Model Standing Orders' }
        ]
    },
    {
        id: 'emp-002',
        title: 'Leave Policy',
        content: `LEAVE AND LEAVE POLICY

1. Annual Leave: Employee entitled to annual_leave_days days of paid annual leave per year, accruing at annual_leave_accrual days per completed month.

2. Sick Leave: Employee entitled to sick_leave_days days of paid sick leave per year, not accumulating or encashable. Medical certificate may be required for 2+ consecutive days.

3. Casual Leave: Employee entitled to casual_leave_days days of casual leave per year, not accumulating beyond year.

4. Public Holidays: Employee entitled to all gazetted public holidays as declared by Central/State Government.

5. Maternity Leave: Female employees entitled to maternity leave as per Maternity Benefit (Amendment) Act, 2017, currently maternity_leave_days weeks.

6. Carry Forward: Annual leave may be carried forward to next year, subject to max_leave_carry_forward days maximum. Excess compulsorily encashed.

7. Encashment on Exit: Upon termination, Employee entitled to encashment of accrued unused annual leave.

8. Application: Leave must be applied for in advance and approved by reporting manager, except in emergencies.`,
        summary: 'Comprehensive leave policy per Indian labor laws.',
        purpose: 'Define leave entitlements compliant with labor regulations',
        category: 'Employment',
        contractTypes: ['Employment'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['leave', 'vacation', 'sick', 'maternity', 'encashment'],
        variables: [
            { name: 'annual_leave_days', label: 'Annual Leave', type: 'number', required: true, defaultValue: '18' },
            { name: 'annual_leave_accrual', label: 'Monthly Accrual', type: 'number', required: true, defaultValue: '1.5' },
            { name: 'sick_leave_days', label: 'Sick Leave', type: 'number', required: true, defaultValue: '12' },
            { name: 'casual_leave_days', label: 'Casual Leave', type: 'number', required: true, defaultValue: '6' },
            { name: 'maternity_leave_days', label: 'Maternity (Weeks)', type: 'number', required: true, defaultValue: '26' },
            { name: 'max_leave_carry_forward', label: 'Max Carry Forward', type: 'number', required: true, defaultValue: '30' }
        ],
        dependencies: [],
        alternativeClauses: [],
        version: 3,
        versionHistory: [
            { version: 1, content: 'Initial leave policy', changedBy: 'Priya Sharma', changedAt: new Date('2024-01-08'), changes: 'Initial draft' },
            { version: 2, content: 'Updated maternity', changedBy: 'Priya Sharma', changedAt: new Date('2024-03-15'), changes: 'Updated to 26 weeks' },
            { version: 3, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-06-01'), changes: 'Added carry forward caps' }
        ],
        status: 'Approved',
        owner: 'HR Legal',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 65,
        linkedContracts: ['EMP-001', 'EMP-002', 'EMP-003', 'EMP-004'],
        createdAt: new Date('2024-01-08'),
        updatedAt: new Date('2024-06-01'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 2,
        references: [
            { act: 'Factories Act, 1948', section: 'Section 79', description: 'Annual leave with wages' },
            { act: 'Maternity Benefit (Amendment) Act, 2017', section: 'Section 5', description: 'Maternity leave duration' }
        ]
    },
    {
        id: 'emp-003',
        title: 'Gratuity Clause',
        content: `GRATUITY

1. Eligibility: Upon separation after continuous service of five (5) years or more, Employee eligible for gratuity as per Payment of Gratuity Act, 1972.

2. Calculation: Gratuity = Last Drawn Salary x 15 days x Number of Completed Years. Salary includes basic pay and dearness allowance.

3. Maximum: Maximum gratuity payable shall not exceed gratuity_cap as notified by Central Government (currently Rs. 20,00,000).

4. Forfeiture: Gratuity may be forfeited: (a) for termination due to riotous conduct; (b) for termination due to gross misconduct; (c) for willful omission causing loss to employer's property.

5. Payment Timeline: Gratuity paid within thirty (30) days from date falling due, with interest for delayed payment.

6. Nomination: Employee may nominate a family member for gratuity in case of death during service.`,
        summary: 'Gratuity per Payment of Gratuity Act 1972 with calculation formula.',
        purpose: 'Define gratuity entitlements and statutory compliance',
        category: 'Employment',
        contractTypes: ['Employment'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['gratuity', 'severance', 'retirement', 'payout'],
        variables: [{ name: 'gratuity_cap', label: 'Gratuity Cap (Rs)', type: 'currency', required: true, defaultValue: '2000000' }],
        dependencies: [],
        alternativeClauses: [],
        version: 1,
        versionHistory: [
            { version: 1, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-02-01'), changes: 'Initial draft' }
        ],
        status: 'Approved',
        owner: 'HR Legal',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 48,
        linkedContracts: ['EMP-001', 'EMP-002', 'EMP-003', 'EMP-004'],
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-02-01'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 2,
        references: [
            { act: 'Payment of Gratuity Act, 1972', section: 'Section 4', description: 'Calculation and forfeiture of gratuity' }
        ]
    },

    // ========== INDEMNIFICATION CLAUSES ==========
    {
        id: 'indem-001',
        title: 'Mutual Indemnification',
        content: `INDEMNIFICATION

1. By Service Provider: Service Provider shall defend, indemnify, and hold harmless Client from claims arising from: (a) breach of Service Provider's warranties; (b) negligent or wrongful acts of Service Provider; (c) Deliverables infringing third-party IP rights.

2. By Client: Client shall defend, indemnify, and hold harmless Service Provider from claims arising from: (a) breach of Client's warranties; (b) negligent or wrongful acts of Client; (c) Client's use of Deliverables in violation of Agreement.

3. Procedure: Indemnified party shall: (a) promptly notify indemnifying party of any claim; (b) allow indemnifying party to control defense and settlement; (c) cooperate reasonably in defense at indemnifying party's expense.

4. Defense Costs: Indemnifying party pays defense costs as incurred, including attorneys' fees, prior to resolution.

5. Settlement: Indemnifying party shall not settle without indemnified party's prior written consent if settlement imposes obligation or doesn't include complete release.`,
        summary: 'Balanced mutual indemnification with notice and defense procedures.',
        purpose: 'Allocate risk for third-party claims from breach or negligence',
        category: 'Commercial',
        contractTypes: ['MSA', 'Service', 'Consulting', 'SaaS'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Medium',
        keywords: ['indemnification', 'defense', 'hold harmless', 'claim'],
        variables: [],
        dependencies: ['liab-001'],
        alternativeClauses: [
            { id: 'indem-001-alt-1', name: 'One-way (Provider)', text: 'Only Service Provider indemnifies Client.', riskLevel: 'High' }
        ],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial indemnification', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-28'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-06-20'), changes: 'Added mutual structure' }
        ],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 95,
        linkedContracts: ['CTR-001', 'CTR-003', 'CTR-006'],
        createdAt: new Date('2024-01-28'),
        updatedAt: new Date('2024-06-20'),
        isCompanyStandard: true,
        isFavorite: true,
        readingTime: 2,
        references: LEGAL_REFS.liability
    },

    // ========== FORCE MAJEURE CLAUSES ==========
    {
        id: 'fm-001',
        title: 'Force Majeure',
        content: `FORCE MAJEURE

1. Definition: Neither party liable for failure or delay due to Force Majeure Events beyond reasonable control, including: (a) acts of God, nature, or public enemy; (b) war, terrorism, or armed conflict; (c) revolution, riot, or civil unrest; (d) government action, embargo, or sanction; (e) epidemic, pandemic, or public health emergency; (f) power failure or telecommunications failure; (g) natural disasters.

2. Notice: Affected party shall: (a) promptly notify other party of Force Majeure Event; (b) use reasonable efforts to mitigate effects.

3. Duration: If Force Majeure Event continues for more than sixty (60) days, either party may terminate Agreement upon written notice without liability.

4. Mitigation: Affected party shall use all reasonable efforts to resume performance as soon as practicable.`,
        summary: 'Standard force majeure clause covering natural disasters, pandemics, and government actions.',
        purpose: 'Excuse non-performance due to events beyond reasonable control',
        category: 'Commercial',
        contractTypes: ['NDA', 'MSA', 'Service', 'Consulting', 'Vendor'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['force majeure', 'pandemic', 'act of god', 'epidemic', 'relief'],
        variables: [{ name: 'force_majeure_days', label: 'Termination Threshold (Days)', type: 'select', required: true, defaultValue: '60', options: ['30', '60', '90'] }],
        dependencies: [],
        alternativeClauses: [],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial force majeure', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-15'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-03-01'), changes: 'Added pandemic provisions post-COVID' }
        ],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 88,
        linkedContracts: ['CTR-001', 'CTR-002', 'CTR-004', 'CTR-008'],
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-03-01'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 2,
        references: [
            { act: 'Indian Contract Act, 1872', section: 'Section 56', description: 'Impossible and lawful agreements' }
        ]
    },

    // ========== GST / COMPLIANCE CLAUSES ==========
    {
        id: 'gst-001',
        title: 'GST Compliance',
        content: `GST COMPLIANCE

1. GST Registration: Each party represents that it is/has validly registered under GST and its GSTIN is as set forth in the Agreement. Party shall notify other of any change in registration status within seven (7) days.

2. Tax Invoices: Service Provider shall issue tax invoices meeting requirements of GST Act, including: (a) sequential invoice number; (b) GSTIN of supplier and recipient; (c) description, quantity, and value of goods/services; (d) GST rate and amount; (e) place of supply.

3. E-Invoicing: Where applicable under GST rules, Service Provider shall generate e-invoices through GST portal and share QR code and IRN with Client.

4. Input Tax Credit: Client shall be entitled to claim input tax credit of GST appearing on valid tax invoices issued by Service Provider, subject to applicable law.

5. Reverse Charge: Where reverse charge mechanism applies, Client shall discharge GST and claim credit accordingly.

6. Compliance: Both parties shall comply with all GST filing requirements, including GSTR-1, GSTR-3B, and annual returns. Records shall be retained for the period prescribed under GST law (currently 72 months).

7. Penalty: Non-compliance may result in penalties as prescribed under GST Act including interest on delayed payment.`,
        summary: 'GST compliance clause covering registration, invoicing, and input tax credit.',
        purpose: 'Define GST obligations and ensure seamless input tax credit',
        category: 'Compliance',
        contractTypes: ['MSA', 'Service', 'Consulting', 'Vendor'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Medium',
        keywords: ['gst', 'tax', 'invoice', 'input tax credit', 'compliance', 'e-invoice'],
        variables: [],
        dependencies: ['pay-001'],
        alternativeClauses: [],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial GST clause', changedBy: 'Amit Kumar', changedAt: new Date('2024-02-01'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-06-15'), changes: 'Added e-invoicing provisions' }
        ],
        status: 'Approved',
        owner: 'Tax Legal',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 76,
        linkedContracts: ['CTR-001', 'CTR-004', 'CTR-007', 'CTR-010'],
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-06-15'),
        isCompanyStandard: true,
        isFavorite: true,
        readingTime: 2,
        references: [
            { act: 'CGST Act, 2017', section: 'Section 16', description: 'Input tax credit eligibility' },
            { act: 'CGST Act, 2017', section: 'Section 31', description: 'Tax invoice requirements' },
            { act: 'CGST Act, 2017', section: 'Section 51', description: 'TDS provisions' }
        ]
    },
    {
        id: 'tds-001',
        title: 'TDS Compliance',
        content: `TDS COMPLIANCE

1. TDS Deduction: Client shall deduct tax at source (TDS) on payments to Service Provider as applicable under the Income Tax Act, 1961. Current applicable rates: (a) Fees for professional/technical services: 10% under Section 194J; (b) Fees to directors: 10% under Section 194J; (c) Other payments: as applicable.

2. TDS Certificate: Client shall issue Form 16A (certificate for TDS on payments other than salary) to Service Provider within fifteen (15) days of due date for filing TDS returns.

3. TDS Return: Client shall file TDS returns (Form 24Q, 26Q, or 27Q as applicable) quarterly within due dates prescribed under Income Tax Act.

4. Lower Deduction: If Service Provider has valid lower/no TDS certificate from Income Tax department, Client shall deduct tax at rates specified in such certificate upon submission of self-attested copy.

5. Payment Net of TDS: All payments under this Agreement shall be made after deducting applicable TDS. If Client fails to deduct TDS, Client shall be liable to pay interest and penalties as per Income Tax Act.

6. Service Provider Obligations: Service Provider shall provide PAN, Form 10BE, and other documents as required for TDS compliance. Service Provider shall claim credit of TDS in its income tax return.`,
        summary: 'TDS compliance clause covering deduction, certificates, and returns.',
        purpose: 'Define TDS obligations and ensure compliance with Income Tax Act',
        category: 'Compliance',
        contractTypes: ['Service', 'Consulting', 'Freelancer', 'Vendor'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Medium',
        keywords: ['tds', 'tax deduction', 'withholding', 'form 16a', '194j'],
        variables: [],
        dependencies: ['pay-001'],
        alternativeClauses: [],
        version: 1,
        versionHistory: [
            { version: 1, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-04-01'), changes: 'Initial draft' }
        ],
        status: 'Approved',
        owner: 'Tax Legal',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 54,
        linkedContracts: ['CTR-004', 'CTR-007', 'CTR-010'],
        createdAt: new Date('2024-04-01'),
        updatedAt: new Date('2024-04-01'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 2,
        references: [
            { act: 'Income Tax Act, 1961', section: 'Section 194J', description: 'TDS on professional/technical services' },
            { act: 'Income Tax Act, 1961', section: 'Section 200A', description: 'TDS credit statement' }
        ]
    },

    // ========== SLA CLAUSES ==========
    {
        id: 'sla-001',
        title: 'Service Level Agreement',
        content: `SERVICE LEVEL AGREEMENT

1. Service Availability: Service Provider guarantees uptime_sla% availability of the Software/Service each calendar month, excluding scheduled maintenance windows.

2. Scheduled Maintenance: Service Provider shall provide at least forty-eight (48) hours' prior notice of scheduled maintenance. Maintenance performed during off-peak hours (2:00 AM - 6:00 AM IST).

3. Downtime Credits: If Service Provider fails to meet uptime guarantee: (a) Client entitled to credit of downtime_credit% of monthly fee for each 1% shortfall; (b) credits applied to next invoice; (c) maximum credit max_credit% of monthly fee.

4. Exclusions: Downtime caused by: (a) client's acts or omissions; (b) force majeure events; (c) internet connectivity beyond Service Provider's control; (d) scheduled maintenance, shall not count against uptime guarantee.

5. Escalation: Service disruption: Level 1 - support email; Level 2 - escalation email; Level 3 - critical email (P1 incidents only).

6. Monitoring: Service Provider maintains status page with real-time availability information. Monthly uptime reports provided upon request.`,
        summary: 'SLA with uptime guarantee and downtime credits for service disruptions.',
        purpose: 'Define service quality standards and remedies for non-performance',
        category: 'Technology',
        contractTypes: ['SaaS', 'Service'],
        jurisdiction: 'India',
        industry: 'Technology',
        riskLevel: 'Medium',
        keywords: ['sla', 'uptime', 'availability', 'downtime', 'credits', 'maintenance'],
        variables: [
            { name: 'uptime_sla', label: 'Uptime SLA (%)', type: 'select', required: true, defaultValue: '99.9', options: ['99', '99.5', '99.9', '99.99'] },
            { name: 'downtime_credit', label: 'Credit per 1% Shortfall (%)', type: 'percentage', required: true, defaultValue: '5' },
            { name: 'max_credit', label: 'Maximum Credit (%)', type: 'percentage', required: true, defaultValue: '25' }
        ],
        dependencies: ['fm-001'],
        alternativeClauses: [
            { id: 'sla-001-alt-1', name: 'Premium (99.99%)', text: 'Service Provider guarantees 99.99% uptime.', riskLevel: 'High' }
        ],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial SLA', changedBy: 'Priya Sharma', changedAt: new Date('2024-02-20'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-07-01'), changes: 'Added escalation matrix' }
        ],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 43,
        linkedContracts: ['CTR-005', 'CTR-009', 'CTR-013'],
        createdAt: new Date('2024-02-20'),
        updatedAt: new Date('2024-07-01'),
        isCompanyStandard: false,
        isFavorite: false,
        readingTime: 2,
        references: []
    },

    // ========== ADDITIONAL CLAUSES TO REACH 50+ ==========
    {
        id: 'prop-001',
        title: 'Proprietary Rights',
        content: `PROPRIETARY RIGHTS

1. Ownership: All pre-existing proprietary rights remain with respective owners. This Agreement does not transfer ownership of any pre-existing IP.

2. Deliverables: Client owns all Deliverables created specifically for Client under this Agreement, subject to full payment.

3. Feedback: Client may provide feedback. Service Provider owns all rights to feedback and may use it to improve services.

4. Aggregated Data: Service Provider may use anonymized, aggregated data for analytics, benchmarking, and service improvement.`,
        summary: 'Defines ownership of pre-existing IP and deliverables.',
        purpose: 'Clarify IP ownership boundaries',
        category: 'Intellectual Property',
        contractTypes: ['Service', 'Consulting', 'SaaS'],
        jurisdiction: 'India',
        industry: 'Technology',
        riskLevel: 'Low',
        keywords: ['proprietary', 'ownership', 'ip', 'feedback', 'data'],
        variables: [],
        dependencies: ['ip-001'],
        alternativeClauses: [],
        version: 1,
        versionHistory: [{ version: 1, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-03-15'), changes: 'Initial draft' }],
        status: 'Approved',
        owner: 'IP Legal',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 38,
        linkedContracts: ['CTR-006', 'CTR-010'],
        createdAt: new Date('2024-03-15'),
        updatedAt: new Date('2024-03-15'),
        isCompanyStandard: false,
        isFavorite: false,
        readingTime: 1,
        references: []
    },

    // ========== WARRANTIES CLAUSES ==========
    {
        id: 'warranty-001',
        title: 'Warranty Disclaimer',
        content: `WARRANTY DISCLAIMER

1. Disclaimer: EXCEPT AS EXPRESSLY SET FORTH IN THIS AGREEMENT, THE SERVICES AND DELIVERABLES ARE PROVIDED "AS IS" WITHOUT WARRANTY OF ANY KIND. SERVICE PROVIDER DISCLAIMS ALL OTHER WARRANTIES, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.

2. No Guarantee: Service Provider does not guarantee that the Services will meet Client's specific requirements or that the operation will be uninterrupted or error-free.

3. Client Responsibilities: Client acknowledges that it is responsible for the results obtained from use of the Services and for the inputs provided for processing.`,
        summary: 'Standard warranty disclaimer for services provided "as is".',
        purpose: 'Limit warranty exposure for service providers',
        category: 'Commercial',
        contractTypes: ['SaaS', 'Service', 'Consulting'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Medium',
        keywords: ['warranty', 'disclaimer', 'as is', 'merchantability'],
        variables: [],
        dependencies: ['liab-001'],
        alternativeClauses: [],
        version: 1,
        versionHistory: [{ version: 1, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-04-01'), changes: 'Initial draft' }],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 62,
        linkedContracts: ['CTR-005', 'CTR-009', 'CTR-013'],
        createdAt: new Date('2024-04-01'),
        updatedAt: new Date('2024-04-01'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 1,
        references: []
    },

    // ========== ESCALATION CLAUSES ==========
    {
        id: 'escal-001',
        title: 'Escalation Procedure',
        content: `ESCALATION PROCEDURE

1. Level 1 (Operational): Initial support for issues via email or ticket system. Response within 4 business hours.

2. Level 2 (Technical): Senior technical team intervention for unresolved or complex issues. Response within 8 business hours.

3. Level 3 (Management): Management escalation for critical business impact issues. Response within 4 hours during business hours.

4. Emergency: P1 incidents affecting production systems: 24/7 phone support available. Initial response within 1 hour.

5. Resolution Target: Service Provider targets resolution within: Priority 1 - 4 hours; Priority 2 - 24 hours; Priority 3 - 72 hours.

6. Escalation Contacts: Contact details maintained in the Order Form/SOW and updated periodically.`,
        summary: 'Standard escalation matrix for support issues from Level 1 to management.',
        purpose: 'Define clear escalation paths for different severity levels',
        category: 'Technology',
        contractTypes: ['SaaS', 'Service'],
        jurisdiction: 'India',
        industry: 'Technology',
        riskLevel: 'Low',
        keywords: ['escalation', 'support', 'sla', 'priority', 'incident'],
        variables: [],
        dependencies: ['sla-001'],
        alternativeClauses: [],
        version: 1,
        versionHistory: [{ version: 1, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-05-01'), changes: 'Initial draft' }],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 35,
        linkedContracts: ['CTR-005', 'CTR-009'],
        createdAt: new Date('2024-05-01'),
        updatedAt: new Date('2024-05-01'),
        isCompanyStandard: false,
        isFavorite: false,
        readingTime: 1,
        references: []
    },

    // ========== AUDIT CLAUSES ==========
    {
        id: 'audit-001',
        title: 'Audit Rights',
        content: `AUDIT RIGHTS

1. Right to Audit: Client (or its authorized representative) has the right to audit Service Provider's records and systems relevant to the Services upon reasonable prior notice, not more than once per year unless for cause.

2. Scope: Audit may cover: (a) financial records related to Services; (b) compliance with security and data protection requirements; (c) quality of service delivery against SLAs.

3. Notice: Client shall provide at least fifteen (15) business days' prior written notice of planned audit. Service Provider shall cooperate fully and provide reasonable access.

4. Costs: If audit reveals material discrepancy or non-compliance, Service Provider shall reimburse Client for reasonable audit costs. Otherwise, each party bears its own costs.

5. Confidentiality: All information obtained during audit shall be treated as Confidential Information under this Agreement.`,
        summary: 'Client audit rights over service provider operations and compliance.',
        purpose: 'Ensure accountability and compliance verification',
        category: 'Commercial',
        contractTypes: ['SaaS', 'Service', 'Consulting', 'Vendor'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Medium',
        keywords: ['audit', 'inspection', 'records', 'compliance', 'verification'],
        variables: [],
        dependencies: ['priv-001', 'sla-001'],
        alternativeClauses: [],
        version: 1,
        versionHistory: [{ version: 1, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-06-01'), changes: 'Initial draft' }],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 29,
        linkedContracts: ['CTR-008', 'CTR-011'],
        createdAt: new Date('2024-06-01'),
        updatedAt: new Date('2024-06-01'),
        isCompanyStandard: false,
        isFavorite: false,
        readingTime: 1,
        references: []
    },

    // ========== INSURANCE CLAUSES ==========
    {
        id: 'ins-001',
        title: 'Insurance Requirements',
        content: `INSURANCE REQUIREMENTS

1. Required Coverage: Service Provider shall maintain the following insurance coverage throughout the term: (a) Commercial General Liability - minimum Rs. 50 lakhs per occurrence; (b) Professional Indemnity - minimum Rs. 25 lakhs; (c) Cyber Liability - minimum Rs. 25 lakhs (for technology services).

2. Evidence: Upon request, Service Provider shall provide certificates of insurance evidencing coverage and naming Client as additional insured where applicable.

3. Notification: Service Provider shall notify Client at least 30 days prior to any cancellation or material change in coverage.

4. Subrogation: Service Provider's insurance policies shall include waiver of subrogation rights against Client.`,
        summary: 'Insurance requirements for service providers covering liability and professional indemnity.',
        purpose: 'Ensure adequate risk coverage through insurance',
        category: 'Commercial',
        contractTypes: ['SaaS', 'Service', 'Consulting'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Medium',
        keywords: ['insurance', 'liability', 'indemnity', 'coverage', 'policy'],
        variables: [
            { name: 'gl_coverage', label: 'GL Coverage (Lakhs)', type: 'number', required: true, defaultValue: '50' },
            { name: 'pi_coverage', label: 'PI Coverage (Lakhs)', type: 'number', required: true, defaultValue: '25' }
        ],
        dependencies: ['liab-001', 'indem-001'],
        alternativeClauses: [],
        version: 1,
        versionHistory: [{ version: 1, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-07-01'), changes: 'Initial draft' }],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 24,
        linkedContracts: ['CTR-005', 'CTR-008'],
        createdAt: new Date('2024-07-01'),
        updatedAt: new Date('2024-07-01'),
        isCompanyStandard: false,
        isFavorite: false,
        readingTime: 1,
        references: []
    },

    // ========== ASSIGNMENT CLAUSES ==========
    {
        id: 'assign-001',
        title: 'Assignment',
        content: `ASSIGNMENT

1. Restriction: Neither party may assign or transfer this Agreement or any rights/obligations without prior written consent of the other party, except that either party may assign to an affiliate or in connection with a merger, acquisition, or sale of all or substantially all assets.

2. Change of Control: In the event of a change of control of either party, the other party may terminate upon thirty (30) days' written notice.

3. Successors: This Agreement shall be binding upon and inure to the benefit of the parties and their permitted successors and assigns.

4. Invalid Assignment: Any attempted assignment in violation of this Section shall be null and void.`,
        summary: 'Standard assignment clause allowing mergers/acquisitions with change of control termination.',
        purpose: 'Control assignment of rights and obligations',
        category: 'Commercial',
        contractTypes: ['NDA', 'MSA', 'Service', 'Consulting', 'Employment'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['assignment', 'transfer', 'successor', 'change of control'],
        variables: [{ name: 'notice_days', label: 'Notice Period (Days)', type: 'select', required: true, defaultValue: '30', options: ['14', '30', '60'] }],
        dependencies: [],
        alternativeClauses: [],
        version: 1,
        versionHistory: [{ version: 1, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-03-10'), changes: 'Initial draft' }],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 71,
        linkedContracts: ['CTR-001', 'CTR-003', 'CTR-005'],
        createdAt: new Date('2024-03-10'),
        updatedAt: new Date('2024-03-10'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 1,
        references: []
    },

    // ========== ENTIRE AGREEMENT CLAUSES ==========
    {
        id: 'entire-001',
        title: 'Entire Agreement',
        content: `ENTIRE AGREEMENT

1. Entire Agreement: This Agreement, including all exhibits, schedules, and documents incorporated by reference, constitutes the entire agreement between the parties with respect to the subject matter and supersedes all prior agreements, understandings, negotiations, and discussions.

2. Amendments: This Agreement may not be amended except by written instrument signed by authorized representatives of both parties.

3. Waiver: No waiver of any breach or default shall be deemed a waiver of any subsequent breach or default.

4. Severability: If any provision is found invalid, illegal, or unenforceable, the remaining provisions continue in full force and effect.

5. Counterparts: This Agreement may be executed in counterparts, each an original, all constituting one agreement.

6. No Reliance: Parties acknowledge they have not relied on any representations other than those expressly set forth herein.`,
        summary: 'Standard entire agreement clause with amendments, waiver, and severability.',
        purpose: 'Define the agreement as complete and superseding all prior discussions',
        category: 'Commercial',
        contractTypes: ['NDA', 'MSA', 'Service', 'Consulting', 'Employment', 'Vendor'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['entire agreement', 'amendment', 'waiver', 'severability', 'counterparts'],
        variables: [],
        dependencies: [],
        alternativeClauses: [],
        version: 1,
        versionHistory: [{ version: 1, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-15'), changes: 'Initial draft' }],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 112,
        linkedContracts: ['CTR-001', 'CTR-002', 'CTR-003', 'CTR-004', 'CTR-005'],
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 1,
        references: []
    },

    // ========== NOTICE CLAUSES ==========
    {
        id: 'notice-001',
        title: 'Notices',
        content: `NOTICES

1. Method: All notices shall be in writing and deemed duly given: (a) when delivered personally; (b) when sent by email with confirmation; (c) one (1) business day after being sent by overnight courier; (d) three (3) business days after being mailed by registered mail.

2. Addresses: Notices sent to addresses specified in the Agreement or as designated in writing by each party.

3. Change of Address: Either party may change its address for notices by providing written notice to the other party.`,
        summary: 'Standard notice provisions for official communications.',
        purpose: 'Define how official communications between parties should be sent',
        category: 'Commercial',
        contractTypes: ['NDA', 'MSA', 'Service', 'Consulting', 'Employment', 'Vendor'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['notices', 'communication', 'address', 'notification'],
        variables: [],
        dependencies: [],
        alternativeClauses: [],
        version: 1,
        versionHistory: [{ version: 1, content: 'Current version', changedBy: 'Amit Kumar', changedAt: new Date('2024-01-12'), changes: 'Initial draft' }],
        status: 'Approved',
        owner: 'Legal Team',
        createdBy: 'Amit Kumar',
        approvedBy: 'Vikram Singh',
        usageCount: 98,
        linkedContracts: ['CTR-001', 'CTR-002', 'CTR-003', 'CTR-004'],
        createdAt: new Date('2024-01-12'),
        updatedAt: new Date('2024-01-12'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 1,
        references: []
    },

    // ========== INDEPENDENT CONTRACTOR CLAUSES ==========
    {
        id: 'indep-001',
        title: 'Independent Contractor',
        content: `INDEPENDENT CONTRACTOR

1. Relationship: The relationship between the parties is that of independent contractors. Nothing creates a partnership, joint venture, agency, or employment relationship.

2. No Authority: Neither party has authority to bind the other or incur obligations on behalf of the other except as expressly provided.

3. No Employee Benefits: Service Provider/Freelancer not entitled to employee benefits including health insurance, provident fund, gratuity, or leave encashment provided to employees of Client.

4. Taxes: Service Provider/Freelancer solely responsible for payment of all taxes including income tax and GST arising from payments under this Agreement.

5. Representations: Service Provider/Freelancer represents that it is an independent contractor with necessary skills, expertise, and resources to perform the Services.`,
        summary: 'Independent contractor relationship clause clarifying no employment relationship.',
        purpose: 'Establish independent contractor status and clarify tax responsibilities',
        category: 'Employment',
        contractTypes: ['Freelancer', 'Consulting'],
        jurisdiction: 'India',
        industry: 'General',
        riskLevel: 'Low',
        keywords: ['independent contractor', 'freelancer', 'consultant', 'relationship', 'taxes'],
        variables: [],
        dependencies: [],
        alternativeClauses: [],
        version: 2,
        versionHistory: [
            { version: 1, content: 'Initial version', changedBy: 'Priya Sharma', changedAt: new Date('2024-02-01'), changes: 'Initial draft' },
            { version: 2, content: 'Current version', changedBy: 'Priya Sharma', changedAt: new Date('2024-06-15'), changes: 'Updated tax provisions' }
        ],
        status: 'Approved',
        owner: 'HR Legal',
        createdBy: 'Priya Sharma',
        approvedBy: 'Vikram Singh',
        usageCount: 52,
        linkedContracts: ['CTR-007', 'CTR-010', 'CTR-014'],
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-06-15'),
        isCompanyStandard: true,
        isFavorite: false,
        readingTime: 1,
        references: [
            { act: 'Income Tax Act, 1961', section: 'Section 194J', description: 'TDS on professional fees' },
            { act: 'CGST Act, 2017', section: 'Section 9', description: 'GST on supply of services' }
        ]
    }
];

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getClauseById(id: string): Clause | undefined {
    return CLAUSE_LIBRARY_DATA.find((c) => c.id === id);
}

export function getClausesByCategory(category: ClauseCategory): Clause[] {
    return CLAUSE_LIBRARY_DATA.filter((c) => c.category === category);
}

export function getClausesByStatus(status: ClauseStatus): Clause[] {
    return CLAUSE_LIBRARY_DATA.filter((c) => c.status === status);
}

export function getClausesByRiskLevel(riskLevel: ClauseRiskLevel): Clause[] {
    return CLAUSE_LIBRARY_DATA.filter((c) => c.riskLevel === riskLevel);
}

export function getCompanyStandardClauses(): Clause[] {
    return CLAUSE_LIBRARY_DATA.filter((c) => c.isCompanyStandard);
}

export function getFavoriteClauses(): Clause[] {
    return CLAUSE_LIBRARY_DATA.filter((c) => c.isFavorite);
}

export function searchClauses(query: string): Clause[] {
    const lowerQuery = query.toLowerCase();
    return CLAUSE_LIBRARY_DATA.filter((c) =>
        c.title.toLowerCase().includes(lowerQuery) ||
        c.summary.toLowerCase().includes(lowerQuery) ||
        c.keywords.some((k) => k.toLowerCase().includes(lowerQuery)) ||
        c.content.toLowerCase().includes(lowerQuery)
    );
}

export function getClauseCategories(): ClauseCategory[] {
    return ['Employment', 'Commercial', 'Corporate', 'Technology', 'Finance', 'Vendor', 'Real Estate', 'Compliance', 'Privacy', 'Litigation', 'Intellectual Property'];
}

export function getClauseStats() {
    return {
        total: CLAUSE_LIBRARY_DATA.length,
        byStatus: {
            Draft: CLAUSE_LIBRARY_DATA.filter((c) => c.status === 'Draft').length,
            Review: CLAUSE_LIBRARY_DATA.filter((c) => c.status === 'Review').length,
            Approved: CLAUSE_LIBRARY_DATA.filter((c) => c.status === 'Approved').length,
            Published: CLAUSE_LIBRARY_DATA.filter((c) => c.status === 'Published').length
        },
        byRisk: {
            Low: CLAUSE_LIBRARY_DATA.filter((c) => c.riskLevel === 'Low').length,
            Medium: CLAUSE_LIBRARY_DATA.filter((c) => c.riskLevel === 'Medium').length,
            High: CLAUSE_LIBRARY_DATA.filter((c) => c.riskLevel === 'High').length,
            Critical: CLAUSE_LIBRARY_DATA.filter((c) => c.riskLevel === 'Critical').length
        },
        byCategory: Object.fromEntries(
            getClauseCategories().map((cat) => [cat, CLAUSE_LIBRARY_DATA.filter((c) => c.category === cat).length])
        ),
        companyStandards: CLAUSE_LIBRARY_DATA.filter((c) => c.isCompanyStandard).length,
        totalUsage: CLAUSE_LIBRARY_DATA.reduce((sum, c) => sum + c.usageCount, 0)
    };
}

export function getClauseCollectionById(id: string): ClauseCollection | undefined {
    return CLAUSE_COLLECTIONS.find((c) => c.id === id);
}

export function getClauseCollectionsByCategory(category: ClauseCategory): ClauseCollection[] {
    return CLAUSE_COLLECTIONS.filter((c) => c.category === category);
}

export const CLAUSE_COLLECTIONS: ClauseCollection[] = [
    {
        id: 'col-001',
        name: 'Startup Employment Pack',
        description: 'Essential employment clauses for startup hiring including probation, leave policy, and termination',
        category: 'Employment',
        clauseIds: ['emp-001', 'emp-002', 'emp-003', 'term-002', 'conf-001', 'nonsol-001', 'indep-001'],
        isPublic: true,
        usageCount: 45,
        createdAt: new Date('2024-06-01'),
        updatedAt: new Date('2024-06-01')
    },
    {
        id: 'col-002',
        name: 'SaaS Service Agreement Pack',
        description: 'Complete clause set for SaaS service agreements including SLA, data protection, and IP',
        category: 'Technology',
        clauseIds: ['conf-001', 'liab-001', 'indem-001', 'priv-001', 'sla-001', 'ip-002', 'fm-001', 'prop-001'],
        isPublic: true,
        usageCount: 32,
        createdAt: new Date('2024-07-01'),
        updatedAt: new Date('2024-07-01')
    },
    {
        id: 'col-003',
        name: 'Vendor Agreement Pack',
        description: 'Standard clauses for vendor contracts including payment terms, GST compliance, and warranties',
        category: 'Vendor',
        clauseIds: ['pay-001', 'gst-001', 'tds-001', 'liab-001', 'indem-001', 'warranty-001', 'audit-001'],
        isPublic: true,
        usageCount: 28,
        createdAt: new Date('2024-08-01'),
        updatedAt: new Date('2024-08-01')
    },
    {
        id: 'col-004',
        name: 'NDA Pack',
        description: 'Standard and mutual NDA clauses with various confidentiality period options',
        category: 'Commercial',
        clauseIds: ['conf-001', 'conf-002', 'notice-001', 'entire-001', 'jur-001'],
        isPublic: true,
        usageCount: 67,
        createdAt: new Date('2024-05-01'),
        updatedAt: new Date('2024-05-01')
    }
];