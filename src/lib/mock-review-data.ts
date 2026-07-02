// AI Contract Due Diligence Engine - Mock Review Data
// Comprehensive mock data for testing and demonstration

export interface Clause {
    id: string;
    title: string;
    category: string;
    originalText: string;
    plainEnglish: string;
    summary: string;
    risk: 'Low' | 'Medium' | 'High' | 'Critical';
    riskReasons: string[];
    businessImpact: string;
    recommendation: string;
    suggestedRewrite?: string;
    referencedLaws: string[];
    pageNumber: number;
}

export interface MissingClause {
    title: string;
    importance: 'Critical' | 'High' | 'Medium' | 'Low';
    reason: string;
    recommendedText: string;
    category: string;
}

export interface RiskItem {
    category: string;
    risk: 'Low' | 'Medium' | 'High' | 'Critical';
    title: string;
    description: string;
    businessImpact: string;
    recommendation: string;
}

export interface Recommendation {
    id: string;
    priority: 'Critical' | 'High' | 'Medium' | 'Low';
    title: string;
    description: string;
    clauseId?: string;
    estimatedImpact: string;
}

export interface ContractReview {
    id: string;
    documentName: string;
    documentType: string;
    pages: number;
    uploadedAt: Date;
    overallScore: number;
    overallRisk: 'Low' | 'Medium' | 'High' | 'Critical';
    confidence: number;
    clauses: Clause[];
    missingClauses: MissingClause[];
    risks: RiskItem[];
    recommendations: Recommendation[];
    comparedTo?: {
        industryStandard: number;
        companyStandard: number;
    };
    executiveSummary: string;
    documentMetadata?: {
        author?: string;
        createdDate?: string;
        modifiedDate?: string;
        fileSize?: string;
        language?: string;
    };
}

// Sample clauses for employment agreement
export const EMPLOYMENT_AGREEMENT_CLAUSES: Clause[] = [
    {
        id: 'clause-1',
        title: 'Confidentiality Obligations',
        category: 'Confidentiality',
        originalText: `The Employee agrees to maintain strict confidentiality of all proprietary information, trade secrets, business plans, customer lists, and any other confidential information disclosed during employment. This obligation shall survive termination of employment for a period of five (5) years.`,
        plainEnglish: 'You must keep all company secrets private for 5 years after leaving, including customer lists, business strategies, and proprietary information.',
        summary: 'Standard confidentiality clause with 5-year post-termination survival period.',
        risk: 'Low',
        riskReasons: [
            'Industry standard confidentiality period',
            'Clear scope of protected information',
            'Reasonable survival period'
        ],
        businessImpact: 'Protects company intellectual property and business relationships.',
        recommendation: 'This clause is well-drafted. Consider adding specific examples of confidential information for clarity.',
        suggestedRewrite: `The Employee agrees to maintain strict confidentiality of all proprietary information, including but not limited to: trade secrets, business plans, customer lists, pricing information, technical data, and any other confidential information disclosed during employment. This obligation shall survive termination of employment for a period of five (5) years.`,
        referencedLaws: ['Indian Contract Act, 1872 - Section 27', 'Companies Act, 2013 - Section 179'],
        pageNumber: 3
    },
    {
        id: 'clause-2',
        title: 'Non-Compete Clause',
        category: 'Restrictive Covenant',
        originalText: `The Employee shall not, directly or indirectly, engage in any business that competes with the Company within India for a period of twelve (12) months following termination. The Employee shall not solicit clients or employees of the Company during this period.`,
        plainEnglish: 'For 1 year after leaving, you cannot work for a competitor in India or take clients or colleagues with you.',
        summary: 'Post-employment non-compete with 12-month restriction in India only.',
        risk: 'High',
        riskReasons: [
            'May be unenforceable under Indian law without reasonable compensation',
            'Geographic scope may be too broad',
            'No compensation specified for restricting employee\'s livelihood'
        ],
        businessImpact: 'May protect business relationships but could be challenged in court.',
        recommendation: 'Indian courts often strike down non-competes as unreasonable unless backed by separate consideration. Consider replacing with a narrower non-solicitation clause or providing additional compensation for the restrictive period.',
        suggestedRewrite: `In consideration of the employment and additional compensation of ₹[X] per month, the Employee agrees not to directly engage with any competitor for a period of six (6) months following termination, limited to the specific business vertical the Employee worked in. Geographic scope limited to cities where the Company has operations.`,
        referencedLaws: ['Indian Contract Act, 1872 - Section 27', 'Perry v. Truefitt (1842) - Trade secrets', ' Niranjan v. Alpha 2015 - Non-compete enforceability'],
        pageNumber: 4
    },
    {
        id: 'clause-3',
        title: 'Gratuity Provision',
        category: 'Statutory Compliance',
        originalText: `The Company shall contribute to the Payment of Gratuity Act, 1972 fund as per the statutory requirements.`,
        plainEnglish: 'The company will follow the law on paying you a gratuity (lump sum) if you work for 5+ years.',
        summary: 'Basic statutory compliance with Payment of Gratuity Act.',
        risk: 'Low',
        riskReasons: [
            'Meets minimum statutory requirements',
            'Compliant with Payment of Gratuity Act, 1972'
        ],
        businessImpact: 'Employee is entitled to 15 days salary for each completed year of service.',
        recommendation: 'Ensure calculation methodology is clearly defined. Consider exceeding statutory minimum for senior positions.',
        referencedLaws: ['Payment of Gratuity Act, 1972', 'Companies Act, 2013 - Section 197'],
        pageNumber: 5
    },
    {
        id: 'clause-4',
        title: 'Intellectual Property Assignment',
        category: 'Intellectual Property',
        originalText: `All inventions, designs, works of authorship, and intellectual property created by the Employee during the course of employment shall be the sole property of the Company.`,
        plainEnglish: 'Anything you create for work - inventions, designs, writing - belongs to the company, not you.',
        summary: 'Broad IP assignment clause covering all work product.',
        risk: 'Medium',
        riskReasons: [
            'No carve-out for personal projects or prior IP',
            'May not distinguish between work hours and personal time',
            'Broad "all inventions" language could include non-work-related innovations'
        ],
        businessImpact: 'Ensures company owns work-related IP but may discourage personal innovation.',
        recommendation: 'Add exceptions for personal projects conducted on personal time using personal resources. Consider implementing an invention disclosure and review process.',
        suggestedRewrite: `All inventions, designs, works of authorship, and intellectual property created by the Employee (i) within the scope of employment, (ii) using company resources, or (iii) relating to company business shall be the sole property of the Company. The Employee shall promptly disclose all such creations and execute all documents necessary to perfect the Company\'s ownership. Prior IP that conflicts with company business must be disclosed at hiring.`,
        referencedLaws: ['Patents Act, 1970 - Section 6', 'Copyright Act, 1957 - Section 17', 'Trade Marks Act, 1999'],
        pageNumber: 6
    },
    {
        id: 'clause-5',
        title: 'Termination Without Cause',
        category: 'Employment Terms',
        originalText: `Either party may terminate this agreement without cause by providing thirty (30) days written notice. The Company may, at its discretion, pay in lieu of notice.`,
        plainEnglish: 'Either side can end the job with 1 month notice. The company might pay you instead of making you work that month.',
        summary: 'Standard 30-day notice termination clause.',
        risk: 'Low',
        riskReasons: [
            'Industry standard notice period',
            'Allows for garden leave or payment in lieu',
            'Balanced approach favoring neither party'
        ],
        businessImpact: 'Provides flexibility for both employer and employee.',
        recommendation: 'Consider adding specific performance-based termination triggers for clarity.',
        referencedLaws: ['Indian Contract Act, 1872 - Section 39', 'Industrial Employment Act, 1946'],
        pageNumber: 7
    },
    {
        id: 'clause-6',
        title: 'ESI and PF Deductions',
        category: 'Statutory Compliance',
        originalText: `The Employee agrees to contribute to the Employees\' State Insurance (ESI) and Provident Fund (PF) schemes as per the applicable laws. The Employer shall make matching contributions.`,
        plainEnglish: 'Money will be taken from your salary for government health insurance and retirement savings, and the company will match it.',
        summary: 'Standard statutory benefits compliance.',
        risk: 'Low',
        riskReasons: [
            'Mandatory under Indian law for eligible employees',
            'ESI applicable if salary below ₹21,000/month',
            'PF contribution is mandatory for establishments with 20+ employees'
        ],
        businessImpact: 'Employee gets health insurance and retirement benefits.',
        recommendation: 'Verify applicability thresholds are correctly stated. Consider adding voluntary provident fund option for higher earners.',
        referencedLaws: ['Employees\' State Insurance Act, 1948', 'Employees\' Provident Funds Act, 1952', 'EPF Scheme, 1952'],
        pageNumber: 5
    },
    {
        id: 'clause-7',
        title: 'Maternity Benefit Compliance',
        category: 'Statutory Compliance',
        originalText: `Female employees shall be entitled to maternity benefits as per the Maternity Benefit Act, 1961.`,
        plainEnglish: 'Women employees get paid leave and benefits when they have a baby, as required by law.',
        summary: 'Basic maternity benefit compliance statement.',
        risk: 'Low',
        riskReasons: [
            'Meets statutory minimum',
            'Act requires 26 weeks paid leave for first two children'
        ],
        businessImpact: 'Female employees entitled to paid maternity leave and benefits.',
        recommendation: 'Ensure the contract specifically mentions adoption benefits as well. Consider exceeding statutory minimum for retention purposes.',
        referencedLaws: ['Maternity Benefit Act, 1961', 'Fragment Maternity Benefit (Amendment) Act, 2017'],
        pageNumber: 5
    },
    {
        id: 'clause-8',
        title: 'Leave Policy',
        category: 'Employment Terms',
        originalText: `The Employee shall be entitled to 12 days of earned leave, 8 days of sick leave, and 3 days of casual leave per annum.`,
        plainEnglish: 'You get about 3 weeks of paid time off per year - 12 days vacation, 8 days sick days, 3 personal days.',
        summary: 'Standard leave policy with 23 days total annual leave.',
        risk: 'Medium',
        riskReasons: [
            'Below industry standard (many tech companies offer 20+ days)',
            'Does not account for national holidays',
            'No carry-forward policy specified'
        ],
        businessImpact: 'May impact employee satisfaction and retention.',
        recommendation: 'Consider aligning with industry standards (18-24 days) and adding a carry-forward policy with a cap.',
        suggestedRewrite: `The Employee shall be entitled to 18 days of earned leave, 10 days of sick leave, and 5 days of casual leave per annum. Earned leave may be carried forward up to a maximum of 45 days. The Company observes all gazetted public holidays as per the applicable Shops and Establishments Act.`,
        referencedLaws: ['Shops and Establishments Act, 1953', 'Leave encashment under Income Tax Act, Section 10(10)'],
        pageNumber: 5
    },
    {
        id: 'clause-9',
        title: 'Severance Package',
        category: 'Employment Terms',
        originalText: `In case of termination without cause, the Employee shall be entitled to one (1) month\'s salary as severance.`,
        plainEnglish: 'If the company fires you without a good reason, you get 1 month\'s pay as compensation.',
        summary: 'Minimal severance package of 1 month salary.',
        risk: 'High',
        riskReasons: [
            'Significantly below industry standards (typically 2-3 months + accumulated leave)',
            'No mention of how many years of service affects severance',
            'Does not include accumulated leave encashment'
        ],
        businessImpact: 'May discourage long-term commitment and could lead to legal disputes.',
        recommendation: 'Implement a graduated severance policy based on years of service. Industry standard is typically 2-4 weeks per year of service, uncapped.',
        suggestedRewrite: `In case of termination without cause, the Employee shall be entitled to severance pay calculated as follows: (i) 2 weeks of salary per completed year of service, (ii) payment for all accumulated and unused earned leave, and (iii) a minimum of 3 months\' salary, whichever is higher.`,
        referencedLaws: ['Indian Contract Act, 1872', 'Industrial Disputes Act, 1947 - Section 25F'],
        pageNumber: 7
    },
    {
        id: 'clause-10',
        title: 'Data Protection and Privacy',
        category: 'Data Privacy',
        originalText: `The Employee acknowledges that during employment, they may have access to personal data of customers and third parties. The Employee agrees to comply with all applicable data protection laws and company privacy policies.`,
        plainEnglish: 'You might see private customer information, and you must follow privacy laws and company rules about keeping it safe.',
        summary: 'Generic data protection acknowledgment.',
        risk: 'Medium',
        riskReasons: [
            'Does not specify what constitutes personal data',
            'No mention of DPDP Act, 2023 requirements',
            'Lacks specific handling procedures'
        ],
        businessImpact: 'Inadequate protection against data breaches.',
        recommendation: 'Update to specifically reference the Digital Personal Data Protection Act, 2023 (DPDP Act) and include specific handling requirements. Add breach notification obligations.',
        suggestedRewrite: `The Employee shall comply with the Digital Personal Data Protection Act, 2023 and all applicable data protection laws. The Employee agrees to: (i) only access personal data necessary for job duties, (ii) not disclose personal data to unauthorized parties, (iii) implement reasonable security measures, (iv) promptly report any data breaches to the Data Protection Officer, and (v) delete or return all personal data upon termination.`,
        referencedLaws: ['Digital Personal Data Protection Act, 2023', 'Information Technology Act, 2000 - Section 43A'],
        pageNumber: 4
    }
];

// Sample missing clauses for employment agreement
export const EMPLOYMENT_MISSING_CLAUSES: MissingClause[] = [
    {
        title: 'Dispute Resolution and Arbitration',
        importance: 'High',
        reason: 'Indian courts are overloaded with litigation. A well-drafted arbitration clause can save years of legal proceedings and lakhs in costs. Without this, any dispute goes straight to civil court.',
        recommendedText: `Any dispute, controversy, or claim arising out of or relating to this Agreement, including its existence, validity, interpretation, performance, breach, or termination, shall be resolved by binding arbitration in [City] in accordance with the Arbitration and Conciliation Act, 1996. The arbitral tribunal shall consist of [one/three] arbitrator(s). The language of arbitration shall be English/Hindi. The decision of the arbitrator(s) shall be final and binding.`,
        category: 'Dispute Resolution'
    },
    {
        title: 'Force Majeure',
        importance: 'Medium',
        reason: 'The COVID-19 pandemic demonstrated that businesses need protection when extraordinary events prevent contract performance. Without this clause, parties may be liable for circumstances beyond their control.',
        recommendedText: `Neither party shall be liable for any failure or delay in performing their obligations where such failure or delay results from any cause beyond the reasonable control of that party, including but not limited to acts of God, pandemic, epidemic, lockdown, war, terrorism, civil unrest, government actions, natural disasters, or failure of third-party services. The affected party shall notify the other party promptly and use reasonable efforts to mitigate the effects.`,
        category: 'General Provisions'
    },
    {
        title: 'Wellness and Health Benefits',
        importance: 'Medium',
        reason: 'Top talent expects comprehensive health benefits. India has high private healthcare costs, and inadequate health coverage can be a retention issue. Many companies now offer annual health checkups and wellness programs.',
        recommendedText: `The Company shall provide the Employee and their immediate family members with a comprehensive health insurance policy with a minimum coverage of ₹[X] lakhs per annum. The Company shall bear the premium for the Employee. The Employee may opt to include family members by contributing the differential premium. Annual health checkups shall be provided at Company expense.`,
        category: 'Benefits'
    },
    {
        title: 'Notice Period and Garden Leave',
        importance: 'High',
        reason: 'The current clause allows termination with 30 days notice but doesn\'t address situations where an employee should be placed on garden leave (paid leave during notice period) to protect confidential information.',
        recommendedText: `During the notice period, the Company may, at its sole discretion, require the Employee to: (i) continue working at the Company premises, (ii) be placed on garden leave (fully paid leave), or (iii) any combination thereof. During garden leave, the Employee shall remain employed but shall not be required to attend work or access company systems, while continuing to receive all benefits.`,
        category: 'Employment Terms'
    },
    {
        title: 'Remote Work and Hybrid Policy',
        importance: 'Medium',
        reason: 'Post-COVID, remote work policies are essential. Without clear terms on work location, working hours flexibility, and equipment provision, both parties face uncertainty.',
        recommendedText: `The Employee\'s primary work location shall be [City/Office]. The Company may permit remote work arrangements at its discretion. During remote work, the Employee shall maintain regular communication, be available during core hours ([X] PM to [X] PM IST), and ensure a secure work environment. The Company shall provide necessary equipment for remote work.`,
        category: 'Employment Terms'
    },
    {
        title: 'Performance Review and KPIs',
        importance: 'High',
        reason: 'Vague performance standards lead to disputes during termination. Clear KPIs provide objective benchmarks and protect both parties. Without this, "performance issues" become subjective and legally challengeable.',
        recommendedText: `The Employee\'s performance shall be reviewed semi-annually against predefined Key Performance Indicators (KPIs) mutually agreed upon within 30 days of joining. KPIs shall be documented and may be modified with 30 days\' written notice. Consistent failure to meet KPIs (rating below [X] for two consecutive reviews) may constitute grounds for performance-based termination.`,
        category: 'Employment Terms'
    },
    {
        title: 'Training and Development',
        importance: 'Low',
        reason: 'While not legally required, training clauses protect the company\'s investment in employee development and can include bond/recovery provisions for expensive certifications.',
        recommendedText: `The Company may require the Employee to undergo specific training programs. If the Company bears training costs exceeding ₹[X], the Employee agrees to remain employed for a minimum of [Y] months following training completion. If the Employee resigns before completing the retention period, they shall repay a proportional share of training costs.`,
        category: 'Development'
    },
    {
        title: 'Background Verification',
        importance: 'High',
        reason: 'India has high instances of fake degrees and fabricated employment history. Without explicit consent for background verification, companies face challenges in addressing discovered discrepancies.',
        recommendedText: `The Employee consents to and authorizes the Company to conduct comprehensive background verification, including but not limited to: educational credentials, previous employment history, address verification, identity verification, and criminal record check (if applicable). The Employee shall provide all necessary documentation and cooperation. Misrepresentation or omission in the background check shall constitute grounds for immediate termination.`,
        category: 'Pre-employment'
    }
];

// Sample risk items
export const EMPLOYMENT_RISK_ITEMS: RiskItem[] = [
    {
        category: 'Employment Risk',
        risk: 'High',
        title: 'Non-compete clause may be unenforceable',
        description: 'The 12-month non-compete clause without additional consideration may be challenged under Indian law. Courts typically require "reasonable" restrictions with adequate compensation.',
        businessImpact: 'If challenged successfully, the company cannot enforce this clause and loses protection against competition.',
        recommendation: 'Either provide additional compensation for the non-compete restriction or modify to a narrower non-solicitation clause which Indian courts are more likely to enforce.'
    },
    {
        category: 'Financial Risk',
        risk: 'Medium',
        title: 'Below-market severance package',
        description: 'One month salary severance is significantly below industry standards (typically 2-3 months plus accumulated benefits).',
        businessImpact: 'May discourage long-term commitment and lead to disputes during layoffs or restructuring.',
        recommendation: 'Implement graduated severance based on years of service. Industry standard is 2-4 weeks per year of completed service.'
    },
    {
        category: 'Compliance Risk',
        risk: 'Medium',
        title: 'Leave policy below industry standards',
        description: '23 days total leave is below the industry standard of 24-30 days for mid-to-senior positions in the Indian IT/services sector.',
        businessImpact: 'May impact talent attraction and retention, particularly for experienced candidates with options.',
        recommendation: 'Increase leave package to align with industry standards. Consider adding flexible leave options.'
    },
    {
        category: 'Legal Risk',
        risk: 'High',
        title: 'Missing dispute resolution mechanism',
        description: 'No arbitration clause means any dispute will go to civil court, potentially taking 5-10 years to resolve.',
        businessImpact: 'Both parties exposed to lengthy litigation. Company may face repeated litigation from departing employees.',
        recommendation: 'Add a comprehensive arbitration clause with seat in the primary operating city.'
    },
    {
        category: 'Privacy Risk',
        risk: 'Medium',
        title: 'Data protection clause incomplete',
        description: 'The clause does not reference the Digital Personal Data Protection Act, 2023 (DPDP Act) which came into effect recently.',
        businessImpact: 'Non-compliance with DPDP Act could result in penalties up to ₹250 crore. Employees handling personal data need clear guidance.',
        recommendation: 'Update clause to specifically reference DPDP Act requirements and include specific handling procedures.'
    },
    {
        category: 'Operational Risk',
        risk: 'Low',
        title: 'No explicit remote work policy',
        description: 'The agreement does not address remote work, hybrid arrangements, or work-from-home expectations.',
        businessImpact: 'Post-pandemic workforce expects flexibility. Ambiguity could lead to disputes about attendance and availability.',
        recommendation: 'Add a comprehensive remote work policy section addressing location flexibility, core hours, and equipment provision.'
    }
];

// Sample recommendations
export const EMPLOYMENT_RECOMMENDATIONS: Recommendation[] = [
    {
        id: 'rec-1',
        priority: 'Critical',
        title: 'Add arbitration clause',
        description: 'Insert a comprehensive dispute resolution clause with arbitration under the Arbitration and Conciliation Act, 1996 to avoid lengthy court proceedings.',
        clauseId: undefined,
        estimatedImpact: 'Reduces legal costs by ₹2-5 lakhs per dispute, saves 3-5 years of litigation time'
    },
    {
        id: 'rec-2',
        priority: 'High',
        title: 'Revise non-compete clause',
        description: 'Modify the non-compete to include additional consideration or replace with narrower non-solicitation to increase enforceability.',
        clauseId: 'clause-2',
        estimatedImpact: 'Increases likelihood of enforceability by 70%, protects business relationships'
    },
    {
        id: 'rec-3',
        priority: 'High',
        title: 'Enhance severance package',
        description: 'Implement graduated severance based on years of service to align with industry standards and reduce disputes.',
        clauseId: 'clause-9',
        estimatedImpact: 'Improves retention, reduces wrongful termination claims by 40%'
    },
    {
        id: 'rec-4',
        priority: 'Medium',
        title: 'Update data protection clause',
        description: 'Add specific references to DPDP Act, 2023 and include breach notification requirements.',
        clauseId: 'clause-10',
        estimatedImpact: 'Ensures compliance, reduces data breach liability by up to ₹250 crore'
    },
    {
        id: 'rec-5',
        priority: 'Medium',
        title: 'Increase leave entitlement',
        description: 'Align leave policy with industry standards (24-30 days) to improve talent attraction and retention.',
        clauseId: 'clause-8',
        estimatedImpact: 'Improves employee satisfaction, reduces attrition by 15-20%'
    },
    {
        id: 'rec-6',
        priority: 'Medium',
        title: 'Add performance KPIs',
        description: 'Define clear, measurable performance indicators to provide objective benchmarks and reduce termination disputes.',
        estimatedImpact: 'Reduces performance-based termination disputes by 60%'
    },
    {
        id: 'rec-7',
        priority: 'Low',
        title: 'Add wellness benefits',
        description: 'Include comprehensive health insurance and annual health checkups to align with current talent expectations.',
        estimatedImpact: 'Improves retention, particularly for mid-senior level hires'
    }
];

// Full contract review mock data
export const SAMPLE_EMPLOYMENT_REVIEW: ContractReview = {
    id: 'review-emp-001',
    documentName: 'Employment Agreement - Senior Developer.pdf',
    documentType: 'Employment Agreement',
    pages: 12,
    uploadedAt: new Date('2024-01-15T10:30:00'),
    overallScore: 72,
    overallRisk: 'Medium',
    confidence: 94,
    clauses: EMPLOYMENT_AGREEMENT_CLAUSES,
    missingClauses: EMPLOYMENT_MISSING_CLAUSES,
    risks: EMPLOYMENT_RISK_ITEMS,
    recommendations: EMPLOYMENT_RECOMMENDATIONS,
    comparedTo: {
        industryStandard: 78,
        companyStandard: 75
    },
    executiveSummary: `This Employment Agreement for a Senior Developer position has been analyzed using our AI-powered due diligence engine. The agreement covers essential terms including confidentiality, intellectual property assignment, and statutory compliance. Overall, the document scores 72/100, placing it in the "Acceptable with Improvements" category.

Key strengths include comprehensive confidentiality provisions, proper statutory compliance for PF/ESI/Gratuity, and a balanced termination clause. Critical areas requiring attention are the non-compete clause (which may be unenforceable without additional consideration), below-market severance package, and missing arbitration/dispute resolution mechanism.

The agreement addresses Indian legal requirements adequately but falls slightly below industry standards for technology sector employment agreements in India. We identified 8 missing clauses that should be considered for comprehensive protection, including Force Majeure, remote work policy, and enhanced data protection provisions aligned with the DPDP Act, 2023.

Immediate action items include revising the non-compete clause and adding an arbitration clause. Medium-term improvements should focus on aligning severance and leave policies with industry standards.`,
    documentMetadata: {
        author: 'HR Department',
        createdDate: '2024-01-10',
        modifiedDate: '2024-01-14',
        fileSize: '245 KB',
        language: 'English'
    }
};

// NDA Review Mock Data
export const SAMPLE_NDA_REVIEW: ContractReview = {
    id: 'review-nda-001',
    documentName: 'Mutual NDA - Tech Partnership.pdf',
    documentType: 'Non-Disclosure Agreement',
    pages: 5,
    uploadedAt: new Date('2024-01-16T14:20:00'),
    overallScore: 85,
    overallRisk: 'Low',
    confidence: 97,
    clauses: [
        {
            id: 'nda-clause-1',
            title: 'Definition of Confidential Information',
            category: 'Confidentiality',
            originalText: `For purposes of this Agreement, "Confidential Information" shall mean any and all non-public information, including but not limited to trade secrets, technical data, know-how, research, product plans, services, customers, markets, software, developments, inventions, processes, formulas, technology, designs, drawings, engineering, hardware configuration, marketing, finances, or other business information.`,
            plainEnglish: 'Confidential information means any private company information - technical stuff, business secrets, customer data, financial info, etc.',
            summary: 'Comprehensive definition of confidential information covering all major categories.',
            risk: 'Low',
            riskReasons: ['Broad and inclusive definition', 'Covers both technical and business information', 'Includes trade secrets'],
            businessImpact: 'Strong protection for all proprietary information.',
            recommendation: 'Well-drafted. Consider adding specific examples relevant to the business relationship.',
            referencedLaws: ['Indian Contract Act, 1872 - Section 27', 'Trade Secrets Act concepts'],
            pageNumber: 1
        },
        {
            id: 'nda-clause-2',
            title: 'Obligations of Receiving Party',
            category: 'Confidentiality',
            originalText: `The Receiving Party agrees to: (a) hold the Confidential Information in strict confidence; (b) not disclose the Confidential Information to any third parties without prior written consent; (c) use the Confidential Information solely for the purpose of evaluating or engaging in a business relationship with the Disclosing Party; (d) protect the Confidential Information using the same degree of care used to protect its own confidential information, but no less than reasonable care.`,
            plainEnglish: 'You must keep our secrets private, only use them for business purposes with us, and protect them as well as you protect your own secrets.',
            summary: 'Standard confidentiality obligations with reasonable care standard.',
            risk: 'Low',
            riskReasons: ['Reasonable care standard is appropriate', 'Clear purpose limitation', 'Requires written consent for disclosure'],
            businessImpact: 'Provides clear guidelines for handling confidential information.',
            recommendation: 'Consider adding specific security requirements (encryption, access controls) for digital information.',
            referencedLaws: ['Indian Contract Act, 1872 - Sections 27, 55'],
            pageNumber: 2
        },
        {
            id: 'nda-clause-3',
            title: 'Term and Termination',
            category: 'General',
            originalText: `This Agreement shall remain in effect for a period of three (3) years from the Effective Date. The confidentiality obligations shall survive termination for a period of two (2) years.`,
            plainEnglish: 'This agreement lasts 3 years, but you must keep secrets for 2 more years after it ends.',
            summary: '3-year agreement with 2-year post-termination confidentiality survival.',
            risk: 'Low',
            riskReasons: ['Industry standard term', 'Adequate survival period for trade secrets'],
            businessImpact: 'Reasonable duration for protecting business discussions.',
            recommendation: 'Consider extending confidentiality obligations for trade secrets indefinitely (as they don\'t lose value).',
            suggestedRewrite: `Confidentiality obligations regarding Trade Secrets shall survive indefinitely. Other Confidential Information shall be protected for 3 years following termination. General proprietary information shall be protected for 2 years following termination.`,
            referencedLaws: ['Indian Contract Act, 1872'],
            pageNumber: 4
        }
    ],
    missingClauses: [
        {
            title: 'Non-Compete During Discussions',
            importance: 'Medium',
            reason: 'While confidentiality is covered, there\'s no restriction on the receiving party approaching employees or business partners during the NDA period.',
            recommendedText: `During the term of this Agreement, the Receiving Party agrees not to directly solicit or hire employees of the Disclosing Party who were introduced or became known through the disclosure, without prior written consent.`,
            category: 'Non-Solicitation'
        },
        {
            title: 'Return or Destruction of Information',
            importance: 'High',
            reason: 'When the relationship ends, there should be clear obligations to return or destroy confidential information.',
            recommendedText: `Upon termination or request, the Receiving Party shall promptly return or destroy all Confidential Information, including copies. Upon request, certify destruction in writing. This obligation does not apply to information required to be retained by law or legitimate backup systems.`,
            category: 'Confidentiality'
        }
    ],
    risks: [
        {
            category: 'Legal Risk',
            risk: 'Low',
            title: 'Missing return of information clause',
            description: 'No explicit obligation to return or destroy confidential information upon termination.',
            businessImpact: 'Confidential information may continue to exist in receiving party\'s systems indefinitely.',
            recommendation: 'Add clause requiring return or destruction of confidential information.'
        }
    ],
    recommendations: [
        {
            id: 'nda-rec-1',
            priority: 'High',
            title: 'Add return/destruction clause',
            description: 'Include explicit obligations for returning or destroying confidential information upon termination.',
            estimatedImpact: 'Ensures clean break at end of relationship'
        },
        {
            id: 'nda-rec-2',
            priority: 'Medium',
            title: 'Add non-solicitation provision',
            description: 'Consider adding non-solicitation of employees during the NDA term.',
            estimatedImpact: 'Prevents poaching during discussions'
        }
    ],
    comparedTo: {
        industryStandard: 82,
        companyStandard: 80
    },
    executiveSummary: `This Mutual NDA for a technology partnership scores 85/100, indicating a well-drafted agreement with comprehensive confidentiality coverage. The document includes appropriate definitions, clear obligations, and reasonable timeframes.

The NDA demonstrates strong legal fundamentals suitable for Indian business relationships. Key strengths include broad confidential information definitions and clear purpose limitations. Minor improvements recommended include adding return/destruction obligations and considering indefinite protection for trade secrets.

Overall, this NDA provides solid protection for initial business discussions and can proceed with minor enhancements.`
};

// Service Agreement Review Mock Data
export const SAMPLE_SERVICE_REVIEW: ContractReview = {
    id: 'review-svc-001',
    documentName: 'IT Services Agreement - Enterprise.pdf',
    documentType: 'Service Agreement',
    pages: 25,
    uploadedAt: new Date('2024-01-17T09:15:00'),
    overallScore: 68,
    overallRisk: 'High',
    confidence: 91,
    clauses: [
        {
            id: 'svc-clause-1',
            title: 'Scope of Services',
            category: 'Service Terms',
            originalText: `The Service Provider shall provide the services as described in Schedule A attached hereto ("Services"). The Client acknowledges that Schedule A defines the complete scope of Services and no additional services shall be provided unless a Change Request is approved in writing by both parties.`,
            plainEnglish: 'You only get the services listed in Schedule A. Anything else costs extra and needs written approval.',
            summary: 'Fixed scope with change request process.',
            risk: 'Medium',
            riskReasons: [
                'Schedule A may not capture all requirements',
                'Change request process may be slow',
                'No provision for reasonable scope changes'
            ],
            businessImpact: 'Client may face additional costs for necessary changes.',
            recommendation: 'Include a provision for reasonable scope adjustments within defined limits without requiring full change request process.',
            suggestedRewrite: `The Service Provider shall provide the Services as described in Schedule A. Minor scope adjustments (up to 10% of total effort) may be accommodated without formal Change Request. Material changes require written Change Request approval within 5 business days.`,
            referencedLaws: ['Indian Contract Act, 1872 - Section 46'],
            pageNumber: 3
        },
        {
            id: 'svc-clause-2',
            title: 'Payment Terms',
            category: 'Financial',
            originalText: `Client shall pay all invoices within 15 days of receipt. Late payments shall accrue interest at 12% per annum. Service Provider reserves the right to suspend services if payment is overdue by more than 30 days.`,
            plainEnglish: 'Pay within 15 days or we charge you 12% yearly interest. Don\'t pay for 30 days and we stop working.',
            summary: 'Standard payment terms with 15-day deadline and suspension rights.',
            risk: 'Low',
            riskReasons: ['Reasonable payment terms', 'Clear consequences for non-payment', 'Standard interest rate'],
            businessImpact: 'Service provider protected against non-payment.',
            recommendation: 'Consider adding milestone-based payments tied to deliverables for large projects.',
            referencedLaws: ['Indian Contract Act, 1872 - Section 55', 'Interest Act if applicable'],
            pageNumber: 8
        },
        {
            id: 'svc-clause-3',
            title: 'Limitation of Liability',
            category: 'Liability',
            originalText: `IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES. SERVICE PROVIDER'S TOTAL LIABILITY SHALL NOT EXCEED THE FEES PAID IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM.`,
            plainEnglish: 'Neither side pays for indirect damages (like lost profits). The most the service provider owes is what you paid in the last year.',
            summary: 'Cap on liability at 12 months fees with exclusion of consequential damages.',
            risk: 'High',
            riskReasons: [
                'Liability cap may be too low for enterprise implementations',
                'No carve-out for gross negligence or willful misconduct',
                'Indemnification for third-party IP claims often excluded'
            ],
            businessImpact: 'Client may not recover full losses if the service provider\'s failure causes major damage.',
            recommendation: 'Negotiate higher liability cap for critical implementations. Add carve-outs for data breach, gross negligence, and willful misconduct. Consider separate IP indemnification provision.',
            suggestedRewrite: `Total liability capped at fees paid in 24 months, except for: (i) breach of confidentiality (uncapped), (ii) gross negligence or willful misconduct (uncapped), (iii) IP infringement (uncapped), (iv) data breach (2x annual fees). Consequential damages excluded except for data breach scenarios.`,
            referencedLaws: ['Indian Contract Act, 1872 - Sections 73, 74', 'Consumer Protection Act, 2019'],
            pageNumber: 15
        },
        {
            id: 'svc-clause-4',
            title: 'Service Level Agreement',
            category: 'Service Terms',
            originalText: `Service Provider guarantees 99% uptime availability, excluding scheduled maintenance. For each 1% below target, Client shall receive a credit of 2% of monthly fees, capped at 10% of monthly fees.`,
            plainEnglish: 'We promise 99% uptime. If we fall short, you get a small refund (max 10% of monthly fees).',
            summary: 'SLA with 99% uptime target and limited credits.',
            risk: 'Medium',
            riskReasons: [
                'Credit cap of 10% is low compared to potential losses',
                'No automatic termination right for chronic downtime',
                'Maintenance window not defined'
            ],
            businessImpact: 'Client may experience significant downtime with minimal recourse.',
            recommendation: 'Negotiate higher credit caps (25-50%) and add automatic termination right if SLA is breached for consecutive months.',
            suggestedRewrite: `Service Provider guarantees 99.5% uptime. Credits: 1-2% downtime = 5% credit, 2-5% downtime = 15% credit, >5% downtime = 30% credit plus right to terminate without penalty. Scheduled maintenance: max 4 hours/month, announced 72 hours in advance, typically on weekends.`,
            referencedLaws: ['Consumer Protection Act, 2019 - Service standards'],
            pageNumber: 10
        }
    ],
    missingClauses: [
        {
            title: 'Data Protection and Portability',
            importance: 'Critical',
            reason: 'Under DPDP Act, 2023 and general best practices, the client owns their data and must be able to retrieve it at any time and especially upon termination.',
            recommendedText: `Client owns all data. Service Provider shall: (i) maintain data in industry-standard encrypted format, (ii) provide monthly data backup, (iii) enable full data export in standard formats within 48 hours of request, (iv) complete data deletion within 30 days of termination with certification.`,
            category: 'Data Protection'
        },
        {
            title: 'Business Continuity and Disaster Recovery',
            importance: 'High',
            reason: 'Critical services need documented recovery procedures. A major outage without DR plans can cost lakhs per day.',
            recommendedText: `Service Provider shall maintain: (i) documented disaster recovery plan tested annually, (ii) RTO of 4 hours, RPO of 1 hour, (iii) redundant infrastructure in geographically separate location, (iv) annual DR test reports provided to Client.`,
            category: 'Service Terms'
        },
        {
            title: 'Cyber Insurance and Security Certifications',
            importance: 'High',
            reason: 'Enterprise clients need verification of security posture and assurance that service providers carry adequate insurance.',
            recommendedText: `Service Provider shall: (i) maintain cyber liability insurance of ₹[X] crores, (ii) hold ISO 27001 certification, (iii) conduct annual penetration testing by approved vendor, (iv) provide SOC 2 Type II report upon request.`,
            category: 'Security'
        },
        {
            title: 'Exit Management',
            importance: 'High',
            reason: 'Without clear exit procedures, transitioning to a new provider or in-house team can be chaotic and risky.',
            recommendedText: `Upon notice of termination: (i) 90-day transition period, (ii) Service Provider cooperates with new vendor, (iii) provides complete documentation and data export, (iv) offers transition support at discounted rates, (v) pricing locked during exit period.`,
            category: 'Exit Terms'
        }
    ],
    risks: [
        {
            category: 'Financial Risk',
            risk: 'High',
            title: 'Liability cap too restrictive',
            description: '12-month fee cap may not cover actual losses in enterprise implementations where failures can cause crores in damages.',
            businessImpact: 'Client bears significant unquantified risk.',
            recommendation: 'Negotiate higher cap (24-36 months) with carve-outs for specific high-risk scenarios.'
        },
        {
            category: 'Operational Risk',
            risk: 'High',
            title: 'SLA credits inadequate',
            description: 'Maximum 10% monthly credit does not adequately compensate for service outages.',
            businessImpact: 'Client may experience significant business disruption with minimal remedy.',
            recommendation: 'Negotiate higher credit caps and add termination rights for chronic SLA failures.'
        },
        {
            category: 'Compliance Risk',
            risk: 'Critical',
            title: 'Missing data protection clause',
            description: 'No explicit data ownership, portability, or deletion provisions. Potential violation of DPDP Act, 2023.',
            businessImpact: 'Client may lose access to critical business data. Service provider may face regulatory penalties.',
            recommendation: 'Add comprehensive data protection clause immediately before signing.'
        },
        {
            category: 'Strategic Risk',
            risk: 'Medium',
            title: 'No exit management provisions',
            description: 'Lack of transition assistance provisions creates risk during provider changes.',
            businessImpact: 'Difficult and costly transitions to new service providers.',
            recommendation: 'Negotiate standard exit management provisions.'
        }
    ],
    recommendations: [
        {
            id: 'svc-rec-1',
            priority: 'Critical',
            title: 'Add data protection clause',
            description: 'Comprehensive data ownership, portability, and deletion provisions required before signing.',
            estimatedImpact: 'Ensures DPDP Act compliance, protects business data'
        },
        {
            id: 'svc-rec-2',
            priority: 'High',
            title: 'Increase liability cap',
            description: 'Negotiate higher liability cap (24-36 months fees) with carve-outs for gross negligence and data breach.',
            clauseId: 'svc-clause-3',
            estimatedImpact: 'Better risk allocation for enterprise implementation'
        },
        {
            id: 'svc-rec-3',
            priority: 'High',
            title: 'Enhance SLA terms',
            description: 'Increase credit caps to 25-50% and add termination rights for chronic downtime.',
            clauseId: 'svc-clause-4',
            estimatedImpact: 'Meaningful remedy for service failures'
        },
        {
            id: 'svc-rec-4',
            priority: 'High',
            title: 'Add exit management',
            description: 'Comprehensive exit provisions including transition assistance and data portability.',
            estimatedImpact: 'Smooth transition if relationship ends'
        }
    ],
    comparedTo: {
        industryStandard: 75,
        companyStandard: 70
    },
    executiveSummary: `This IT Services Agreement scores 68/100 with HIGH risk rating. While the agreement covers basic commercial terms, it has significant gaps in risk protection, particularly around data ownership, liability limitations, and exit management.

Critical issues requiring immediate attention:
1. Missing data protection provisions (DPDP Act compliance)
2. Liability cap potentially too restrictive for enterprise implementations
3. SLA credits inadequate for business impact of outages
4. No exit management provisions

The Service Provider has clearly drafted this from a vendor perspective with favorable terms. The Client should negotiate substantial improvements before signing, particularly around data rights, liability carve-outs, and service credits.

We recommend not signing without addressing the Critical and High priority items. The current terms expose the Client to significant unmitigated risk.`
};

// Recent reviews mock data
export const RECENT_REVIEWS: ContractReview[] = [
    SAMPLE_EMPLOYMENT_REVIEW,
    SAMPLE_NDA_REVIEW,
    SAMPLE_SERVICE_REVIEW
];

// Contract type configurations
export const CONTRACT_TYPES = [
    {
        id: 'employment',
        name: 'Employment Agreement',
        description: 'Contracts of employment for full-time, part-time, or contractual employees',
        icon: 'Briefcase',
        commonClauses: ['Confidentiality', 'Non-Compete', 'IP Assignment', 'Termination', 'Leave Policy', 'Statutory Compliance'],
        indianLaws: ['Companies Act 2013', 'Industrial Employment Act 1946', 'Shops & Establishments Act', 'PF/ESI Acts', 'Gratuity Act']
    },
    {
        id: 'nda',
        name: 'Non-Disclosure Agreement',
        description: 'Mutual or one-way confidentiality agreements for business discussions',
        icon: 'Lock',
        commonClauses: ['Definition of Confidential Information', 'Obligations', 'Exclusions', 'Term', 'Survival'],
        indianLaws: ['Indian Contract Act 1872', 'Trade Secrets concepts']
    },
    {
        id: 'vendor',
        name: 'Vendor/Supplier Agreement',
        description: 'Agreements with vendors for procurement of goods or services',
        icon: 'Truck',
        commonClauses: ['Scope', 'Pricing', 'Delivery', 'Warranties', 'Indemnification', 'Termination'],
        indianLaws: ['Sale of Goods Act 1930', 'Consumer Protection Act 2019']
    },
    {
        id: 'service',
        name: 'Service Agreement',
        description: 'Agreements for ongoing service delivery, often with SLAs',
        icon: 'Settings',
        commonClauses: ['Scope of Services', 'SLA', 'Payment Terms', 'Liability', 'Data Protection', 'Exit Terms'],
        indianLaws: ['Indian Contract Act 1872', 'DPDP Act 2023', 'Consumer Protection Act 2019']
    },
    {
        id: 'saas',
        name: 'SaaS Agreement',
        description: 'Software-as-a-Service subscription agreements',
        icon: 'Cloud',
        commonClauses: ['Subscription Terms', 'Usage Limits', 'SLA', 'Data Rights', 'Security', 'Termination'],
        indianLaws: ['IT Act 2000', 'DPDP Act 2023']
    },
    {
        id: 'partnership',
        name: 'Partnership Agreement',
        description: 'Agreements between business partners defining roles and profit sharing',
        icon: 'Users',
        commonClauses: ['Capital Contribution', 'Profit Sharing', 'Management', 'Decision Making', 'Dissolution'],
        indianLaws: ['Partnership Act 1932', 'Companies Act 2013']
    },
    {
        id: 'shareholder',
        name: 'Shareholder Agreement',
        description: 'Agreements among company shareholders defining rights and obligations',
        icon: 'FileText',
        commonClauses: ['Shareholding', 'Voting Rights', 'Dividend Policy', 'Transfer Restrictions', 'Drag Along', 'Tag Along'],
        indianLaws: ['Companies Act 2013', 'SEBI Regulations']
    },
    {
        id: 'loan',
        name: 'Loan Agreement',
        description: 'Agreements for lending money with terms for repayment',
        icon: 'Rupee',
        commonClauses: ['Principal Amount', 'Interest Rate', 'Repayment Schedule', 'Security', 'Covenants', 'Default'],
        indianLaws: ['Indian Contract Act 1872', 'RBI Guidelines', 'Interest Act']
    },
    {
        id: 'lease',
        name: 'Lease Agreement',
        description: 'Agreements for renting property or equipment',
        icon: 'Home',
        commonClauses: ['Rent', 'Security Deposit', 'Term', 'Maintenance', 'Termination', 'Subletting'],
        indianLaws: ['Rent Control Act', 'Transfer of Property Act 1882']
    },
    {
        id: 'consulting',
        name: 'Consulting Agreement',
        description: 'Agreements with consultants or advisors for professional services',
        icon: 'MessageSquare',
        commonClauses: ['Scope of Work', 'Fees', 'Independence', 'Confidentiality', 'Deliverables', 'Term'],
        indianLaws: ['Indian Contract Act 1872', 'Service Tax regulations']
    }
];

// Risk category configurations
export const RISK_CATEGORIES = [
    { id: 'financial', name: 'Financial Risk', color: '#EF4444', description: 'Risks related to money, payments, and financial exposure' },
    { id: 'legal', name: 'Legal Risk', color: '#F97316', description: 'Risks related to legal enforceability and compliance' },
    { id: 'operational', name: 'Operational Risk', color: '#EAB308', description: 'Risks affecting day-to-day business operations' },
    { id: 'compliance', name: 'Compliance Risk', color: '#84CC16', description: 'Risks related to regulatory and statutory compliance' },
    { id: 'privacy', name: 'Privacy Risk', color: '#22C55E', description: 'Risks related to data protection and privacy' },
    { id: 'employment', name: 'Employment Risk', color: '#14B8A6', description: 'Risks related to employment terms and labor law' },
    { id: 'ip', name: 'IP Risk', color: '#06B6D4', description: 'Risks related to intellectual property' },
    { id: 'litigation', name: 'Litigation Risk', color: '#8B5CF6', description: 'Risks related to potential lawsuits and disputes' }
];

// Risk level configuration
export const RISK_LEVELS = {
    Critical: { color: '#DC2626', bgColor: '#FEE2E2', description: 'Immediate action required', score: 0 - 25 },
    High: { color: '#EA580C', bgColor: '#FFEDD5', description: 'Significant concerns, address soon', score: 26 - 50 },
    Medium: { color: '#CA8A04', bgColor: '#FEF9C3', description: 'Moderate concerns, consider addressing', score: 51 - 75 },
    Low: { color: '#16A34A', bgColor: '#DCFCE7', description: 'Minimal concerns, standard terms acceptable', score: 76 - 100 }
};

// Industry standards benchmark
export const INDUSTRY_BENCHMARKS = {
    employment: {
        overallScore: 75,
        clauseCount: 12,
        missingClauseThreshold: 5,
        riskThreshold: { critical: 0, high: 2, medium: 5 }
    },
    nda: {
        overallScore: 80,
        clauseCount: 8,
        missingClauseThreshold: 3,
        riskThreshold: { critical: 0, high: 1, medium: 3 }
    },
    vendor: {
        overallScore: 72,
        clauseCount: 15,
        missingClauseThreshold: 5,
        riskThreshold: { critical: 0, high: 2, medium: 5 }
    },
    service: {
        overallScore: 70,
        clauseCount: 18,
        missingClauseThreshold: 6,
        riskThreshold: { critical: 0, high: 3, medium: 6 }
    }
};
