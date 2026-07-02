/**
 * Contract Templates Library for LegalOS
 * Contains all contract template definitions with structure, variables, and clauses
 */

import type { RiskLevel } from "./types";

// Contract Type enumeration
export type ContractTypeKey =
    | "nda_mutual"
    | "nda_one_way"
    | "employment"
    | "freelancer"
    | "vendor"
    | "service"
    | "saas"
    | "partnership"
    | "shareholder"
    | "consulting"
    | "custom";

export interface ContractTemplate {
    id: string;
    key: ContractTypeKey;
    name: string;
    shortName: string;
    description: string;
    category: TemplateCategory;
    icon: string;
    estimatedTime: string; // e.g., "2-3 mins"
    popularity: number; // 1-100
    defaultClauses: string[];
    requiredClauses: string[];
    variables: TemplateVariable[];
    Jurisdiction?: string; // Default jurisdiction
    color: string;
    bgColor: string;
    indianContext?: {
        act?: string;
        complianceNotes?: string[];
    };
}

export interface TemplateVariable {
    name: string;
    label: string;
    type: "text" | "number" | "date" | "select" | "boolean" | "currency" | "textarea";
    required: boolean;
    placeholder?: string;
    helpText?: string;
    options?: string[];
    defaultValue?: string;
    validation?: {
        min?: number;
        max?: number;
        pattern?: string;
        message?: string;
    };
    autoFill?: {
        source: "company" | "user" | "previous_contract";
        field?: string;
    };
    conditionalOn?: {
        variable: string;
        value: string;
    };
    step?: number; // Which wizard step this appears on
}

export type TemplateCategory =
    | "employment"
    | "business"
    | "hr"
    | "startup"
    | "legal"
    | "technology"
    | "finance";

export const CONTRACT_CATEGORIES: { id: TemplateCategory; name: string; icon: string }[] = [
    { id: "employment", name: "Employment", icon: "👔" },
    { id: "business", name: "Business", icon: "💼" },
    { id: "hr", name: "HR & People", icon: "👥" },
    { id: "startup", name: "Startup", icon: "🚀" },
    { id: "legal", name: "Legal", icon: "⚖️" },
    { id: "technology", name: "Technology", icon: "💻" },
    { id: "finance", name: "Finance", icon: "💰" },
];

// Indian States for jurisdiction
export const INDIAN_STATES = [
    "Andhra Pradesh", "Bihar", "Delhi", "Gujarat", "Haryana",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Punjab",
    "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal"
];

// All Contract Templates
export const CONTRACT_TEMPLATES: ContractTemplate[] = [
    // ============ NDA Templates ============
    {
        id: "nda_mutual",
        key: "nda_mutual",
        name: "Mutual Non-Disclosure Agreement",
        shortName: "Mutual NDA",
        description: "Bilateral NDA where both parties share confidential information",
        category: "legal",
        icon: "🔒",
        estimatedTime: "2-3 mins",
        popularity: 95,
        defaultClauses: ["confidentiality", "termination", "jurisdiction", "return_of_info", "entire_agreement"],
        requiredClauses: ["confidentiality", "jurisdiction", "termination"],
        variables: [
            { name: "company_name", label: "Your Company Name", type: "text", required: true, placeholder: "e.g., BrandMonk Technologies Pvt Ltd", step: 1, autoFill: { source: "company", field: "legalName" } },
            { name: "company_address", label: "Your Company Address", type: "textarea", required: true, step: 1, autoFill: { source: "company", field: "address" } },
            { name: "counterparty_name", label: "Other Party Name", type: "text", required: true, placeholder: "e.g., TechNova Solutions Pvt Ltd", step: 1 },
            { name: "counterparty_address", label: "Other Party Address", type: "textarea", required: true, step: 1 },
            { name: "purpose", label: "Purpose of Disclosure", type: "textarea", required: true, placeholder: "e.g., Evaluating a potential business partnership for software development", step: 2 },
            { name: "nda_type", label: "NDA Type", type: "select", required: true, options: ["Mutual (Bilateral)", "One-way (Unilateral)"], defaultValue: "Mutual (Bilateral)", step: 2 },
            { name: "duration", label: "Confidentiality Period", type: "select", required: true, options: ["2 years", "3 years", "5 years", "Perpetual"], defaultValue: "3 years", step: 3 },
            { name: "jurisdiction", label: "Governing State/Jurisdiction", type: "select", required: true, options: INDIAN_STATES, defaultValue: "Karnataka", step: 3 },
            { name: "arbitration", label: "Dispute Resolution", type: "boolean", required: false, defaultValue: "true", step: 3 },
        ],
        Jurisdiction: "India",
        color: "#8b5cf6",
        bgColor: "bg-violet-500/10",
        indianContext: {
            act: "Indian Contract Act, 1872",
            complianceNotes: [
                "Section 10: Agreements are valid if made by free consent of parties",
                "Section 17: Definition of fraud includes concealment of material facts",
            ],
        },
    },
    {
        id: "nda_one_way",
        key: "nda_one_way",
        name: "One-Way Non-Disclosure Agreement",
        shortName: "One-way NDA",
        description: "Unilateral NDA where only one party discloses confidential information",
        category: "legal",
        icon: "🔐",
        estimatedTime: "2-3 mins",
        popularity: 88,
        defaultClauses: ["confidentiality", "termination", "jurisdiction", "return_of_info", "entire_agreement"],
        requiredClauses: ["confidentiality", "jurisdiction", "termination"],
        variables: [
            { name: "disclosing_party", label: "Disclosing Party Name", type: "text", required: true, placeholder: "e.g., BrandMonk Technologies Pvt Ltd", step: 1 },
            { name: "disclosing_address", label: "Disclosing Party Address", type: "textarea", required: true, step: 1 },
            { name: "receiving_party", label: "Receiving Party Name", type: "text", required: true, placeholder: "e.g., Investor Name", step: 1 },
            { name: "receiving_address", label: "Receiving Party Address", type: "textarea", required: true, step: 1 },
            { name: "purpose", label: "Purpose of Disclosure", type: "textarea", required: true, placeholder: "e.g., Reviewing financial statements for due diligence", step: 2 },
            { name: "duration", label: "Confidentiality Period", type: "select", required: true, options: ["2 years", "3 years", "5 years", "Perpetual"], defaultValue: "3 years", step: 3 },
            { name: "jurisdiction", label: "Governing State/Jurisdiction", type: "select", required: true, options: INDIAN_STATES, defaultValue: "Karnataka", step: 3 },
        ],
        Jurisdiction: "India",
        color: "#8b5cf6",
        bgColor: "bg-violet-500/10",
        indianContext: {
            act: "Indian Contract Act, 1872",
        },
    },

    // ============ Employment Agreement ============
    {
        id: "employment",
        key: "employment",
        name: "Employment Agreement",
        shortName: "Employment",
        description: "Standard employment contract for Indian employees with probation, notice period, and HR compliance",
        category: "hr",
        icon: "👔",
        estimatedTime: "4-5 mins",
        popularity: 92,
        defaultClauses: ["termination", "notice", "confidentiality", "ip", "non_compete", "non_solicitation", "leave", "probation"],
        requiredClauses: ["termination", "notice", "confidentiality", "leave", "probation"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true, step: 1, autoFill: { source: "company", field: "legalName" } },
            { name: "company_address", label: "Company Address", type: "textarea", required: true, step: 1, autoFill: { source: "company", field: "address" } },
            { name: "employer_gstin", label: "Company GSTIN", type: "text", required: false, step: 1, autoFill: { source: "company", field: "gstin" } },
            { name: "employee_name", label: "Employee Full Name", type: "text", required: true, placeholder: "e.g., Rohan Mehta", step: 2 },
            { name: "employee_email", label: "Employee Email", type: "text", required: true, placeholder: "e.g., rohan@example.com", step: 2 },
            { name: "employee_pan", label: "Employee PAN", type: "text", required: false, placeholder: "e.g., ABCDE1234F", step: 2 },
            { name: "designation", label: "Designation/Position", type: "text", required: true, placeholder: "e.g., Senior Software Engineer", step: 3 },
            { name: "department", label: "Department", type: "text", required: true, placeholder: "e.g., Engineering", step: 3 },
            { name: "reporting_to", label: "Reporting To", type: "text", required: true, placeholder: "e.g., Engineering Manager", step: 3 },
            { name: "date_of_joining", label: "Date of Joining", type: "date", required: true, step: 4 },
            { name: "work_location", label: "Work Location", type: "select", required: true, options: ["Bengaluru - Indiranagar Office", "Remote (Pan-India)", "Hybrid", "Mumbai Office", "Pune Office"], step: 4 },
            { name: "ctc", label: "Cost to Company (CTC) in INR", type: "currency", required: true, placeholder: "e.g., 1500000", step: 5 },
            { name: "base_salary", label: "Base Salary Component (INR)", type: "currency", required: true, step: 5 },
            { name: "probation", label: "Probation Period", type: "select", required: true, options: ["3 months", "6 months"], defaultValue: "6 months", step: 5 },
            { name: "notice_period", label: "Notice Period (Both Parties)", type: "select", required: true, options: ["30 days", "60 days", "90 days"], defaultValue: "30 days", step: 5 },
            { name: "notice_period_buyout", label: "Notice Period Buyout Allowed", type: "boolean", required: false, defaultValue: "true", step: 5 },
            { name: "bond_period", label: "Bond/Service Agreement (Months)", type: "number", required: false, step: 5 },
            { name: "esop_grant", label: "ESOP Grant (Number of Shares)", type: "number", required: false, step: 5 },
            { name: "leaves_annual", label: "Annual Leave Days", type: "number", required: false, defaultValue: "24", step: 6 },
            { name: "leaves_sick", label: "Sick Leave Days", type: "number", required: false, defaultValue: "12", step: 6 },
            { name: "working_hours", label: "Working Hours per Week", type: "number", required: false, defaultValue: "40", step: 6 },
            { name: "remote_work_policy", label: "Remote Work Allowed", type: "boolean", required: false, defaultValue: "true", step: 6 },
        ],
        Jurisdiction: "India",
        color: "#3b82f6",
        bgColor: "bg-blue-500/10",
        indianContext: {
            act: "Industrial Employment (Standing Orders) Act, 1946; Shops & Establishment Act",
            complianceNotes: [
                "EPF Act 1952 - Applicable if employee salary exceeds ₹15,000",
                "ESIC Act 1948 - Applicable if employee salary is below ₹21,000",
                "Payment of Gratuity Act 1972 - Applicable after 5 years of continuous service",
            ],
        },
    },

    // ============ Freelancer Agreement ============
    {
        id: "freelancer",
        key: "freelancer",
        name: "Freelancer Agreement",
        shortName: "Freelancer",
        description: "Independent contractor agreement for freelancers with deliverables, payment terms, and IP assignment",
        category: "business",
        icon: "💻",
        estimatedTime: "3-4 mins",
        popularity: 85,
        defaultClauses: ["payment", "termination", "ip", "confidentiality", "non_solicitation", "independent_contractor"],
        requiredClauses: ["payment", "termination", "ip", "confidentiality"],
        variables: [
            { name: "company_name", label: "Company/Client Name", type: "text", required: true, step: 1, autoFill: { source: "company", field: "legalName" } },
            { name: "freelancer_name", label: "Freelancer Name", type: "text", required: true, placeholder: "e.g., Priya Patel", step: 1 },
            { name: "freelancer_email", label: "Freelancer Email", type: "text", required: true, step: 1 },
            { name: "freelancer_pan", label: "Freelancer PAN", type: "text", required: false, step: 1 },
            { name: "freelancer_address", label: "Freelancer Address", type: "textarea", required: true, step: 1 },
            { name: "project_name", label: "Project/Engagement Name", type: "text", required: true, placeholder: "e.g., Website Redesign Project", step: 2 },
            { name: "project_description", label: "Project Description", type: "textarea", required: true, step: 2 },
            { name: "deliverables", label: "Key Deliverables", type: "textarea", required: true, placeholder: "List all deliverables with acceptance criteria", step: 2 },
            { name: "start_date", label: "Start Date", type: "date", required: true, step: 3 },
            { name: "end_date", label: "End Date / Deadline", type: "date", required: true, step: 3 },
            { name: "payment_amount", label: "Total Fee (INR)", type: "currency", required: true, step: 4 },
            { name: "payment_schedule", label: "Payment Schedule", type: "select", required: true, options: ["100% on completion", "50% upfront, 50% on completion", "50% upfront, 25% mid-point, 25% completion", "Monthly milestones", "Bi-weekly payments", "On deliverables acceptance"], step: 4 },
            { name: "ip_ownership", label: "IP Ownership", type: "select", required: true, options: ["Client owns all IP", "Freelancer retains background IP", "Joint ownership"], defaultValue: "Client owns all IP", step: 5 },
            { name: "tds_deduction", label: "TDS Deduction Required", type: "boolean", required: true, defaultValue: "true", step: 5 },
            { name: "tds_percentage", label: "TDS Percentage", type: "select", required: false, options: ["10%", "20%"], defaultValue: "10%", conditionalOn: { variable: "tds_deduction", value: "true" }, step: 5 },
        ],
        Jurisdiction: "India",
        color: "#10b981",
        bgColor: "bg-emerald-500/10",
        indianContext: {
            act: "Indian Contract Act, 1872; Income Tax Act 1961",
            complianceNotes: [
                "TDS @ 10% on payments exceeding ₹30,000 to individual freelancers (if PAN provided)",
                "TDS @ 20% if PAN not provided",
                "Freelancer should issue invoice with GSTIN if registered",
            ],
        },
    },

    // ============ Vendor Agreement ============
    {
        id: "vendor",
        key: "vendor",
        name: "Vendor Agreement",
        shortName: "Vendor",
        description: "Supply/vendor agreement with payment terms, delivery schedules, and quality standards",
        category: "business",
        icon: "📦",
        estimatedTime: "4-5 mins",
        popularity: 78,
        defaultClauses: ["payment", "termination", "liability", "indemnity", "confidentiality", "quality", "delivery"],
        requiredClauses: ["payment", "termination", "liability", "delivery"],
        variables: [
            { name: "company_name", label: "Your Company Name", type: "text", required: true, step: 1, autoFill: { source: "company", field: "legalName" } },
            { name: "vendor_name", label: "Vendor Name", type: "text", required: true, placeholder: "e.g., Kaveri Textiles Ltd", step: 1 },
            { name: "vendor_email", label: "Vendor Contact Email", type: "text", required: true, step: 1 },
            { name: "vendor_gstin", label: "Vendor GSTIN", type: "text", required: true, step: 1 },
            { name: "vendor_address", label: "Vendor Address", type: "textarea", required: true, step: 1 },
            { name: "contract_value", label: "Total Contract Value (INR)", type: "currency", required: true, step: 2 },
            { name: "payment_terms", label: "Payment Terms", type: "select", required: true, options: ["30 days from invoice", "45 days from invoice", "60 days from invoice", "On delivery", "50% advance, 50% on completion"], step: 2 },
            { name: "contract_start", label: "Contract Start Date", type: "date", required: true, step: 3 },
            { name: "contract_end", label: "Contract End Date", type: "date", required: true, step: 3 },
            { name: "renewal_type", label: "Auto Renewal", type: "boolean", required: false, defaultValue: "false", step: 3 },
            { name: "products_services", label: "Products/Services Supplied", type: "textarea", required: true, step: 4 },
            { name: "quality_standards", label: "Quality Standards", type: "textarea", required: false, step: 4 },
            { name: "delivery_schedule", label: "Delivery Schedule", type: "textarea", required: true, step: 4 },
            { name: "warranty_period", label: "Warranty Period", type: "select", required: false, options: ["No warranty", "30 days", "90 days", "6 months", "1 year"], step: 4 },
        ],
        Jurisdiction: "India",
        color: "#f59e0b",
        bgColor: "bg-amber-500/10",
        indianContext: {
            act: "Sale of Goods Act 1930; Indian Contract Act 1872",
            complianceNotes: [
                "GSTInput tax credit can be claimed on vendor payments",
                "Maintain proper invoices for GST compliance",
            ],
        },
    },

    // ============ Service Agreement ============
    {
        id: "service",
        key: "service",
        name: "Service Agreement",
        shortName: "Service",
        description: "General services agreement with SLA, deliverables, and performance standards",
        category: "business",
        icon: "⚙️",
        estimatedTime: "4-5 mins",
        popularity: 82,
        defaultClauses: ["payment", "termination", "liability", "indemnity", "confidentiality", "sla", "ip"],
        requiredClauses: ["payment", "termination", "liability", "sla"],
        variables: [
            { name: "company_name", label: "Service Provider Company", type: "text", required: true, step: 1, autoFill: { source: "company", field: "legalName" } },
            { name: "client_name", label: "Client Company Name", type: "text", required: true, step: 1 },
            { name: "services_description", label: "Services Description", type: "textarea", required: true, step: 2 },
            { name: "sla_metrics", label: "SLA Performance Metrics", type: "textarea", required: true, step: 2 },
            { name: "contract_value", label: "Annual/Monthly Fee (INR)", type: "currency", required: true, step: 3 },
            { name: "billing_cycle", label: "Billing Cycle", type: "select", required: true, options: ["Monthly in advance", "Monthly in arrears", "Quarterly in advance", "Annual upfront"], step: 3 },
            { name: "contract_start", label: "Start Date", type: "date", required: true, step: 4 },
            { name: "contract_end", label: "End Date", type: "date", required: true, step: 4 },
            { name: "termination_notice", label: "Termination Notice Period", type: "select", required: true, options: ["30 days", "60 days", "90 days"], defaultValue: "30 days", step: 4 },
        ],
        Jurisdiction: "India",
        color: "#6366f1",
        bgColor: "bg-indigo-500/10",
    },

    // ============ SaaS Agreement ============
    {
        id: "saas",
        key: "saas",
        name: "SaaS Subscription Agreement",
        shortName: "SaaS",
        description: "Software-as-a-Service subscription with usage terms, data protection, and uptime guarantees",
        category: "technology",
        icon: "☁️",
        estimatedTime: "5-6 mins",
        popularity: 88,
        defaultClauses: ["payment", "termination", "liability", "indemnity", "confidentiality", "data_protection", "ip", "sla"],
        requiredClauses: ["payment", "termination", "data_protection", "ip"],
        variables: [
            { name: "provider_name", label: "SaaS Provider Name", type: "text", required: true, step: 1, autoFill: { source: "company", field: "legalName" } },
            { name: "customer_name", label: "Customer Name", type: "text", required: true, step: 1 },
            { name: "customer_email", label: "Customer Email", type: "text", required: true, step: 1 },
            { name: "software_name", label: "Software/Platform Name", type: "text", required: true, step: 2 },
            { name: "subscription_plan", label: "Subscription Plan", type: "select", required: true, options: ["Starter", "Professional", "Enterprise", "Custom"], step: 2 },
            { name: "number_of_users", label: "Number of Users", type: "number", required: true, step: 2 },
            { name: "annual_mrr", label: "Monthly/Annual Fee (INR)", type: "currency", required: true, step: 3 },
            { name: "billing_cycle", label: "Billing Cycle", type: "select", required: true, options: ["Monthly", "Annual (2 months free)", "Multi-year"], defaultValue: "Annual (2 months free)", step: 3 },
            { name: "data_location", label: "Data Storage Location", type: "select", required: true, options: ["India", "USA", "EU", "Singapore"], defaultValue: "India", step: 4 },
            { name: "uptime_sla", label: "Uptime SLA", type: "select", required: true, options: ["99.5%", "99.9%", "99.99%"], defaultValue: "99.9%", step: 4 },
            { name: "support_level", label: "Support Level", type: "select", required: true, options: ["Email only", "Email + Phone", "24/7 Dedicated Support", "Priority Support"], step: 4 },
            { name: "contract_start", label: "Subscription Start", type: "date", required: true, step: 5 },
        ],
        Jurisdiction: "India",
        color: "#06b6d4",
        bgColor: "bg-cyan-500/10",
        indianContext: {
            act: "Information Technology Act 2000; SPDI Rules",
            complianceNotes: [
                "Data protection under SPDI Rules (Sensitive Personal Data)",
                "Consider PDPB compliance once enacted",
            ],
        },
    },

    // ============ Partnership Agreement ============
    {
        id: "partnership",
        key: "partnership",
        name: "Partnership Agreement",
        shortName: "Partnership",
        description: "Business partnership agreement defining roles, profit sharing, and governance",
        category: "startup",
        icon: "🤝",
        estimatedTime: "6-8 mins",
        popularity: 65,
        defaultClauses: ["termination", "liability", "indemnity", "confidentiality", "non_compete", "dispute_resolution", "partnership_governance"],
        requiredClauses: ["termination", "liability", "partnership_governance"],
        variables: [
            { name: "partnership_name", label: "Partnership Name", type: "text", required: true, placeholder: "e.g., BrandMonk & Co. Partnership", step: 1 },
            { name: "partner_1_name", label: "Partner 1 Name", type: "text", required: true, step: 1 },
            { name: "partner_1_address", label: "Partner 1 Address", type: "textarea", required: true, step: 1 },
            { name: "partner_2_name", label: "Partner 2 Name", type: "text", required: true, step: 1 },
            { name: "partner_2_address", label: "Partner 2 Address", type: "textarea", required: true, step: 1 },
            { name: "partnership_type", label: "Partnership Type", type: "select", required: true, options: ["General Partnership", "Limited Liability Partnership (LLP)", "Profit Sharing Arrangement"], step: 2 },
            { name: "business_description", label: "Business Description", type: "textarea", required: true, step: 2 },
            { name: "capital_contribution", label: "Total Capital Contribution (INR)", type: "currency", required: true, step: 3 },
            { name: "profit_sharing", label: "Profit Sharing Ratio", type: "text", required: true, placeholder: "e.g., 60:40 or 50:50", step: 3 },
            { name: "partner_1_contribution", label: "Partner 1 Contribution (INR)", type: "currency", required: true, step: 3 },
            { name: "partner_2_contribution", label: "Partner 2 Contribution (INR)", type: "currency", required: true, step: 3 },
            { name: "management_roles", label: "Management & Roles", type: "textarea", required: true, step: 4 },
            { name: "decision_making", label: "Decision Making Process", type: "textarea", required: true, step: 4 },
            { name: "bank_account", label: "Partnership Bank Account", type: "text", required: false, step: 4 },
        ],
        Jurisdiction: "India",
        color: "#ec4899",
        bgColor: "bg-pink-500/10",
        indianContext: {
            act: "Partnership Act 1932; Limited Liability Partnership Act 2008",
            complianceNotes: [
                "Partnerships must register with Registrar of Firms",
                "LLP must have Designated Partners with DIN",
            ],
        },
    },

    // ============ Shareholder Agreement ============
    {
        id: "shareholder",
        key: "shareholder",
        name: "Shareholder Agreement",
        shortName: "Shareholder",
        description: "Shareholder agreement covering equity, governance, exit terms, and investor rights",
        category: "startup",
        icon: "📊",
        estimatedTime: "8-10 mins",
        popularity: 72,
        defaultClauses: ["termination", "liability", "indemnity", "confidentiality", "non_compete", "dispute_resolution", "anti_dilution", "Liquidation_preference", "voting_rights", "drag_along", "tag_along"],
        requiredClauses: ["termination", "Liquidation_preference", "voting_rights"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true, step: 1, autoFill: { source: "company", field: "legalName" } },
            { name: "company_cin", label: "Company CIN", type: "text", required: true, step: 1, autoFill: { source: "company", field: "cin" } },
            { name: "shareholder_1", label: "Shareholder/Investor Name", type: "text", required: true, step: 2 },
            { name: "shareholder_1_type", label: "Shareholder Type", type: "select", required: true, options: ["Founder", "Investor", "Employee", "Strategic Partner"], step: 2 },
            { name: "shares_held", label: "Number of Shares", type: "number", required: true, step: 2 },
            { name: "shareholding_percentage", label: "Shareholding Percentage", type: "number", required: true, step: 2 },
            { name: "investment_amount", label: "Investment Amount (INR)", type: "currency", required: false, step: 3 },
            { name: "share_price", label: "Price per Share (INR)", type: "currency", required: false, step: 3 },
            { name: "pre_money_valuation", label: "Pre-money Valuation (INR)", type: "currency", required: false, step: 3 },
            { name: "round_name", label: "Funding Round", type: "text", required: false, placeholder: "e.g., Series A, Seed", step: 3 },
            { name: "Liquidation_multiplier", label: "Liquidation Preference", type: "select", required: false, options: ["1x non-participating", "1x participating", "2x non-participating", "2x participating"], step: 4 },
            { name: "anti_dilution", label: "Anti-dilution Protection", type: "select", required: false, options: ["Full ratchet", "Weighted average (broad-based)", "Weighted average (narrow-based)", "None"], step: 4 },
            { name: "board_seats", label: "Board Seat Rights", type: "number", required: false, step: 4 },
            { name: "veto_rights", label: "Reserved Matters/Veto Rights", type: "textarea", required: false, step: 4 },
        ],
        Jurisdiction: "India",
        color: "#14b8a6",
        bgColor: "bg-teal-500/10",
        indianContext: {
            act: "Companies Act 2013; SEBI Regulations",
            complianceNotes: [
                "Shareholder agreements must comply with Companies Act 2013",
                "SEBI (ICDR) regulations for listed companies",
                "Preferential allotment rules under Companies Act",
            ],
        },
    },

    // ============ Consulting Agreement ============
    {
        id: "consulting",
        key: "consulting",
        name: "Consulting Agreement",
        shortName: "Consulting",
        description: "Professional consulting engagement with scope, fees, and deliverable milestones",
        category: "business",
        icon: "📋",
        estimatedTime: "3-4 mins",
        popularity: 80,
        defaultClauses: ["payment", "termination", "ip", "confidentiality", "non_solicitation", "independent_contractor", "scope_of_work"],
        requiredClauses: ["payment", "termination", "scope_of_work", "confidentiality"],
        variables: [
            { name: "company_name", label: "Company Name", type: "text", required: true, step: 1, autoFill: { source: "company", field: "legalName" } },
            { name: "consultant_name", label: "Consultant/Consulting Firm Name", type: "text", required: true, step: 1 },
            { name: "consultant_email", label: "Consultant Email", type: "text", required: true, step: 1 },
            { name: "consultant_pan", label: "Consultant PAN", type: "text", required: false, step: 1 },
            { name: "engagement_name", label: "Engagement Name", type: "text", required: true, placeholder: "e.g., Digital Transformation Advisory", step: 2 },
            { name: "scope_of_work", label: "Scope of Work", type: "textarea", required: true, step: 2 },
            { name: "deliverables", label: "Key Deliverables", type: "textarea", required: true, step: 2 },
            { name: "consulting_fee", label: "Consulting Fee (INR)", type: "currency", required: true, step: 3 },
            { name: "fee_type", label: "Fee Type", type: "select", required: true, options: ["Fixed fee", "Time & Materials", "Monthly retainer", "Success fee (% of deal)"], step: 3 },
            { name: "payment_terms", label: "Payment Terms", type: "select", required: true, options: ["Monthly in advance", "50% upfront, 50% completion", "Net 30 days from invoice", "Milestone-based"], step: 3 },
            { name: "engagement_start", label: "Engagement Start", type: "date", required: true, step: 4 },
            { name: "engagement_end", label: "Engagement End", type: "date", required: true, step: 4 },
            { name: "hours_per_month", label: "Expected Hours/Month", type: "number", required: false, step: 4 },
            { name: "exclusivity", label: "Exclusivity Required", type: "boolean", required: false, defaultValue: "false", step: 5 },
            { name: "non_solicit_period", label: "Non-Solicit Period (Months)", type: "number", required: false, step: 5 },
        ],
        Jurisdiction: "India",
        color: "#8b5cf6",
        bgColor: "bg-violet-500/10",
        indianContext: {
            act: "Indian Contract Act 1872; Service Tax/ GST provisions",
            complianceNotes: [
                "Consultant must register for GST if turnover exceeds ₹20 lakhs",
                "TDS deductible on payments to consultants under Section 194J",
            ],
        },
    },

    // ============ Custom Agreement ============
    {
        id: "custom",
        key: "custom",
        name: "Custom Agreement",
        shortName: "Custom",
        description: "Build a custom agreement from scratch with your own clauses and variables",
        category: "legal",
        icon: "📝",
        estimatedTime: "10+ mins",
        popularity: 50,
        defaultClauses: ["confidentiality", "termination", "jurisdiction", "entire_agreement"],
        requiredClauses: ["termination", "jurisdiction"],
        variables: [
            { name: "agreement_title", label: "Agreement Title", type: "text", required: true, placeholder: "e.g., Strategic Alliance Agreement", step: 1 },
            { name: "party_a_name", label: "Party A Name", type: "text", required: true, step: 1 },
            { name: "party_a_address", label: "Party A Address", type: "textarea", required: true, step: 1 },
            { name: "party_b_name", label: "Party B Name", type: "text", required: true, step: 1 },
            { name: "party_b_address", label: "Party B Address", type: "textarea", required: true, step: 1 },
            { name: "agreement_purpose", label: "Purpose of Agreement", type: "textarea", required: true, step: 2 },
            { name: "key_terms", label: "Key Terms & Conditions", type: "textarea", required: true, step: 2 },
            { name: "consideration", label: "Consideration/Payment Terms", type: "textarea", required: false, step: 3 },
            { name: "term_start", label: "Term Start Date", type: "date", required: true, step: 4 },
            { name: "term_end", label: "Term End Date", type: "date", required: false, step: 4 },
            { name: "jurisdiction", label: "Governing Jurisdiction", type: "select", required: true, options: INDIAN_STATES, defaultValue: "Karnataka", step: 5 },
        ],
        Jurisdiction: "India",
        color: "#64748b",
        bgColor: "bg-slate-500/10",
    },
];

// Helper functions
export function getTemplateById(id: string): ContractTemplate | undefined {
    return CONTRACT_TEMPLATES.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: TemplateCategory): ContractTemplate[] {
    return CONTRACT_TEMPLATES.filter((t) => t.category === category);
}

export function getPopularTemplates(limit: number = 5): ContractTemplate[] {
    return [...CONTRACT_TEMPLATES].sort((a, b) => b.popularity - a.popularity).slice(0, limit);
}

export function getTemplatesBySearch(query: string): ContractTemplate[] {
    const lowerQuery = query.toLowerCase();
    return CONTRACT_TEMPLATES.filter(
        (t) =>
            t.name.toLowerCase().includes(lowerQuery) ||
            t.shortName.toLowerCase().includes(lowerQuery) ||
            t.description.toLowerCase().includes(lowerQuery)
    );
}

// Generate wizard steps for a template
export interface WizardStep {
    number: number;
    title: string;
    description: string;
    variables: TemplateVariable[];
}

export function getWizardSteps(template: ContractTemplate): WizardStep[] {
    const steps: Map<number, WizardStep> = new Map();

    template.variables.forEach((variable) => {
        const stepNumber = variable.step || 1;
        if (!steps.has(stepNumber)) {
            steps.set(stepNumber, {
                number: stepNumber,
                title: getStepTitle(template.key, stepNumber),
                description: getStepDescription(template.key, stepNumber),
                variables: [],
            });
        }
        steps.get(stepNumber)!.variables.push(variable);
    });

    return Array.from(steps.values()).sort((a, b) => a.number - b.number);
}

function getStepTitle(templateKey: ContractTypeKey, step: number): string {
    const titles: Record<ContractTypeKey, Record<number, string>> = {
        nda_mutual: { 1: "Parties", 2: "Purpose & Type", 3: "Terms & Jurisdiction" },
        nda_one_way: { 1: "Parties", 2: "Purpose", 3: "Terms & Jurisdiction" },
        employment: { 1: "Company Details", 2: "Employee Details", 3: "Role & Position", 4: "Joining & Work", 5: "Compensation", 6: "Leave & Benefits" },
        freelancer: { 1: "Parties", 2: "Project Scope", 3: "Timeline", 4: "Payment Terms", 5: "IP & Compliance" },
        vendor: { 1: "Vendor Details", 2: "Commercial Terms", 3: "Contract Period", 4: "Quality & Delivery" },
        service: { 1: "Parties", 2: "Services & SLA", 3: "Fees & Billing", 4: "Term & Termination" },
        saas: { 1: "Parties", 2: "Subscription Details", 3: "Pricing", 4: "Data & Support", 5: "Term" },
        partnership: { 1: "Parties", 2: "Business Details", 3: "Capital & Profit", 4: "Governance" },
        shareholder: { 1: "Company Details", 2: "Shareholding", 3: "Investment Terms", 4: "Investor Rights" },
        consulting: { 1: "Parties", 2: "Engagement Scope", 3: "Fees", 4: "Timeline", 5: "Exclusivity" },
        custom: { 1: "Parties", 2: "Purpose & Terms", 3: "Consideration", 4: "Term", 5: "Jurisdiction" },
    };
    return titles[templateKey]?.[step] || `Step ${step}`;
}

function getStepDescription(templateKey: ContractTypeKey, step: number): string {
    const descriptions: Record<ContractTypeKey, Record<number, string>> = {
        nda_mutual: { 1: "Enter the names and addresses of both parties", 2: "Define the purpose and select NDA type", 3: "Set confidentiality duration and governing law" },
        nda_one_way: { 1: "Enter disclosing and receiving party details", 2: "Define what confidential information will be shared", 3: "Set duration and jurisdiction" },
        employment: { 1: "Your company information", 2: "Employee personal details", 3: "Job title, department, reporting structure", 4: "Start date and work location", 5: "Salary components, probation, notice period", 6: "Leave policy and work arrangements" },
        freelancer: { 1: "Client and freelancer details", 2: "Project description and deliverables", 3: "Start and end dates", 4: "Fee amount and payment schedule", 5: "IP ownership and TDS compliance" },
        vendor: { 1: "Vendor company registration details", 2: "Contract value and payment terms", 3: "Contract period and renewal terms", 4: "Quality standards and warranty" },
        service: { 1: "Service provider and client details", 2: "Services description and performance metrics", 3: "Fees and billing frequency", 4: "Term and termination notice" },
        saas: { 1: "SaaS provider and customer details", 2: "Software name, plan, and user count", 3: "Subscription fee and billing", 4: "Data location and support level", 5: "Subscription start date" },
        partnership: { 1: "Partnership firm and partner details", 2: "Nature of partnership business", 3: "Capital contributions and profit sharing", 4: "Management roles and decision making" },
        shareholder: { 1: "Company name and CIN", 2: "Shareholder details and equity stake", 3: "Investment amount and valuation", 4: "Liquidation, anti-dilution, and board rights" },
        consulting: { 1: "Company and consultant details", 2: "Scope of work and deliverables", 3: "Consulting fee and payment terms", 4: "Engagement timeline", 5: "Exclusivity and non-solicit terms" },
        custom: { 1: "Enter both parties' details", 2: "Define purpose and key terms", 3: "Enter consideration/payment details", 4: "Set agreement term", 5: "Select governing jurisdiction" },
    };
    return descriptions[templateKey]?.[step] || "";
}
