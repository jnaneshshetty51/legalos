// ============================================================================
// LEGAL RESEARCH - Mock Legal Database for Indian Laws
// ============================================================================

import type { LucideIcon } from "lucide-react";
import { Scale, BookOpen, FileText, Gavel, Users, Briefcase, Shield, Truck, CreditCard, Building, GraduationCap, Heart } from "lucide-react";

// ============================================================================
// TYPES
// ============================================================================

export interface LegalTopic {
    id: string;
    name: string;
    icon: LucideIcon;
    description: string;
    acts: string[];
    popularSections: string[];
}

export interface LegalSection {
    section: string;
    act: string;
    title: string;
    content: string;
    plainEnglish: string;
    example?: string;
    businessImpact?: string;
    actionItems?: string[];
    relatedSections?: string[];
    cases?: LegalCase[];
}

export interface LegalCase {
    title: string;
    citation: string;
    year: string;
    court: string;
    summary: string;
    relevance: string;
}

export interface ResearchResponse {
    summary: string;
    relevantLaw: string;
    explanation: string;
    example?: string;
    businessImpact?: string;
    actionItems?: string[];
    relatedSections?: string[];
    cases?: LegalCase[];
    confidence: "high" | "medium" | "low";
    sources: string[];
}

// ============================================================================
// LEGAL TOPICS DATABASE
// ============================================================================

export const LEGAL_TOPICS: LegalTopic[] = [
    {
        id: "companies-act",
        name: "Companies Act 2013",
        icon: Building,
        description: "Corporate governance, board meetings, director appointments, shareholders",
        acts: ["Companies Act 2013", "Companies (Specification of Definitions) Rules 2014"],
        popularSections: ["Section 149 - Board composition", "Section 177 - Audit Committee", "Section 188 - Related party transactions", "Section 173 - Board meetings"]
    },
    {
        id: "gst",
        name: "GST Act",
        icon: CreditCard,
        description: "Goods and Services Tax registration, returns, input tax credit, e-invoicing",
        acts: ["CGST Act 2017", "IGST Act 2017", "UTGST Act 2017", "GST (Rate) Act 2017"],
        popularSections: ["Section 16 - Input tax credit", "Section 17 - Blocked credits", "Section 39 - Returns", "Section 73 - Determination of tax"]
    },
    {
        id: "income-tax",
        name: "Income Tax Act",
        icon: FileText,
        description: "TDS rates, corporate tax, deductions, form 16, professional tax",
        acts: ["Income Tax Act 1961", "Income Tax Rules 1962"],
        popularSections: ["Section 192 - TDS on salary", "Section 194J - TDS on professional", "Section 80C - Deductions", "Section 194C - TDS on contractor"]
    },
    {
        id: "labour",
        name: "Labour Laws",
        icon: Users,
        description: "PF, ESI, gratuity, bonus, factories act, shops and establishments",
        acts: ["EPF Act 1952", "ESI Act 1948", "Payment of Gratuity Act 1972", "Payment of Bonus Act 1965", "Factories Act 1948"],
        popularSections: ["PF contributions", "ESI eligibility", "Gratuity calculation", "Bonus computation", "Leave encashment"]
    },
    {
        id: "contract-act",
        name: "Contract Act 1872",
        icon: FileText,
        description: "Contract formation, breach of contract, indemnity, guarantee",
        acts: ["Indian Contract Act 1872"],
        popularSections: ["Section 10 - Valid agreements", "Section 73 - Compensation for breach", "Section 124 - Contract of indemnity", "Section 126 - Guarantee"]
    },
    {
        id: "it-act",
        name: "IT Act 2000",
        icon: Briefcase,
        description: "Digital signatures, cyber laws, data protection, IT compliance",
        acts: ["Information Technology Act 2000", "IT (Amendment) Act 2008"],
        popularSections: ["Section 43 - Data protection", "Section 72A - Privacy violation", "Section 66 - Cyber crimes", "Section 6A - Digital signature"]
    },
    {
        id: "sebi",
        name: "SEBI Regulations",
        icon: Shield,
        description: "Capital markets, shareholder rights, insider trading, LODR",
        acts: ["SEBI Act 1992", "LODR Regulations 2015", "PIT Regulations 2015"],
        popularSections: ["LODR - Listing obligations", "PIT - Insider trading", "SAST - Substantial acquisition", "SBEB - Employee stock options"]
    },
    {
        id: "rbi-fema",
        name: "RBI FEMA",
        icon: Building,
        description: "Foreign exchange, inbound investment, overseas transactions",
        acts: ["FEMA 1999", "FEMA (Current Account) Rules", "FEMA (Transfer) Rules"],
        popularSections: ["FCNR accounts", "LRS - Liberalised Remittance", "ECB - External commercial borrowing", "FDI norms"]
    },
    {
        id: "startup",
        name: "Startup India",
        icon: GraduationCap,
        description: "Startup registration, tax benefits, seed fund, SIDBI",
        acts: ["Startup India Action Plan", "DPIIT Notifications"],
        popularSections: ["Startup recognition", "Tax exemption 80IAC", "Angel tax", "Fund of funds"]
    },
    {
        id: "state-laws",
        name: "State-specific",
        icon: MapPin,
        description: "Karnataka, Maharashtra, Delhi shop acts, state-specific compliance",
        acts: ["Karnataka Shops Act 1961", "Maharashtra Shops Act", "Delhi Shops Act"],
        popularSections: ["Shop timings", "Holiday lists", "Employment conditions", "Health and safety"]
    }
];

// Import MapPin for state laws
import { MapPin } from "lucide-react";

// ============================================================================
// MOCK LEGAL DATABASE - Key sections for each topic
// ============================================================================

interface LegalEntry {
    keywords: string[];
    response: Omit<ResearchResponse, "confidence" | "sources">;
}

// Comprehensive mock database
const LEGAL_DATABASE: Record<string, LegalEntry[]> = {
    // GST Section 73
    "gst-section-73": [{
        keywords: ["section 73", "gst 73", "determination of tax", "tax not paid", "short paid", "erroneously refunded", "recovery of tax"],
        response: {
            summary: "Section 73 of CGST Act empowers officers to determine tax not paid or short paid or erroneously refunded.",
            relevantLaw: "Section 73, Central Goods and Services Tax Act, 2017",
            explanation: "When a taxable person has not paid tax or has paid less than required, or claimed excess refund, the proper officer can determine the amount of tax due. This is a show cause notice procedure before recovery.",
            example: "If a vendor fails to pass on input tax credit to you but collects GST, Section 73 can be invoked to recover the short-paid amount from them.",
            businessImpact: "Penalty of 10% of tax amount (minimum ₹10,000) plus interest at 18% p.a. from due date. If willful evasion or fraud, penalty can go up to 100% of tax.",
            actionItems: [
                "Ensure timely tax payment before due dates",
                "Maintain proper invoices and reconciliation records",
                "Reconcile GSTR-1 with GSTR-3B monthly",
                "File returns on time to avoid interest on delayed payment"
            ],
            relatedSections: ["Section 74 - Willful misrepresentation/fraud", "Section 75 - General provisions for determination", "Section 76 - Tax collected but not paid", "Section 78 - Confiscation"],
            cases: [{
                title: "Commissioner vs. M/s Filco Trade Centre Pvt. Ltd.",
                citation: "2020 (38) GSTN 288 (SC)",
                year: "2020",
                court: "Supreme Court of India",
                summary: "Clarified that penalty under Section 73 is mandatory but can be reduced based on genuine circumstances.",
                relevance: "Guides penalty computation for Section 73 notices"
            }]
        }
    }],

    // GST Input Tax Credit
    "gst-input-tax-credit": [{
        keywords: ["input tax credit", "itc", "input credit", "blocked credit", "gst credit", "cgst credit"],
        response: {
            summary: "Section 16 of CGST Act allows registered persons to claim input tax credit on inputs, input services and capital goods.",
            relevantLaw: "Section 16 & 17, Central Goods and Services Tax Act, 2017",
            explanation: "ITC can be claimed if: (1) you are registered, (2) goods/services received, (3) supplier filed return, (4) tax paid by supplier, (5) invoices match GSTR-2A. Blocked credits under Section 17(5) include motor vehicles, foods/drinks, membership of clubs, travel benefits.",
            example: "A software company can claim ITC on laptops (capital goods), software subscriptions (input services), and office supplies used in business.",
            businessImpact: "Proper ITC management can reduce effective GST rate by 8-12%. Blocked credits increase cost of procurement. ITC on motor vehicles is blocked unless used for further supply or training.",
            actionItems: [
                "Verify supplier GSTIN and filing status before claiming ITC",
                "Match invoices with GSTR-2A within due dates",
                "Maintain proper documentation for blocked credits",
                "Review reversal of ITC under reverse charge"
            ],
            relatedSections: ["Section 16 - Eligibility of ITC", "Section 17 - Apportionment and blocked credits", "Section 38 - Communication and rectification"],
            cases: [{
                title: "Eicher Motors Ltd. vs. UOI",
                citation: "2019 (23) GSTN 481 (SC)",
                year: "2019",
                court: "Supreme Court of India",
                summary: "Clarified that ITC cannot be claimed on invoices that have not been uploaded by the supplier.",
                relevance: "Critical for ITC claim procedures"
            }]
        }
    }],

    // PF Contributions
    "pf-contribution": [{
        keywords: ["pf contribution", "provident fund", "epf", "employee provident fund", "pf rate", "pf deduction"],
        response: {
            summary: "EPF contribution rate is 12% of wages (basic + dearness allowance) for both employer and employee, subject to wage ceiling of ₹15,000.",
            relevantLaw: "Employee's Provident Funds & Miscellaneous Provisions Act, 1952",
            explanation: "Both employer and employee contribute 12% of wages (capped at ₹15,000 basic). Employer's share includes: 3.67% to EPF, 8.33% to EPS (pension), 0.5% to EDLI, 0.85% to administrative charges. Employee's full 12% goes to EPF. Girls/women employees get 3 years reduced rate (8% employer) under Budget 2019.",
            example: "For employee with ₹25,000 basic DA: Employee PF = ₹1,800 (12% of 15,000 cap), Employer EPF = ₹551 (3.67% of 15,000), Employer EPS = ₹1,250 (8.33% of 15,000).",
            businessImpact: "Total employer contribution ~13.35% (including admin charges). For employees earning above ₹15,000 basic, contributions still calculated on capped wage. Compliance includes monthly ECR filing and deposit by 15th of next month.",
            actionItems: [
                "Register as EPF employer within 30 days of employing 20+ persons",
                "Ensure wages include all allowances for PF calculation",
                "File monthly ECR by 15th of following month",
                "Issue UAN to all employees and ensure KYC completion"
            ],
            relatedSections: ["Section 2(f) - Definition of wages", "Section 6 - Contribution rates", "Section 7 - Mode of payment", "Section 14 - Inspectors"],
            cases: [{
                title: "Bridge & Roof Co. vs. Union of India",
                citation: "AIR 1963 SC 1474",
                year: "1963",
                court: "Supreme Court of India",
                summary: "Clarified that allowances forming part of 'wages' must be included for PF contribution.",
                relevance: "Determines PF contribution base"
            }]
        }
    }],

    // Gratuity
    "gratuity": [{
        keywords: ["gratuity", "payment of gratuity", "gratuity act", "gratuity calculation", "terminal benefits"],
        response: {
            summary: "Payment of Gratuity Act 1972 mandates employers to pay gratuity to employees who have completed 5 years of continuous service, calculated at 15 days wages for each completed year of service.",
            relevantLaw: "Payment of Gratuity Act, 1972",
            explanation: "Gratuity = (Last drawn wages × 15/26) × Number of completed years of service. Wages include basic + dearness allowance + commission. Maximum gratuity ceiling is ₹20 lakhs (increased from ₹10 lakhs in 2022). Employees in factories, mines, oil fields, plantations, ports, railways, shops & establishments with 10+ employees are covered.",
            example: "Employee with 8 years service, last drawn wages (basic+DA) = ₹40,000: Gratuity = (40,000 × 15/26) × 8 = ₹1,84,615. However capped at ₹20 lakhs.",
            businessImpact: "Provision required in books for gratuity liability. For companies with 10+ employees, Act is mandatory. Tax exemption up to ₹20 lakhs under Section 10(10) of IT Act. Companies should maintain actuarial valuation for funded schemes.",
            actionItems: [
                "Calculate gratuity liability and make provisions",
                "Obtain nomination from employees on joining",
                "Display abstract of Act in prominent place",
                "Pay gratuity within 30 days of becoming due"
            ],
            relatedSections: ["Section 4 - Controlling authority", "Section 7 - Recovery of gratuity", "Section 14 - Penalties", "Section 2A - Continuous service"],
            cases: [{
                title: "Indian Railway Catering and Tourism Corp vs. Basanti Devi",
                citation: "(2022) 11 SCC 161",
                year: "2022",
                court: "Supreme Court of India",
                summary: "Clarified that the ceiling of ₹20 lakhs applies to each employment and not per employer.",
                relevance: "Maximum gratuity computation"
            }]
        }
    }],

    // Employment Probation
    "employment-probation": [{
        keywords: ["probation", "terminate during probation", "probation period", "confirmation", "terminate employee"],
        response: {
            summary: "Under Indian law, an employee can be terminated during probation without notice if performance is unsatisfactory, but proper documentation and opportunity to improve is recommended.",
            relevantLaw: "Industrial Employment (Standing Orders) Act 1946; Model Standing Orders; Shops & Establishments Act",
            explanation: "Most states require 24 hours to 7 days notice for termination during probation (or wages in lieu). Karnataka requires 24 hours notice. For confirmed employees, notice period equals probation or as per employment contract (typically 30-90 days). Termination must not be discriminatory or violate Section 11 of the Equal Remuneration Act.",
            example: "In Karnataka, if you want to terminate a probationer: Give 24 hours notice in writing stating reasons. No retrenchment compensation required. For confirmed employees, 30 days notice (or as per contract) is required.",
            businessImpact: "Improper termination during probation can lead to claims of wrongful dismissal. Maintain proper documentation of performance issues. Consider probation extension rather than termination if there's potential.",
            actionItems: [
                "Define probation period in appointment letter (typically 3-6 months)",
                "Set clear KRA/KPIs at start of employment",
                "Document performance issues with dates",
                "Follow show cause notice + domestic enquiry for misconduct"
            ],
            relatedSections: ["Standing Orders - Certification", "Section 9A - Notice of termination", "Section 11 - Anti-discrimination", "ID Act - Unfair labour practice"],
            cases: [{
                title: "State of Bombay vs. Parameshwari",
                citation: "AIR 1954 SC 22",
                year: "1954",
                court: "Supreme Court of India",
                summary: "Established that probationer can be terminated for unsuitability without formal inquiry.",
                relevance: "Basis for terminating probationers"
            }]
        }
    }],

    // Notice Period
    "notice-period": [{
        keywords: ["notice period", "termination notice", "resignation", "serve notice", "buyout notice"],
        response: {
            summary: "Notice period for termination in India varies by state and contract - typically 30 days to 3 months for confirmed employees. Resignation requires serving full notice period or paying notice pay.",
            relevantLaw: "Employment contracts; Shops & Establishments Acts (state-specific); Model Standing Orders",
            explanation: "For confirmed employees: Minimum notice as per contract (30-90 days common). If no contract: 30 days implied. For employers: Most states mandate notice period equal to employee's notice or wages in lieu. Karnataka Shops Act requires notice proportionate to notice period employee would give. Senior executives typically have 90 days to 6 months notice.",
            example: "An employee in Karnataka with 2 years experience, no contract provision: Karnataka Act implies reasonable notice of 4-8 weeks. For senior manager with 90-day notice in contract: Must serve 90 days or pay 90 days salary as notice buyout.",
            businessImpact: "Notice period protects both parties. Employer can require employee to work notice or accept buyout. Employee can be made to serve notice period to complete handover. Gardens leave (paid leave during notice) is increasingly common for senior roles.",
            actionItems: [
                "Specify notice period in appointment letter",
                "Define notice buyout clause (typically salary in lieu)",
                "For senior roles, consider gradation (longer notice for higher roles)",
                "Document handover process during notice period"
            ],
            relatedSections: ["Karnataka Shops Act Section 31", "Maharashtra Shops Act Section 35", "Model Standing Orders - Termination"],
            cases: [{
                title: "Maharashtra State Road Transport Corp vs. Sasikala",
                citation: "2006 (3) SCC 531",
                year: "2006",
                court: "Supreme Court of India",
                summary: "Held that employer can enforce notice period or accept pay in lieu.",
                relevance: "Notice period enforcement"
            }]
        }
    }],

    // Maternity Benefit
    "maternity-benefit": [{
        keywords: ["maternity leave", "maternity benefit", "pregnancy", "abortive miscarriage", "maternity act"],
        response: {
            summary: "Maternity Benefit Act 1961 provides 26 weeks paid leave for first two children (12 weeks for third child), with additional provisions for miscarriage, tubectomy, and adoption.",
            relevantLaw: "Maternity Benefit Act, 1961 (as amended by Maternity Benefit (Amendment) Act 2017)",
            explanation: "Eligibility: Woman who has worked for 80 days in preceding 12 months. Leave entitlement: 26 weeks (15 weeks before + 11 weeks after delivery) for first two children; 12 weeks (6 weeks before + 6 weeks after) for third child. Adoption leave: 12 weeks for child below 3 months. Miscarriage: 6 weeks paid leave. Medical bonus ₹3,500 if employer provides free medical care.",
            example: "A woman employee expecting her first child can take 15 weeks pre-delivery leave + 11 weeks post-delivery = 26 weeks paid maternity leave at average daily wage.",
            businessImpact: "Employer cannot terminate or dismiss pregnant employees (Section 5). Cannot assign dangerous work. Must maintain daycare facility if 30+ women employees. Work from home option if feasible. Medical bonus and nursing breaks (2 times/day for children below 15 months) are additional costs.",
            actionItems: [
                "Update maternity policy to reflect 26 weeks",
                "Create maternity benefit claim process",
                "Ensure no discrimination in promotions during pregnancy",
                "Set up or tie-up with creche facility if 30+ women employees"
            ],
            relatedSections: ["Section 4 - Employment during pregnancy", "Section 5 - Dismissal", "Section 8 - Leave for miscarriage", "Section 9A - Crèche facility"],
            cases: [{
                title: "Municipal Council, Ratlam vs. Varma",
                citation: "AIR 1980 SC 1622",
                year: "1980",
                court: "Supreme Court of India",
                summary: "Held that provisions of Act are mandatory and cannot be waived by agreement.",
                relevance: "Maternity benefit is a statutory right"
            }]
        }
    }],

    // ESIC
    "esic": [{
        keywords: ["esic", "employee state insurance", "esi contribution", "medical benefit", "sickness benefit"],
        response: {
            summary: "ESI scheme provides medical, sickness, maternity, disability, dependent benefit to employees earning below ₹21,000 per month. Employer contributes 4.75% and employee 1.75% of wages.",
            relevantLaw: "Employee's State Insurance Act 1948",
            explanation: "Coverage: All factories/establishments with 10+ employees (20 in some states) where average daily wages are below ₹21,000. Contribution: Employer 4.75% (3.25% for disabled persons), Employee 1.75% of wages. Benefits: Medical care for employee + family, cash benefits for sickness/maternity/death, Rs. 90/day for sickness up to 91 days, unemployment allowance.",
            example: "An employee earning ₹15,000/month: Employer contribution = ₹712.50/month, Employee contribution = ₹262.50/month. Employee gets free medical care and ₹90/day sickness benefit.",
            businessImpact: "Employer must register within 15 days of coverage threshold. Must deduct employee contribution from wages. Medical benefit provided through ESI dispensaries/hospitals (employer not separately liable). Establishments can be exempted if similar facility provided.",
            actionItems: [
                "Register with ESIC if 10+ employees in covered area",
                "Deduct and remit employee contribution monthly",
                "Display ESI notice at prominent place",
                "Maintain attendance and contribution records"
            ],
            relatedSections: ["Section 2A - Definition of factory", "Section 39 - Employer contribution", "Section 40 - Employee contribution", "Section 46 - Benefits"],
            cases: [{
                title: "Regional Director, ESIC vs. High Court",
                citation: "2011 (4) SCC 382",
                year: "2011",
                court: "Supreme Court of India",
                summary: "Clarified that contribution must be calculated on gross wages excluding certain allowances.",
                relevance: "ESI contribution base calculation"
            }]
        }
    }],

    // TDS on Salary
    "tds-salary": [{
        keywords: ["tds salary", "tds on salary", "section 192", "form 16", "tax deduction salary"],
        response: {
            summary: "Under Section 192, employer must deduct TDS on salary at applicable slab rates after considering exemptions under Section 10 and deductions under Chapter VI-A.",
            relevantLaw: "Section 192, Income Tax Act 1961; TDS Rules 1962",
            explanation: "Employer calculates income under 'Salaries' head after HRA exemption, LTA, standard deduction (₹75,000 for FY 2024-25), and other Section 10 exemptions. TDS computed at slab rates: 0% up to ₹3L, 5% ₹3-6L, 20% ₹6-9L, 30% above ₹9L (new regime). Old regime allows deductions 80C (₹1.5L), 80D, 80CCD(1), HRA, etc.",
            example: "Employee with ₹12L CTC, ₹8L basic: Taxable (new regime) = ₹12L - ₹75K std deduction = ₹11.25L. Tax = Nil (0-3L) + ₹15K (5% of 3L) + ₹60K (20% of 3L) + ₹67.5K (30% of 1.25L) = ₹1,42,500. TDS per month = ₹11,875.",
            businessImpact: "Employer must deposit TDS by 7th of next month. File quarterly TDS returns (TDS statement). Issue Form 16 by May 31 post FY. PAN verification mandatory. Non-deduction/short deduction attracts interest and penalty.",
            actionItems: [
                "Collect Form 15G/15H from eligible employees to avoid TDS",
                "Update HRA declarations and rent receipts",
                "File TDS returns quarterly (due: 31st May, 31st Jul, 31st Oct, 31st Jan)",
                "Issue Form 16 by May 31 of following FY"
            ],
            relatedSections: ["Section 192A - TDS on accumulated balance", "Section 200 - TDS deposit", "Section 203 - TDS certificate", "Section 206AA - Higher TDS without PAN"],
            cases: [{
                title: "CIT vs. Hindustan Shipyard Ltd.",
                citation: "2000 (109) Taxman 317 (SC)",
                year: "2000",
                court: "Supreme Court of India",
                summary: "Clarified that employer is responsible for correct TDS computation based on entries in Form 12BB.",
                relevance: "Employer TDS liability"
            }]
        }
    }],

    // Private Limited Compliance
    "private-limited-compliance": [{
        keywords: ["private limited compliance", "roc compliance", "companies act compliance", "annual filing", "board meeting"],
        response: {
            summary: "Private limited companies must comply with Companies Act 2013 requirements including board meetings (4/year), AGM, DIR-3 KYC, AOC-4/MGT-7 filing, and event-based filings.",
            relevantLaw: "Companies Act 2013; Companies (Meeting of Board) Rules 2014; Companies (Accounts) Rules 2014",
            explanation: "Key compliance calendar: Q1 - First board meeting within 30 days of FY end; Q2-Q4 - Board meetings every quarter (max 120 days gap); April-September - Annual General Meeting (within 6 months FY end). Filings: AOC-4 (financial statements) due October 31; MGT-7 (annual return) due November 30; DIR-3 KYC due September 30; DPT-3 (deposits) due June 30.",
            example: "For FY 2023-24 ending March 31, 2024: First board meeting by May 30, 2023 (for FY 23-24) + 3 more quarterly meetings. AGM by September 30, 2024. AOC-4 by October 31, 2024. MGT-7 by November 30, 2024.",
            businessImpact: "Non-compliance penalties: For AOC-4/MGT-7 delayed - ₹200/day (company) + ₹200/day (officer) with no upper limit! Company struck off if 2+ years non-filing. Directors disqualified for 5 years if annual return not filed. Additional fees for event-based forms (INC-20A, DIR-3 KYC, etc.).",
            actionItems: [
                "Maintain registered office and display company name outside",
                "Conduct minimum 4 board meetings with 120 days gap",
                "File all forms before due dates with additional fees",
                "Appoint auditor within 30 days of AGM; reappoint before term ends"
            ],
            relatedSections: ["Section 173 - Board meetings", "Section 128 - Books of account", "Section 134 - Financial statements", "Section 92 - Annual return"],
            cases: [{
                title: "VCIF Management Services Pvt Ltd vs. ROC",
                citation: "NCLAT 2019",
                year: "2019",
                court: "NCLAT",
                summary: "NCLAT restored company struck off for non-filing after 3 years.",
                relevance: "Consequences of non-compliance"
            }]
        }
    }]
};

// ============================================================================
// SUGGESTED QUESTIONS FOR EACH TOPIC
// ============================================================================

export const SUGGESTED_QUESTIONS: Record<string, string[]> = {
    "companies-act": [
        "What are the board meeting requirements under Companies Act?",
        "How to file related party transaction disclosure?",
        "What is the process for director appointment?",
        "What are the charges registration requirements?"
    ],
    "gst": [
        "What is Section 73 of GST Act?",
        "How to claim input tax credit?",
        "What are the e-invoicing requirements?",
        "How to file GSTR-1 and GSTR-3B?"
    ],
    "income-tax": [
        "What are the TDS rates for FY 2024-25?",
        "How to claim HRA exemption?",
        "What is the process for Form 16 issuance?",
        "How to claim 80C deductions?"
    ],
    "labour": [
        "What are the PF contribution rates?",
        "How to calculate gratuity?",
        "What is ESI eligibility criteria?",
        "Can I terminate an employee during probation?"
    ],
    "contract-act": [
        "What makes a contract valid under Indian law?",
        "What is the limitation period for contract recovery?",
        "How to draft a valid indemnity clause?",
        "What are the essentials of a guarantee?"
    ],
    "it-act": [
        "What are the data protection requirements under IT Act?",
        "How to ensure compliance with Section 43A?",
        "What are the cyber crime reporting requirements?",
        "How valid are digital signatures legally?"
    ],
    "sebi": [
        "What are the listing obligations for a public company?",
        "What is insider trading and its penalties?",
        "How to comply with SEBI LODR regulations?",
        "What are the disclosure requirements for related parties?"
    ],
    "rbi-fema": [
        "What is the FDI policy for my industry?",
        "How to open an FCNR account?",
        "What is the LRS limit for overseas investment?",
        "How to receive foreign currency payments?"
    ],
    "startup": [
        "How to get startup recognition from DPIIT?",
        "What tax benefits am I eligible for?",
        "How to claim exemption under Section 80IAC?",
        "What is the seed fund scheme for startups?"
    ],
    "state-laws": [
        "What are the Karnataka Shops Act requirements?",
        "What is the notice period under my state law?",
        "How to register under Shops and Establishment Act?",
        "What are the holiday list requirements?"
    ]
};

// ============================================================================
// RESPONSE GENERATION FUNCTION
// ============================================================================

export function generateLegalResponse(query: string, topicId?: string): ResearchResponse {
    const normalizedQuery = query.toLowerCase().trim();

    // Try to find exact match in database
    for (const [key, entries] of Object.entries(LEGAL_DATABASE)) {
        for (const entry of entries) {
            for (const keyword of entry.keywords) {
                if (normalizedQuery.includes(keyword.toLowerCase())) {
                    return {
                        ...entry.response,
                        confidence: "high",
                        sources: [entry.response.relevantLaw.split(' ').slice(0, 4).join(' ')]
                    };
                }
            }
        }
    }

    // Try keyword matching with topic hint
    if (topicId) {
        const topicEntries = Object.entries(LEGAL_DATABASE).filter(([key]) => key.startsWith(topicId.split('-')[0]));
        for (const [, entries] of topicEntries) {
            for (const entry of entries) {
                for (const keyword of entry.keywords.slice(0, 3)) {
                    if (normalizedQuery.includes(keyword.toLowerCase().split(' ')[0])) {
                        return {
                            ...entry.response,
                            confidence: "medium",
                            sources: [entry.response.relevantLaw.split(' ').slice(0, 4).join(' ')]
                        };
                    }
                }
            }
        }
    }

    // Default response with generic guidance
    return {
        summary: "I need more specific information to provide accurate legal guidance on this topic.",
        relevantLaw: "Please refine your question or select a specific legal topic",
        explanation: "Try asking about specific sections, acts, or compliance requirements. For example: 'What is Section 16 of GST?' or 'What are PF contribution rates?'",
        confidence: "low",
        sources: []
    };
}

// ============================================================================
// TOPIC HELPERS
// ============================================================================

export function getTopicById(id: string): LegalTopic | undefined {
    return LEGAL_TOPICS.find(t => t.id === id);
}

export function searchTopics(query: string): LegalTopic[] {
    const normalized = query.toLowerCase();
    return LEGAL_TOPICS.filter(t =>
        t.name.toLowerCase().includes(normalized) ||
        t.description.toLowerCase().includes(normalized) ||
        t.popularSections.some(s => s.toLowerCase().includes(normalized))
    );
}

export function getSuggestedQuestions(topicId: string): string[] {
    return SUGGESTED_QUESTIONS[topicId] || SUGGESTED_QUESTIONS["companies-act"];
}

// ============================================================================
// CHAT HISTORY TYPES
// ============================================================================

export interface ResearchMessage {
    id: string;
    role: "user" | "ai";
    content: string;
    response?: ResearchResponse;
    timestamp: Date;
}

export interface ResearchConversation {
    id: string;
    topicId?: string;
    messages: ResearchMessage[];
    createdAt: Date;
    updatedAt: Date;
}

// ============================================================================
// MOCK CONVERSATIONS STORE (in-memory)
// ============================================================================

const conversations: ResearchConversation[] = [];
let currentConversation: ResearchConversation | null = null;

export function createNewConversation(topicId?: string): ResearchConversation {
    const conversation: ResearchConversation = {
        id: `conv-${Date.now()}`,
        topicId,
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date()
    };
    conversations.push(conversation);
    currentConversation = conversation;
    return conversation;
}

export function addMessageToConversation(
    conversationId: string,
    role: "user" | "ai",
    content: string,
    response?: ResearchResponse
): ResearchMessage {
    const conversation = conversations.find(c => c.id === conversationId);
    if (!conversation) {
        throw new Error("Conversation not found");
    }

    const message: ResearchMessage = {
        id: `msg-${Date.now()}`,
        role,
        content,
        response,
        timestamp: new Date()
    };

    conversation.messages.push(message);
    conversation.updatedAt = new Date();

    return message;
}

export function getCurrentConversation(): ResearchConversation | null {
    return currentConversation;
}

export function getConversationById(id: string): ResearchConversation | undefined {
    return conversations.find(c => c.id === id);
}

export function getAllConversations(): ResearchConversation[] {
    return conversations.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}
