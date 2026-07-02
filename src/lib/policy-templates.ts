// ============================================================================
// POLICY TEMPLATES - Company Policy Definitions and Clause Libraries
// ============================================================================

import type { LucideIcon } from "lucide-react";
import {
    Users, Shield, Briefcase, FileText, Heart, Laptop,
    CreditCard, Plane, ShoppingCart, Scale, AlertTriangle, Lock, Clock
} from "lucide-react";

// ============================================================================
// TYPES
// ============================================================================

export type PolicyCategory = "hr" | "it" | "finance" | "compliance";
export type PolicyIndustry = "technology" | "manufacturing" | "healthcare" | "finance" | "retail" | "general";
export type PolicySize = "small" | "medium" | "large";

export interface PolicyTemplate {
    id: string;
    name: string;
    shortName: string;
    category: PolicyCategory;
    description: string;
    icon: LucideIcon;
    bgColor: string;
    purpose: string;
    scope: string[];
    keySections: string[];
    requiredClauses: string[];
    optionalClauses: string[];
    variables: PolicyVariable[];
    industryFocus: PolicyIndustry[];
    legalReferences: string[];
    estimatedTime: string;
    popularity: number;
}

export interface PolicyVariable {
    name: string;
    label: string;
    type: "text" | "number" | "date" | "select" | "textarea" | "boolean";
    required: boolean;
    options?: string[];
    defaultValue?: string;
    placeholder?: string;
    hint?: string;
}

export interface PolicyClause {
    id: string;
    name: string;
    description: string;
    content: string;
    riskLevel: "required" | "recommended" | "optional";
    category: string;
    industry?: PolicyIndustry[];
    variables?: string[];
}

export interface GeneratedPolicy {
    id: string;
    name: string;
    templateId: string;
    content: string;
    variables: Record<string, string | boolean | number>;
    selectedClauses: string[];
    metadata: {
        templateName: string;
        generatedAt: Date;
        industry: PolicyIndustry;
        companySize: PolicySize;
    };
}

// ============================================================================
// POLICY CATEGORIES
// ============================================================================

export const POLICY_CATEGORIES = [
    { id: "hr", name: "HR Policies", icon: Users, color: "bg-blue-500/10 text-blue-500" },
    { id: "it", name: "IT & Security", icon: Shield, color: "bg-purple-500/10 text-purple-500" },
    { id: "finance", name: "Finance Policies", icon: CreditCard, color: "bg-green-500/10 text-green-500" },
    { id: "compliance", name: "Compliance Policies", icon: Scale, color: "bg-orange-500/10 text-orange-500" },
];

// ============================================================================
// POLICY TEMPLATES
// ============================================================================

export const POLICY_TEMPLATES: PolicyTemplate[] = [
    // =========================================================================
    // HR POLICIES
    // =========================================================================
    {
        id: "code-of-conduct",
        name: "Code of Conduct",
        shortName: "Code of Conduct",
        category: "hr",
        description: "Defines expected behavior, ethics, and professional standards for all employees",
        icon: Users,
        bgColor: "bg-blue-500/10",
        purpose: "To establish professional standards, promote ethical behavior, and create a respectful workplace",
        scope: [
            "All employees regardless of position or location",
            "Contractors and consultants",
            "Board members and executives",
            "Visitors and guests"
        ],
        keySections: [
            "Professional Behavior",
            "Ethics and Integrity",
            "Conflict of Interest",
            "Harassment and Discrimination",
            "Workplace Safety",
            "Social Media Guidelines"
        ],
        requiredClauses: ["ethics", "conflict-of-interest", "harassment", "confidentiality"],
        optionalClauses: ["social-media", "dress-code", "alcohol-drugs", "whistleblower"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "effective_date", label: "Effective Date", type: "date", required: true },
            { name: "jurisdiction", label: "Jurisdiction", type: "select", required: true, options: ["Karnataka", "Maharashtra", "Delhi", "Tamil Nadu", "All India"] },
        ],
        industryFocus: ["technology", "manufacturing", "healthcare", "finance", "retail", "general"],
        legalReferences: ["Sexual Harassment of Women at Workplace Act 2013", "Companies Act 2013 - Corporate Governance"],
        estimatedTime: "10-15 min",
        popularity: 95
    },
    {
        id: "leave-policy",
        name: "Leave Policy",
        shortName: "Leave Policy",
        category: "hr",
        description: "Comprehensive leave management including annual, sick, casual, and special leaves",
        icon: Heart,
        bgColor: "bg-rose-500/10",
        purpose: "To define leave entitlements, application procedures, and leave accounting",
        scope: [
            "All full-time employees",
            "Part-time employees (prorated)",
            "Probationers (limited leaves)"
        ],
        keySections: [
            "Leave Types and Entitlements",
            "Leave Application Process",
            "Approval Authority",
            "Leave Encashment",
            "Holidays and Weekly Offs",
            "Leave Without Pay"
        ],
        requiredClauses: ["annual-leave", "sick-leave", "casual-leave", "maternity-leave", "process"],
        optionalClauses: ["paternity-leave", "bereavement-leave", "sabbatical", "encashment"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "annual_leave_days", label: "Annual Leave Days", type: "number", required: true, defaultValue: "18" },
            { name: "sick_leave_days", label: "Sick Leave Days", type: "number", required: true, defaultValue: "12" },
            { name: "casual_leave_days", label: "Casual Leave Days", type: "number", required: true, defaultValue: "6" },
            { name: "probation_leave", label: "Leave During Probation", type: "select", required: true, options: ["Prorated leaves", "No leaves", "Sick leave only"] },
        ],
        industryFocus: ["technology", "manufacturing", "healthcare", "finance", "retail", "general"],
        legalReferences: ["Maternity Benefit Act 1961", "Karnataka Shops and Establishments Act 1961", "Factories Act 1948"],
        estimatedTime: "8-12 min",
        popularity: 90
    },
    {
        id: "attendance-policy",
        name: "Attendance Policy",
        shortName: "Attendance",
        category: "hr",
        description: "Defines work hours, attendance tracking, late arrival, and absenteeism management",
        icon: Clock,
        bgColor: "bg-amber-500/10",
        purpose: "To ensure adequate attendance, define work hours, and manage tardiness",
        scope: [
            "All employees",
            "Flexible work arrangements",
            "Remote workers",
            "Shift workers"
        ],
        keySections: [
            "Working Hours",
            "Attendance Recording",
            "Late Arrival",
            "Early Departure",
            "Absenteeism",
            "Flexible Work Options"
        ],
        requiredClauses: ["working-hours", "attendance-tracking", "late-policy", "absenteeism"],
        optionalClauses: ["remote-work", "flex-time", "shift-allowance"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "start_time", label: "Work Start Time", type: "text", required: true, defaultValue: "9:30 AM" },
            { name: "end_time", label: "Work End Time", type: "text", required: true, defaultValue: "6:30 PM" },
            { name: "flexible_hours", label: "Allow Flexible Hours", type: "boolean", required: false, defaultValue: "false" },
            { name: "remote_days", label: "Work from Home Days/Week", type: "select", required: false, options: ["None", "1 day", "2 days", "3 days", "Full remote"] },
        ],
        industryFocus: ["technology", "manufacturing", "healthcare", "finance", "retail", "general"],
        legalReferences: ["Karnataka Shops and Establishments Act 1961", "Factories Act 1948", "State-wise Shops Acts"],
        estimatedTime: "6-10 min",
        popularity: 85
    },
    {
        id: "posh-policy",
        name: "POSH Policy",
        shortName: "POSH",
        category: "hr",
        description: "Prevention of Sexual Harassment - mandatory for organizations with 10+ employees",
        icon: Shield,
        bgColor: "bg-red-500/10",
        purpose: "To prevent sexual harassment at workplace and establish complaint mechanisms",
        scope: [
            "All women employees",
            "Male employees (witnesses/complainants)",
            "Contract workers",
            "Interns and trainees",
            "Clients and visitors"
        ],
        keySections: [
            "Definition of Sexual Harassment",
            "Types of Harassment",
            "Complaint Mechanism",
            "Internal Committee",
            "Inquiry Process",
            "Confidentiality",
            "Non-Retaliation"
        ],
        requiredClauses: ["posh-definition", "posh-complaint", "posh-committee", "posh-inquiry", "posh-confidentiality", "posh-non-retaliation"],
        optionalClauses: ["posh-training", "posh-awareness", "posh-support"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "ic_name", label: "Internal Committee Presiding Officer", type: "text", required: true },
            { name: "ic_email", label: "IC Email", type: "text", required: true },
            { name: "employee_count", label: "Number of Employees", type: "number", required: true },
        ],
        industryFocus: ["technology", "manufacturing", "healthcare", "finance", "retail", "general"],
        legalReferences: ["Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act 2013"],
        estimatedTime: "12-15 min",
        popularity: 80
    },
    {
        id: "grievance-policy",
        name: "Grievance Policy",
        shortName: "Grievance",
        category: "hr",
        description: "Process for employees to raise workplace concerns and get resolution",
        icon: AlertTriangle,
        bgColor: "bg-orange-500/10",
        purpose: "To provide a fair mechanism for employees to raise and resolve workplace grievances",
        scope: [
            "All employees",
            "Grievances against policies",
            "Grievances against colleagues",
            "Grievances against management"
        ],
        keySections: [
            "Scope of Grievances",
            "Grievance Categories",
            "Grievance Procedure",
            "Escalation Matrix",
            "Time Limits",
            "Documentation"
        ],
        requiredClauses: ["grievance-scope", "grievance-procedure", "grievance-escalation", "grievance-confidentiality"],
        optionalClauses: ["grievance-mediation", "grievance-appeal"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "hr_contact", label: "HR Contact Person", type: "text", required: true },
        ],
        industryFocus: ["technology", "manufacturing", "healthcare", "finance", "retail", "general"],
        legalReferences: ["Industrial Employment (Standing Orders) Act 1946", "State Shops and Establishments Acts"],
        estimatedTime: "8-12 min",
        popularity: 75
    },

    // =========================================================================
    // IT POLICIES
    // =========================================================================
    {
        id: "it-security-policy",
        name: "IT Security Policy",
        shortName: "IT Security",
        category: "it",
        description: "Comprehensive information security guidelines for protecting company assets",
        icon: Laptop,
        bgColor: "bg-purple-500/10",
        purpose: "To protect company information assets, systems, and infrastructure from security threats",
        scope: [
            "All IT infrastructure",
            "All employees with system access",
            "Third-party vendors",
            "Remote access connections"
        ],
        keySections: [
            "Information Classification",
            "Access Control",
            "Password Policy",
            "Network Security",
            "Endpoint Security",
            "Data Protection",
            "Incident Response"
        ],
        requiredClauses: ["security-access", "security-password", "security-data", "security-incident"],
        optionalClauses: ["security-remote", "security-cloud", "security-mobile", "security-vendor"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "password_min_length", label: "Minimum Password Length", type: "number", required: true, defaultValue: "12" },
            { name: "password_change_days", label: "Password Change (days)", type: "number", required: true, defaultValue: "90" },
            { name: "mfa_required", label: "Multi-Factor Authentication", type: "boolean", required: true, defaultValue: "true" },
        ],
        industryFocus: ["technology", "finance", "healthcare", "general"],
        legalReferences: ["IT Act 2000 Section 43A", "ISO 27001", "NIST Framework"],
        estimatedTime: "15-20 min",
        popularity: 88
    },
    {
        id: "data-privacy-policy",
        name: "Data Privacy Policy",
        shortName: "Privacy",
        category: "it",
        description: "Guidelines for handling personal data and ensuring privacy compliance",
        icon: Lock,
        bgColor: "bg-indigo-500/10",
        purpose: "To ensure compliance with data protection laws and establish guidelines for handling personal information",
        scope: [
            "Employee personal data",
            "Customer personal data",
            "Vendor personal data",
            "Data processed by systems"
        ],
        keySections: [
            "Data Collection",
            "Data Processing",
            "Data Storage",
            "Data Retention",
            "Data Subject Rights",
            "Cross-border Transfers",
            "Breach Notification"
        ],
        requiredClauses: ["privacy-collection", "privacy-processing", "privacy-storage", "privacy-rights", "privacy-breach"],
        optionalClauses: ["privacy-transfer", "privacy-consent", "privacy-retention"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "data_protection_officer", label: "Data Protection Officer", type: "text", required: false },
            { name: "privacy_contact", label: "Privacy Contact Email", type: "text", required: true },
        ],
        industryFocus: ["technology", "finance", "healthcare", "retail", "general"],
        legalReferences: ["IT Act 2000 Section 43A", "Digital Personal Data Protection Act 2023", "GDPR (if applicable)"],
        estimatedTime: "12-18 min",
        popularity: 85
    },
    {
        id: "acceptable-use-policy",
        name: "Acceptable Use Policy",
        shortName: "AUP",
        category: "it",
        description: "Defines acceptable use of company IT resources, internet, and email",
        icon: FileText,
        bgColor: "bg-cyan-500/10",
        purpose: "To define proper use of company technology resources and prevent misuse",
        scope: [
            "Company computers and devices",
            "Company networks",
            "Company email",
            "Internet access",
            "Software and applications"
        ],
        keySections: [
            "Permitted Use",
            "Prohibited Activities",
            "Email Usage",
            "Internet Usage",
            "Software Installation",
            "Personal Devices"
        ],
        requiredClauses: ["aup-permitted", "aup-prohibited", "aup-email", "aup-personal"],
        optionalClauses: ["aup-social-media", "aup BYOD", "aup-monitoring"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "personal_use", label: "Allow Personal Use", type: "select", required: true, options: ["Minimal personal use allowed", "Reasonable personal use", "No personal use"] },
        ],
        industryFocus: ["technology", "finance", "healthcare", "general"],
        legalReferences: ["IT Act 2000", "Company IT Infrastructure Guidelines"],
        estimatedTime: "8-12 min",
        popularity: 82
    },
    {
        id: "remote-work-policy",
        name: "Remote Work Policy",
        shortName: "Remote Work",
        category: "it",
        description: "Guidelines for working from home and remote work arrangements",
        icon: Briefcase,
        bgColor: "bg-teal-500/10",
        purpose: "To establish guidelines for remote work, ensure productivity, and maintain security",
        scope: [
            "Employees working from home",
            "Hybrid work arrangements",
            "Remote team management"
        ],
        keySections: [
            "Eligibility Criteria",
            "Work Environment Requirements",
            "Equipment and Setup",
            "Security Requirements",
            "Communication Expectations",
            "Performance Management"
        ],
        requiredClauses: ["remote-eligibility", "remote-security", "remote-equipment", "remote-communication"],
        optionalClauses: ["remote-expense", "remote-hours", "remote-team"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "remote_days", label: "Default Remote Days/Week", type: "select", required: true, options: ["1-2 days", "3-4 days", "Full remote", "Hybrid"] },
            { name: "equipment_provided", label: "Equipment Provided", type: "boolean", required: true, defaultValue: "true" },
            { name: "internet_allowance", label: "Internet Allowance (₹)", type: "number", required: false },
        ],
        industryFocus: ["technology", "finance", "general"],
        legalReferences: ["Karnataka Shops and Establishments Act (Remote Work)", "IT Act 2000"],
        estimatedTime: "10-15 min",
        popularity: 78
    },

    // =========================================================================
    // FINANCE POLICIES
    // =========================================================================
    {
        id: "expense-policy",
        name: "Expense Policy",
        shortName: "Expenses",
        category: "finance",
        description: "Guidelines for claiming business expenses and reimbursement",
        icon: CreditCard,
        bgColor: "bg-green-500/10",
        purpose: "To define expense types, limits, approval process, and reimbursement procedures",
        scope: [
            "All employees incurring business expenses",
            "Travel expenses",
            "Meals and entertainment",
            "Office supplies"
        ],
        keySections: [
            "Expense Categories",
            "Expense Limits",
            "Approval Authority",
            "Submission Process",
            "Reimbursement Timeline",
            "Non-Reimbursable Items"
        ],
        requiredClauses: ["expense-categories", "expense-limits", "expense-approval", "expense-process"],
        optionalClauses: ["expense-travel", "expense-meals", "expense-accommodation", "expense-prepaid"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "daily_meals_limit", label: "Daily Meals Limit (₹)", type: "number", required: true, defaultValue: "500" },
            { name: "local_travel_limit", label: "Local Travel Limit (₹)", type: "number", required: true, defaultValue: "500" },
            { name: "approval_limit", label: "Manager Approval Limit (₹)", type: "number", required: true, defaultValue: "10000" },
        ],
        industryFocus: ["technology", "manufacturing", "healthcare", "finance", "retail", "general"],
        legalReferences: ["Income Tax Act - Section 37 for business expenses"],
        estimatedTime: "8-12 min",
        popularity: 88
    },
    {
        id: "travel-policy",
        name: "Travel Policy",
        shortName: "Travel",
        category: "finance",
        description: "Guidelines for business travel booking, expenses, and reimbursement",
        icon: Plane,
        bgColor: "bg-sky-500/10",
        purpose: "To provide guidelines for business travel, ensure cost-effectiveness, and simplify reimbursement",
        scope: [
            "Domestic business travel",
            "International business travel",
            "Travel booking procedures",
            "Travel expenses"
        ],
        keySections: [
            "Travel Authorization",
            "Booking Guidelines",
            "Flight Class",
            "Hotel Standards",
            "Per Diem Rates",
            "Local Transportation",
            "International Travel"
        ],
        requiredClauses: ["travel-authorization", "travel-booking", "travel-class", "travel-perdiem"],
        optionalClauses: ["travel-international", "travel-visa", "travel-insurance"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "domestic_flight_class", label: "Domestic Flight Class", type: "select", required: true, options: ["Economy", "Premium Economy", "Business (only for 4+ hours)"] },
            { name: "hotel_limit", label: "Hotel Limit (₹/night)", type: "number", required: true, defaultValue: "5000" },
            { name: "per_diem", label: "Per Diem Rate (₹)", type: "number", required: true, defaultValue: "1000" },
        ],
        industryFocus: ["technology", "manufacturing", "finance", "general"],
        legalReferences: ["Income Tax Act - LTC rules", "Company Travel Guidelines"],
        estimatedTime: "10-15 min",
        popularity: 82
    },
    {
        id: "procurement-policy",
        name: "Procurement Policy",
        shortName: "Procurement",
        category: "finance",
        description: "Guidelines for purchasing goods and services, vendor selection, and payments",
        icon: ShoppingCart,
        bgColor: "bg-amber-500/10",
        purpose: "To ensure fair, transparent, and cost-effective procurement of goods and services",
        scope: [
            "All procurement above threshold",
            "Vendor selection",
            "Purchase approval",
            "Payment terms"
        ],
        keySections: [
            "Procurement Authority",
            "Vendor Selection",
            "Purchase Process",
            "Approval Matrix",
            "Payment Terms",
            "Vendor Code of Conduct"
        ],
        requiredClauses: ["procurement-authority", "procurement-vendor", "procurement-approval", "procurement-payment"],
        optionalClauses: ["procurement-preferred", "procurement-sustainability", "procurement-local"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "petty_cash_limit", label: "Petty Cash Limit (₹)", type: "number", required: true, defaultValue: "5000" },
            { name: "quote_threshold", label: "Quote Threshold (₹)", type: "number", required: true, defaultValue: "25000" },
        ],
        industryFocus: ["technology", "manufacturing", "healthcare", "finance", "retail", "general"],
        legalReferences: ["Companies Act 2013 - Related Party Transactions", "GST Input Tax Credit Rules"],
        estimatedTime: "12-18 min",
        popularity: 75
    },

    // =========================================================================
    // COMPLIANCE POLICIES
    // =========================================================================
    {
        id: "whistleblower-policy",
        name: "Whistleblower Policy",
        shortName: "Whistleblower",
        category: "compliance",
        description: "Mechanism for reporting unethical practices, fraud, or violations",
        icon: AlertTriangle,
        bgColor: "bg-red-500/10",
        purpose: "To encourage employees to report unethical behavior, fraud, or legal violations without fear of retaliation",
        scope: [
            "All employees",
            "Directors and officers",
            "Vendors and contractors",
            "External stakeholders"
        ],
        keySections: [
            "Scope of Reportable Matters",
            "Reporting Channels",
            "Investigation Process",
            "Protection and Non-Retaliation",
            "Confidentiality",
            "False Reports"
        ],
        requiredClauses: ["whistleblower-scope", "whistleblower-channels", "whistleblower-protection", "whistleblower-investigation"],
        optionalClauses: ["whistleblower-reward", "whistleblower-anonymity"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "ombudsman_name", label: "Ombudsman/Ethics Officer", type: "text", required: true },
            { name: "whistleblower_email", label: "Whistleblower Email", type: "text", required: true },
        ],
        industryFocus: ["technology", "manufacturing", "healthcare", "finance", "retail", "general"],
        legalReferences: ["Companies Act 2013 Section 177(9)", "SEBI LODR for listed companies"],
        estimatedTime: "10-15 min",
        popularity: 72
    },
    {
        id: "anti-bribery-policy",
        name: "Anti-Bribery Policy",
        shortName: "Anti-Bribery",
        category: "compliance",
        description: "Prohibits bribery, corruption, and improper payments in business operations",
        icon: Scale,
        bgColor: "bg-gray-500/10",
        purpose: "To prohibit bribery and corrupt practices and ensure compliance with anti-corruption laws",
        scope: [
            "All employees",
            "Third parties acting on company's behalf",
            "Government officials",
            "Private sector contacts"
        ],
        keySections: [
            "Definition of Bribery",
            "Prohibited Payments",
            "Gifts and Entertainment",
            "Political Contributions",
            "Facilitation Payments",
            "Third-Party Due Diligence"
        ],
        requiredClauses: ["bribery-prohibited", "bribery-gifts", "bribery-thirdparty", "bribery-reporting"],
        optionalClauses: ["bribery-political", "bribery-charitable"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "gift_limit", label: "Gift Limit (₹)", type: "number", required: true, defaultValue: "3000" },
            { name: "compliance_officer", label: "Compliance Officer", type: "text", required: true },
        ],
        industryFocus: ["technology", "manufacturing", "healthcare", "finance", "retail", "general"],
        legalReferences: ["Prevention of Corruption Act 1988", "Companies Act 2013", "FCPA (if US operations)", "UK Bribery Act (if UK operations)"],
        estimatedTime: "10-15 min",
        popularity: 70
    },
    {
        id: "anti-money-laundering-policy",
        name: "Anti-Money Laundering Policy",
        shortName: "AML",
        category: "compliance",
        description: "Prevents money laundering and terrorist financing through company operations",
        icon: Shield,
        bgColor: "bg-slate-500/10",
        purpose: "To prevent money laundering and terrorist financing and ensure compliance with AML regulations",
        scope: [
            "Customer onboarding",
            "Transaction monitoring",
            "Suspicious activity reporting",
            "Record keeping"
        ],
        keySections: [
            "Customer Due Diligence",
            "Enhanced Due Diligence",
            "Transaction Monitoring",
            "Suspicious Activity Reporting",
            "Record Retention",
            "Staff Training"
        ],
        requiredClauses: ["aml-cdd", "aml-monitoring", "aml-reporting", "aml-records"],
        optionalClauses: ["aml-training", "aml-audit"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true },
            { name: "aml_officer", label: "MLRO (Money Laundering Reporting Officer)", type: "text", required: true },
            { name: "company_type", label: "Company Type", type: "select", required: true, options: ["Financial Institution", "Non-Financial Business", "Designated Business"] },
        ],
        industryFocus: ["finance", "technology", "general"],
        legalReferences: ["PMLA 2002", "FEMA", "FIU-IND guidelines", "FATF recommendations"],
        estimatedTime: "12-18 min",
        popularity: 68
    }
];

// ============================================================================
// POLICY CLAUSE LIBRARY
// ============================================================================

export const POLICY_CLAUSES: Record<string, PolicyClause> = {
    // HR Clauses
    "ethics": {
        id: "ethics",
        name: "Ethics and Integrity",
        description: "Standards for ethical behavior and integrity in the workplace",
        content: `2. ETHICS AND INTEGRITY
    
2.1 All employees shall conduct themselves with the highest standards of integrity, honesty, and ethical behavior in all business dealings.

2.2 Employees shall not engage in any activity that could be perceived as unethical or could damage the company's reputation.

2.3 Employees must immediately report any observed or suspected unethical behavior to their supervisor or HR department.

2.4 The company expects all employees to:
    a) Act with integrity and honesty in all business dealings
    b) Avoid situations that create or appear to create a conflict between personal interests and company interests
    c) Protect confidential information and company assets
    d) Comply with all applicable laws and regulations
    e) Treat colleagues, customers, and partners with respect and dignity`,
        riskLevel: "required",
        category: "hr"
    },
    "conflict-of-interest": {
        id: "conflict-of-interest",
        name: "Conflict of Interest",
        description: "Disclosure and management of potential conflicts of interest",
        content: `3. CONFLICT OF INTEREST

3.1 A conflict of interest exists when an employee's personal interests interfere or appear to interfere with the interests of the company.

3.2 All employees must disclose any potential or actual conflicts of interest to their manager and HR department.

3.3 Prohibited conflicts include but are not limited to:
    a) Employment with competitors or suppliers
    b) Business dealings with family members without disclosure
    c) Accepting gifts from vendors or customers above specified limits
    d) Using company resources for personal gain
    e) Personal relationships that affect professional judgment

3.4 Employees must obtain prior written approval before engaging in any outside employment or business activity.`,
        riskLevel: "required",
        category: "hr"
    },
    "harassment": {
        id: "harassment",
        name: "Harassment and Discrimination",
        description: "Zero tolerance for harassment and discrimination",
        content: `4. HARASSMENT AND DISCRIMINATION

4.1 The company has zero tolerance for harassment or discrimination of any kind, including but not limited to:
    a) Discrimination based on race, color, religion, sex, national origin, age, disability, or any other protected characteristic
    b) Sexual harassment in any form
    c) Bullying, intimidation, or hostile behavior
    d) Offensive jokes, slurs, or physical harassment

4.2 All employees have the right to work in an environment free from harassment and discrimination.

4.3 Any employee who experiences or witnesses harassment should report it immediately to HR or the POSH Internal Committee.

4.4 Retaliation against anyone who reports harassment in good faith is strictly prohibited.`,
        riskLevel: "required",
        category: "hr"
    },
    "maternity-leave": {
        id: "maternity-leave",
        name: "Maternity Leave",
        description: "Maternity leave entitlements as per law",
        content: `5. MATERNITY LEAVE

5.1 Female employees are entitled to 26 weeks of paid maternity leave for the first two children (12 weeks for third child onwards).

5.2 Maternity leave can be availed up to 8 weeks before the expected date of delivery.

5.3 Benefits under the Maternity Benefit Act include:
    a) Paid leave for 26 weeks
    b) Medical bonus of ₹3,500 (if no medical benefit provided)
    c) Light work assignment for 4 weeks before availing leave, if requested
    d) Two additional breaks for nursing until the child is 15 months old

5.4 Adoption leave of 12 weeks is available for mothers adopting a child below 3 months of age.

5.5 Miscarriage leave of 6 weeks is available upon submission of medical proof.`,
        riskLevel: "required",
        category: "hr"
    },
    "annual-leave": {
        id: "annual-leave",
        name: "Annual Leave",
        description: "Annual leave entitlements and accrual",
        content: `6. ANNUAL LEAVE

6.1 All confirmed employees are entitled to annual leave as follows:
    a) Employees with less than 1 year of service: As per probation policy
    b) Employees with 1-5 years of service: {{annual_leave_days}} days per year
    c) Employees with more than 5 years of service: {{annual_leave_days}} + 1 day per additional year (max 30 days)

6.2 Annual leave accrues monthly at the rate of {{annual_leave_days}}/12 days per month.

6.3 Leave can be carried forward up to a maximum of 30 days. Accumulated leave beyond 30 days will lapse.

6.4 Annual leave must be applied at least 3 days in advance and approved by the reporting manager.

6.5 Company may mandate blackout dates when leave cannot be availed due to business requirements.`,
        riskLevel: "required",
        category: "hr"
    },
    "sick-leave": {
        id: "sick-leave",
        name: "Sick Leave",
        description: "Sick leave entitlements and usage",
        content: `7. SICK LEAVE

7.1 All employees are entitled to {{sick_leave_days}} days of sick leave per year.

7.2 Sick leave can be used for:
    a) Personal illness or injury
    b) Medical appointments
    c) Quarantine due to infectious disease

7.3 Sick leave must be applied before shift start or as early as possible in case of emergencies.

7.4 Medical certificate is required for sick leave exceeding 2 consecutive days.

7.5 Unused sick leave cannot be encashed and lapses at year end.`,
        riskLevel: "required",
        category: "hr"
    },
    "casual-leave": {
        id: "casual-leave",
        name: "Casual Leave",
        description: "Casual leave for short unexpected absences",
        content: `8. CASUAL LEAVE

8.1 All employees are entitled to {{casual_leave_days}} days of casual leave per year.

8.2 Casual leave can be used for:
    a) Short personal emergencies
    b) Religious festivals
    c) Urgent personal matters

8.3 Casual leave should be applied at least half day before, except in emergencies.

8.4 Casual leave cannot be combined with other leave types to extend vacation.

8.5 Unused casual leave cannot be carried forward or encashed.`,
        riskLevel: "required",
        category: "hr"
    },

    // IT Security Clauses
    "security-password": {
        id: "security-password",
        name: "Password Policy",
        description: "Password requirements and management",
        content: `PASSWORD REQUIREMENTS

All passwords must meet the following criteria:
    a) Minimum length: {{password_min_length}} characters
    b) Must include uppercase and lowercase letters
    c) Must include at least one number
    d) Must include at least one special character
    e) Cannot be the same as any of the last 10 passwords used
    f) Must be changed every {{password_change_days}} days

Multi-factor authentication (MFA) is required for:
    a) Email access
    b) VPN connections
    c) Critical system access
    d) Admin panels

Employees must never share their passwords with anyone, including IT support staff.`,
        riskLevel: "required",
        category: "it"
    },
    "security-access": {
        id: "security-access",
        name: "Access Control",
        description: "System access controls and authorization",
        content: `ACCESS CONTROL

4.1 Access to company systems and data shall be granted based on the principle of least privilege - employees shall have access only to information necessary for their job functions.

4.2 All system access requests must be approved by the employee's manager and documented.

4.3 Access rights shall be reviewed quarterly and upon role changes.

4.4 All privileged access (admin rights) must be approved by IT Security.

4.5 Employees must not share their login credentials or allow others to use their accounts.

4.6 Upon termination or role change, all access rights must be revoked within 24 hours.`,
        riskLevel: "required",
        category: "it"
    },
    "security-data": {
        id: "security-data",
        name: "Data Protection",
        description: "Data classification and protection requirements",
        content: `DATA PROTECTION

5.1 All company data must be classified into one of the following categories:
    a) Public: Information that can be freely shared
    b) Internal: Information for company use only
    c) Confidential: Sensitive business information
    d) Restricted: Highly sensitive data (customer PII, financial data)

5.2 Data handling requirements:
    a) Public: No restrictions
    b) Internal: Must not be shared externally without approval
    c) Confidential: Encrypted storage, limited access
    d) Restricted: Maximum protection, encryption, audit logging

5.3 Personal data of employees and customers must be:
    a) Collected only for legitimate business purposes
    b) Stored securely with appropriate encryption
    c) Shared only on need-to-know basis
    d) Retained only for the required period

5.4 Data breaches must be reported to IT Security within 24 hours of discovery.`,
        riskLevel: "required",
        category: "it"
    },
    "security-incident": {
        id: "security-incident",
        name: "Security Incident Response",
        description: "Reporting and handling security incidents",
        content: `SECURITY INCIDENT RESPONSE

6.1 All employees must report any suspected security incidents immediately to IT Security.

6.2 Security incidents include but are not limited to:
    a) Unauthorized access to systems or data
    b) Malware or virus infections
    c) Phishing attempts
    d) Lost or stolen devices
    e) Suspicious emails or calls
    f) Physical security breaches

6.3 Upon discovery of an incident:
    a) Do not attempt to fix the issue yourself
    b) Document what you observed and when
    c) Report to IT Security immediately
    d) Preserve any evidence (emails, screenshots)

6.4 IT Security will investigate all reported incidents and coordinate response.

6.5 Confidentiality must be maintained about incident details to prevent tampering with evidence.`,
        riskLevel: "required",
        category: "it"
    },

    // Finance Clauses
    "expense-limits": {
        id: "expense-limits",
        name: "Expense Limits",
        description: "Daily and transaction limits for expenses",
        content: `EXPENSE LIMITS

The following expense limits apply to all employees:

DAILY LIMITS:
    a) Meals: ₹{{daily_meals_limit}} per day
    b) Local Travel: ₹{{local_travel_limit}} per day
    c) Accommodation: As per Travel Policy limits

SINGLE TRANSACTION LIMITS:
    a) Manager approval required: Up to ₹{{approval_limit}}
    b) Department Head approval required: ₹{{approval_limit}} - ₹50,000
    c) Finance Head approval required: Above ₹50,000

EXPENSES ABOVE LIMIT:
Expenses exceeding the specified limits require prior written approval from the appropriate authority.

NON-REIMBURSABLE ITEMS:
    a) Alcohol or tobacco products
    b) Personal entertainment
    c) Traffic fines or parking violations
    d) Travel upgrades (unless business justified)
    e) Spouse/partner travel expenses`,
        riskLevel: "required",
        category: "finance"
    },
    "expense-approval": {
        id: "expense-approval",
        name: "Expense Approval Process",
        description: "Workflow for expense approval and reimbursement",
        content: `EXPENSE APPROVAL PROCESS

8.1 All expenses must be submitted within 30 days of incurring the expense.

8.2 Expense submission must include:
    a) Original receipts (mandatory for amounts above ₹500)
    b) Business purpose justification
    c) Client/Project code (if applicable)
    d) Approval from reporting manager

8.3 Approval Authority Matrix:
    a) Up to ₹{{approval_limit}}: Team Lead / Manager
    b) ₹{{approval_limit}} - ₹50,000: Department Head
    c) Above ₹50,000: Finance Head + MD

8.4 Reimbursement Timeline:
    a) Approved expenses will be reimbursed within 15 working days
    b) Reimbursement will be credited to salary account
    c) TDS will be deducted as applicable

8.5 Disputed claims will be returned with reasons for clarification.`,
        riskLevel: "required",
        category: "finance"
    },

    // Compliance Clauses
    "whistleblower-protection": {
        id: "whistleblower-protection",
        name: "Whistleblower Protection",
        description: "Protection against retaliation for whistleblowers",
        content: `WHISTLEBLOWER PROTECTION

4. PROTECTION AND NON-RETALIATION

4.1 The company is committed to protecting individuals who report violations in good faith.

4.2 No employee who reports a concern in good faith will face retaliation, including:
    a) Termination, demotion, or suspension
    b) Harassment or discrimination
    c) Damage to reputation
    d) Any form of adverse employment action

4.3 Any employee who engages in retaliation against a whistleblower will be subject to disciplinary action.

4.4 The identity of the whistleblower will be kept confidential to the extent possible.

4.5 Whistleblowers who wish to remain anonymous may use the anonymous reporting portal.

4.6 If a whistleblower believes they have been retaliated against, they may report this to the Chairman of the Audit Committee.`,
        riskLevel: "required",
        category: "compliance"
    },
    "bribery-prohibited": {
        id: "bribery-prohibited",
        name: "Anti-Bribery Prohibition",
        description: "Complete prohibition on bribery and corrupt practices",
        content: `ANTI-BRIBERY PROHIBITION

2. PROHIBITED CONDUCT

2.1 The company has a zero-tolerance policy towards bribery and corruption in any form.

2.2 The following activities are strictly prohibited:
    a) Offering, promising, giving, or authorizing anything of value to any person to influence a business decision
    b) Requesting, agreeing to receive, or accepting anything of value in connection with business decisions
    c) Using intermediaries to channel bribes to government officials or private sector contacts
    d) Maintaining undisclosed funds for improper payments

2.3 "Anything of value" includes:
    a) Cash or cash equivalents
    b) Gifts, entertainment, or hospitality
    c) Loans, advances, or guarantees
    d) Political or charitable donations
    e) Favorable contracts or employment opportunities

2.4 Employees must not间接ly engage in bribery through third parties, agents, or consultants.

2.5 Violations of this policy may result in termination and criminal prosecution.`,
        riskLevel: "required",
        category: "compliance"
    },
    "aml-cdd": {
        id: "aml-cdd",
        name: "Customer Due Diligence",
        description: "KYC and customer due diligence requirements",
        content: `CUSTOMER DUE DILIGENCE (CDD)

3. CUSTOMER ONBOARDING

3.1 All new customers must undergo customer due diligence (CDD) before any business relationship is established.

3.2 Standard CDD requires:
    a) Verification of identity (PAN, Aadhaar, Passport for individuals)
    b) Verification of business entity (CIN, GSTIN, Incorporation Certificate)
    c) Address verification
    d) Source of funds documentation
    e) Beneficial ownership identification

3.3 Enhanced Due Diligence (EDD) is required for:
    a) Politically Exposed Persons (PEPs)
    b) High-risk countries or regions
    c) Complex ownership structures
    d) Transactions above specified thresholds
    e) Unusual patterns or red flags

3.4 All CDD records must be maintained for a minimum of 8 years from the end of the business relationship.

3.5 Customer information must be updated annually or upon material changes.`,
        riskLevel: "required",
        category: "compliance"
    }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getPolicyById(id: string): PolicyTemplate | undefined {
    return POLICY_TEMPLATES.find(p => p.id === id);
}

export function getPoliciesByCategory(category: PolicyCategory): PolicyTemplate[] {
    return POLICY_TEMPLATES.filter(p => p.category === category);
}

export function getPolicyClauseById(id: string): PolicyClause | undefined {
    return POLICY_CLAUSES[id];
}

export function searchPolicies(query: string): PolicyTemplate[] {
    const normalized = query.toLowerCase();
    return POLICY_TEMPLATES.filter(p =>
        p.name.toLowerCase().includes(normalized) ||
        p.description.toLowerCase().includes(normalized) ||
        p.shortName.toLowerCase().includes(normalized)
    );
}

// ============================================================================
// POLICY GENERATION
// ============================================================================

export function generatePolicy(
    templateId: string,
    variables: Record<string, string | boolean | number>,
    selectedClauses: string[]
): GeneratedPolicy {
    const template = getPolicyById(templateId);
    if (!template) {
        throw new Error("Policy template not found");
    }

    // Build policy content
    let content = `${template.name.toUpperCase()}\n`;
    content += `${"=".repeat(template.name.length)}\n\n`;
    content += `Company: ${variables.company_name || "Company Name"}\n`;
    content += `Effective Date: ${variables.effective_date || new Date().toLocaleDateString()}\n`;
    content += `Version: 1.0\n\n`;
    content += `${"─".repeat(60)}\n\n`;

    content += `1. PURPOSE\n`;
    content += `${template.purpose}\n\n`;

    content += `2. SCOPE\n`;
    template.scope.forEach((item, idx) => {
        content += `   ${String.fromCharCode(97 + idx)}) ${item}\n`;
    });
    content += `\n`;

    content += `3. POLICY STATEMENT\n`;
    content += `This policy outlines the guidelines and procedures for ${template.name.toLowerCase()} at ${variables.company_name || "the Company"}.\n\n`;

    // Add clauses
    let clauseNum = 4;
    for (const clauseId of selectedClauses) {
        const clause = getPolicyClauseById(clauseId);
        if (clause) {
            // Replace variables in clause content
            let clauseContent = clause.content;
            for (const [key, value] of Object.entries(variables)) {
                clauseContent = clauseContent.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(value));
            }
            content += `${clauseNum}. ${clause.name.toUpperCase()}\n`;
            content += `${clauseContent}\n\n`;
            clauseNum++;
        }
    }

    content += `${"─".repeat(60)}\n\n`;
    content += `4. COMPLIANCE\n`;
    content += `Failure to comply with this policy may result in disciplinary action, up to and including termination of employment.\n\n`;

    content += `5. ACKNOWLEDGMENT\n`;
    content += `All employees must acknowledge that they have read, understood, and agree to comply with this policy.\n\n`;

    content += `${"─".repeat(60)}\n\n`;
    content += `Document generated by LegalOS Policy Generator\n`;
    content += `Generated on: ${new Date().toLocaleString()}\n`;

    return {
        id: `policy-${Date.now()}`,
        name: `${template.name} - ${variables.company_name || "Company"}`,
        templateId,
        content,
        variables,
        selectedClauses,
        metadata: {
            templateName: template.name,
            generatedAt: new Date(),
            industry: "general",
            companySize: "medium"
        }
    };
}

// ============================================================================
// POLICY INDUSTRIES
// ============================================================================

export const POLICY_INDUSTRIES = [
    { id: "technology", name: "Technology", icon: "💻", focus: "Strong IT security, data privacy, remote work" },
    { id: "manufacturing", name: "Manufacturing", icon: "🏭", focus: "Safety, health, environment, labour compliance" },
    { id: "healthcare", name: "Healthcare", icon: "🏥", focus: "Patient data, HIPAA-like, medical records" },
    { id: "finance", name: "Finance", icon: "💰", focus: "KYC, AML, compliance, data security" },
    { id: "retail", name: "Retail", icon: "🛒", focus: "Customer service, attendance, leave management" },
    { id: "general", name: "General", icon: "📋", focus: "Balanced approach for all industries" }
];

// ============================================================================
// COMPANY SIZES
// ============================================================================

export const COMPANY_SIZES = [
    { id: "small", name: "Small (1-50 employees)", icon: "🏢", description: "Streamlined policies for startups and small teams" },
    { id: "medium", name: "Medium (51-200 employees)", icon: "🏬", description: "Comprehensive policies with proper governance" },
    { id: "large", name: "Large (200+ employees)", icon: "🏗️", description: "Enterprise-grade policies with full compliance" }
];
