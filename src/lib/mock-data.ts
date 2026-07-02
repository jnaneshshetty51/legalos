import type {
    Company,
    Contract,
    ComplianceTask,
    Document,
    ChatMessage,
    Template,
    User,
    ContractVersion,
    Clause,
    Notification
} from "./types";

// Mock Users
export const MOCK_USERS: User[] = [
    {
        id: "user_1",
        name: "Jnanesh Shetty",
        email: "jnanesh@brandmonk.in",
        role: "founder",
        createdAt: new Date("2024-01-15"),
    },
    {
        id: "user_2",
        name: "Ananya Rao",
        email: "ananya@brandmonk.in",
        role: "legal",
        createdAt: new Date("2024-02-01"),
    },
    {
        id: "user_3",
        name: "Vikram Nair",
        email: "vikram@brandmonk.in",
        role: "legal",
        createdAt: new Date("2024-02-15"),
    },
];

// Mock Companies
export const MOCK_COMPANIES: Company[] = [
    {
        id: "company_1",
        name: "BrandMonk Technologies",
        type: "private_limited",
        gstin: "29ABCDE1234F1Z5",
        pan: "AABCB1234P",
        cin: "U72900KA2022PTC161204",
        state: "Karnataka",
        address: "Indiranagar, Bengaluru",
        city: "Bengaluru",
        pincode: "560038",
        industry: "Technology & Software",
        size: "2-10",
        foundedDate: new Date("2022-04-01"),
        aiPreferences: {
            defaultJurisdiction: "Karnataka",
            defaultArbitrationCity: "Bengaluru",
            standardNoticePeriod: "30 days",
            preferredClauses: ["confidentiality", "termination", "ip"],
            approvedTemplates: ["nda_standard", "employment_standard"],
        },
        createdAt: new Date("2022-04-01"),
        updatedAt: new Date("2024-12-01"),
    },
    {
        id: "company_2",
        name: "AstraVeda Healthcare",
        type: "private_limited",
        gstin: "29XYZAB1234C2D6",
        pan: "XXXXX0000X",
        cin: "U85110KA2019PTC102833",
        state: "Karnataka",
        address: "MG Road",
        city: "Bengaluru",
        pincode: "560001",
        industry: "Healthcare & Pharmaceuticals",
        size: "11-50",
        foundedDate: new Date("2019-06-15"),
        aiPreferences: {
            defaultJurisdiction: "Karnataka",
            defaultArbitrationCity: "Bengaluru",
            standardNoticePeriod: "60 days",
            preferredClauses: ["confidentiality", "termination", "ip", "non_compete"],
            approvedTemplates: ["nda_standard", "msa_standard"],
        },
        createdAt: new Date("2019-06-15"),
        updatedAt: new Date("2024-11-15"),
    },
];

// Mock Contracts
export const MOCK_CONTRACTS: Contract[] = [
    {
        id: "contract_1",
        companyId: "company_1",
        name: "Master Services Agreement",
        type: "msa",
        status: "signed",
        parties: [
            { name: "TechNova Solutions Pvt Ltd", type: "company", email: "legal@technova.in" },
            { name: "BrandMonk Technologies", type: "company" },
        ],
        value: "₹48,00,000 / yr",
        riskScore: 25,
        expiryDate: new Date("2025-08-15"),
        owner: "user_2",
        tags: ["Auto-renew", "Tier-1"],
        currentVersionId: "version_1",
        createdAt: new Date("2024-08-15"),
        updatedAt: new Date("2024-12-20"),
    },
    {
        id: "contract_2",
        companyId: "company_1",
        name: "Mutual Non-Disclosure Agreement",
        type: "nda",
        status: "review",
        parties: [
            { name: "BluePeak Logistics", type: "company", email: "contracts@bluepeak.in" },
            { name: "BrandMonk Technologies", type: "company" },
        ],
        owner: "user_3",
        tags: ["Inbound"],
        currentVersionId: "version_2",
        createdAt: new Date("2024-12-18"),
        updatedAt: new Date("2024-12-18"),
    },
    {
        id: "contract_3",
        companyId: "company_1",
        name: "SaaS Subscription Agreement",
        type: "saas",
        status: "signed",
        parties: [
            { name: "AstraVeda Healthcare", type: "company", email: "legal@astraveda.in" },
            { name: "BrandMonk Technologies", type: "company" },
        ],
        value: "₹12,50,000 / yr",
        riskScore: 20,
        expiryDate: new Date("2025-06-30"),
        owner: "user_2",
        tags: ["Customer"],
        currentVersionId: "version_3",
        createdAt: new Date("2024-06-30"),
        updatedAt: new Date("2024-12-15"),
    },
    {
        id: "contract_4",
        companyId: "company_1",
        name: "Vendor Supply Agreement",
        type: "vendor",
        status: "review",
        parties: [
            { name: "Kaveri Textiles", type: "company", email: "purchase@kaveri.in" },
            { name: "BrandMonk Technologies", type: "company" },
        ],
        value: "₹22,00,000",
        riskScore: 75,
        expiryDate: new Date("2025-01-05"),
        owner: "user_3",
        tags: ["Expires in 14d"],
        currentVersionId: "version_4",
        createdAt: new Date("2024-07-05"),
        updatedAt: new Date("2024-12-16"),
    },
    {
        id: "contract_5",
        companyId: "company_1",
        name: "Share Subscription Agreement",
        type: "shareholder",
        status: "review",
        parties: [
            { name: "Meridian Capital Advisors", type: "company", email: "legal@meridiancap.in" },
            { name: "BrandMonk Technologies", type: "company" },
        ],
        value: "₹3.5 Cr",
        riskScore: 80,
        owner: "user_1",
        tags: ["Funding", "Confidential"],
        currentVersionId: "version_5",
        createdAt: new Date("2024-12-17"),
        updatedAt: new Date("2024-12-18"),
    },
    {
        id: "contract_6",
        companyId: "company_1",
        name: "Employment Agreement",
        type: "employment",
        status: "signed",
        parties: [
            { name: "Rohan Mehta — Sr. Engineer", type: "individual", email: "rohan@brandmonk.in" },
            { name: "BrandMonk Technologies", type: "company" },
        ],
        owner: "user_2",
        tags: ["ESOP"],
        currentVersionId: "version_6",
        createdAt: new Date("2024-11-01"),
        updatedAt: new Date("2024-11-15"),
    },
    {
        id: "contract_7",
        companyId: "company_1",
        name: "Founders' Agreement",
        type: "shareholder",
        status: "draft",
        parties: [
            { name: "Jnanesh Shetty", type: "individual" },
            { name: "Co-Founder", type: "individual" },
        ],
        owner: "user_1",
        tags: ["Cap table"],
        currentVersionId: "version_7",
        createdAt: new Date("2024-12-10"),
        updatedAt: new Date("2024-12-15"),
    },
    {
        id: "contract_8",
        companyId: "company_1",
        name: "Commercial Lease Deed",
        type: "lease",
        status: "signed",
        parties: [
            { name: "Indus Mobility (Landlord)", type: "company" },
            { name: "BrandMonk Technologies", type: "company" },
        ],
        value: "₹1,85,000 / mo",
        riskScore: 15,
        expiryDate: new Date("2025-11-30"),
        owner: "user_2",
        tags: ["Bengaluru"],
        currentVersionId: "version_8",
        createdAt: new Date("2023-12-01"),
        updatedAt: new Date("2024-11-30"),
    },
];

// Mock Compliance Tasks
export const MOCK_COMPLIANCE_TASKS: ComplianceTask[] = [
    {
        id: "compliance_1",
        companyId: "company_1",
        type: "gst",
        title: "GSTR-3B Filing — June",
        description: "Monthly GSTR-3B return for June 2024",
        deadline: new Date("2024-07-20"),
        status: "pending",
        documentsRequired: ["Sales invoices", "Purchase invoices", "Expense receipts"],
        governmentLink: "https://www.gst.gov.in",
        responsibleUserId: "user_1",
        createdAt: new Date("2024-07-01"),
    },
    {
        id: "compliance_2",
        companyId: "company_1",
        type: "tds",
        title: "TDS Payment — Q1 FY26",
        description: "Quarterly TDS deposit for Q1 FY 2025-26",
        deadline: new Date("2024-07-07"),
        status: "pending",
        documentsRequired: ["TDS certificates", "Payment challan"],
        governmentLink: "https://www.tdscpc.gov.in",
        responsibleUserId: "user_1",
        createdAt: new Date("2024-06-30"),
    },
    {
        id: "compliance_3",
        companyId: "company_1",
        type: "pf",
        title: "PF & ESI Remittance",
        description: "Monthly PF and ESI contribution",
        deadline: new Date("2024-07-15"),
        status: "pending",
        documentsRequired: ["PF enrollment", "Salary registers"],
        governmentLink: "https://www.epfindia.gov.in",
        responsibleUserId: "user_2",
        createdAt: new Date("2024-07-01"),
    },
    {
        id: "compliance_4",
        companyId: "company_1",
        type: "roc",
        title: "Board Meeting Minutes — Q1",
        description: "Q1 FY 2024-25 board meeting minutes filing",
        deadline: new Date("2024-06-30"),
        status: "overdue",
        documentsRequired: ["Board meeting agenda", "Minutes", "Attendance sheet"],
        governmentLink: "https://www.mca.gov.in",
        responsibleUserId: "user_1",
        createdAt: new Date("2024-06-15"),
    },
    {
        id: "compliance_5",
        companyId: "company_1",
        type: "director_kyc",
        title: "Director KYC (DIR-3)",
        description: "Annual KYC verification for directors",
        deadline: new Date("2024-09-30"),
        status: "upcoming",
        documentsRequired: ["DIN", "Aadhaar", "PAN", "Passport size photo"],
        governmentLink: "https://www.mca.gov.in",
        responsibleUserId: "user_1",
        createdAt: new Date("2024-01-01"),
    },
];

// Mock Documents
export const MOCK_DOCUMENTS: Document[] = [
    {
        id: "doc_1",
        companyId: "company_1",
        contractId: "contract_1",
        name: "MSA — TechNova (signed).pdf",
        type: "pdf",
        folder: "contracts",
        tags: ["signed", "vendor"],
        fileUrl: "/documents/msa-technova-signed.pdf",
        fileSize: "1.2 MB",
        uploadedBy: "user_2",
        uploadedAt: new Date("2024-08-20"),
    },
    {
        id: "doc_2",
        companyId: "company_1",
        name: "Certificate of Incorporation.pdf",
        type: "pdf",
        folder: "corporate",
        tags: ["incorporation", "mca"],
        fileUrl: "/documents/coi.pdf",
        fileSize: "640 KB",
        uploadedBy: "user_1",
        uploadedAt: new Date("2022-04-01"),
    },
    {
        id: "doc_3",
        companyId: "company_1",
        name: "GST Registration — RC.pdf",
        type: "pdf",
        folder: "gst",
        tags: ["gst", "registration"],
        fileUrl: "/documents/gst-rc.pdf",
        fileSize: "310 KB",
        uploadedBy: "user_1",
        uploadedAt: new Date("2022-06-15"),
    },
    {
        id: "doc_4",
        companyId: "company_1",
        name: "Cap Table — Q1 FY26.xlsx",
        type: "xlsx",
        folder: "corporate",
        tags: ["cap-table", "equity"],
        fileUrl: "/documents/cap-table-q1-fy26.xlsx",
        fileSize: "88 KB",
        uploadedBy: "user_1",
        uploadedAt: new Date("2024-12-10"),
    },
    {
        id: "doc_5",
        companyId: "company_1",
        name: "Board Resolution — ESOP Pool.docx",
        type: "docx",
        folder: "corporate",
        tags: ["esop", "board-resolution"],
        fileUrl: "/documents/esop-board-resolution.docx",
        fileSize: "44 KB",
        uploadedBy: "user_2",
        uploadedAt: new Date("2024-12-08"),
    },
    {
        id: "doc_6",
        companyId: "company_1",
        contractId: "contract_4",
        name: "Vendor MSA — Kaveri.pdf",
        type: "pdf",
        folder: "contracts",
        tags: ["vendor", "draft"],
        fileUrl: "/documents/vendor-msa-kaveri.pdf",
        fileSize: "920 KB",
        uploadedBy: "user_3",
        uploadedAt: new Date("2024-12-16"),
    },
];

// Mock Chat Messages
export const MOCK_CHAT_MESSAGES: ChatMessage[] = [
    {
        id: "msg_1",
        role: "ai",
        content: "I've reviewed the Share Subscription Agreement with Meridian Capital. Here's what stands out.",
        timestamp: new Date("2024-12-18T10:30:00"),
        actions: [
            { type: "summarize", label: "Summarize" },
            { type: "review", label: "Review in detail" },
        ],
    },
    {
        id: "msg_2",
        role: "tool",
        content: "analyze_contract",
        timestamp: new Date("2024-12-18T10:30:01"),
        metadata: {
            contractId: "contract_5",
            pages: 14,
            result: "3 high-risk clauses, 2 missing protections",
        },
    },
    {
        id: "msg_3",
        role: "ai",
        content: "The indemnity is uncapped, the liquidation preference is 2× (non-standard for a Series A), and there's no anti-dilution carve-out for the ESOP top-up. I'd negotiate the cap first — it carries the most downside.",
        timestamp: new Date("2024-12-18T10:30:05"),
        confidence: 0.92,
    },
];

// Mock Templates
export const MOCK_TEMPLATES: Template[] = [
    {
        id: "template_1",
        name: "Standard NDA (Mutual)",
        category: "nda",
        description: "Mutual non-disclosure agreement for business discussions",
        content: "",
        variables: [
            { name: "party_a_name", label: "First Party Name", type: "text", required: true },
            { name: "party_b_name", label: "Second Party Name", type: "text", required: true },
            { name: "purpose", label: "Purpose of Disclosure", type: "text", required: true },
            { name: "duration", label: "Confidentiality Duration", type: "select", required: true, options: ["2 years", "3 years", "5 years", "Perpetual"] },
            { name: "jurisdiction", label: "Governing Law State", type: "select", required: true, options: ["Karnataka", "Maharashtra", "Delhi", "Tamil Nadu", "Telangana"] },
        ],
        clauses: ["confidentiality", "termination", "jurisdiction", "return_of_info", "entire_agreement"],
        isPublic: true,
        usageCount: 245,
        createdAt: new Date("2024-01-01"),
    },
    {
        id: "template_2",
        name: "Employment Agreement (Standard)",
        category: "employment",
        description: "Standard employment contract for Indian startups",
        content: "",
        variables: [
            { name: "employee_name", label: "Employee Name", type: "text", required: true },
            { name: "designation", label: "Designation", type: "text", required: true },
            { name: "date_of_joining", label: "Date of Joining", type: "date", required: true },
            { name: "ctc", label: "Cost to Company (CTC)", type: "currency", required: true },
            { name: "notice_period", label: "Notice Period", type: "select", required: true, options: ["30 days", "60 days", "90 days"] },
            { name: "probation", label: "Probation Period", type: "select", required: true, options: ["3 months", "6 months"] },
        ],
        clauses: ["termination", "notice", "confidentiality", "ip", "non_compete", "non_solicitation"],
        isPublic: true,
        usageCount: 189,
        createdAt: new Date("2024-01-15"),
    },
    {
        id: "template_3",
        name: "Vendor Agreement",
        category: "business",
        description: "Standard vendor/services agreement",
        content: "",
        variables: [
            { name: "vendor_name", label: "Vendor Name", type: "text", required: true },
            { name: "services", label: "Services Description", type: "text", required: true },
            { name: "payment_terms", label: "Payment Terms", type: "select", required: true, options: ["30 days", "45 days", "60 days", "On delivery"] },
            { name: "contract_value", label: "Contract Value", type: "currency", required: false },
            { name: "start_date", label: "Start Date", type: "date", required: true },
        ],
        clauses: ["payment", "termination", "liability", "indemnity", "confidentiality", "ip"],
        isPublic: true,
        usageCount: 156,
        createdAt: new Date("2024-02-01"),
    },
    {
        id: "template_4",
        name: "Freelancer Agreement",
        category: "consulting",
        description: "Agreement for freelance consultants",
        content: "",
        variables: [
            { name: "freelancer_name", label: "Freelancer Name", type: "text", required: true },
            { name: "project", label: "Project Description", type: "text", required: true },
            { name: "deliverables", label: "Key Deliverables", type: "text", required: true },
            { name: "fees", label: "Fees", type: "currency", required: true },
            { name: "payment_schedule", label: "Payment Schedule", type: "select", required: true, options: ["50% upfront, 50% on completion", "Monthly", "Bi-weekly", "On milestone completion"] },
            { name: "ip_ownership", label: "IP Ownership", type: "select", required: true, options: ["Client owns all IP", "Freelancer retains IP", "Joint ownership"] },
        ],
        clauses: ["payment", "termination", "ip", "confidentiality", "non_solicitation"],
        isPublic: true,
        usageCount: 134,
        createdAt: new Date("2024-02-15"),
    },
];

// Mock Notifications
export const MOCK_NOTIFICATIONS: Notification[] = [
    {
        id: "notif_1",
        userId: "user_1",
        companyId: "company_1",
        type: "compliance",
        title: "GSTR-3B Filing Due",
        message: "GST return for June 2024 is due in 21 days",
        read: false,
        actionUrl: "/compliance",
        createdAt: new Date("2024-06-29"),
    },
    {
        id: "notif_2",
        userId: "user_1",
        companyId: "company_1",
        type: "contract",
        title: "Vendor Agreement Expires",
        message: "Kaveri Textiles Vendor Agreement expires in 14 days",
        read: false,
        actionUrl: "/contracts/contract_4",
        createdAt: new Date("2024-12-18"),
    },
    {
        id: "notif_3",
        userId: "user_1",
        companyId: "company_1",
        type: "contract",
        title: "SSA Risk Analysis Complete",
        message: "AI has flagged 3 high-risk clauses in the Meridian SSA",
        read: true,
        actionUrl: "/contracts/contract_5",
        createdAt: new Date("2024-12-18"),
    },
    {
        id: "notif_4",
        userId: "user_1",
        companyId: "company_1",
        type: "compliance",
        title: "ROC Filing Overdue",
        message: "Board Meeting Minutes Q1 filing is overdue",
        read: false,
        actionUrl: "/compliance",
        createdAt: new Date("2024-07-01"),
    },
];

// Helper to get contract by ID
export function getContractById(id: string): Contract | undefined {
    return MOCK_CONTRACTS.find(c => c.id === id);
}

// Helper to get company by ID
export function getCompanyById(id: string): Company | undefined {
    return MOCK_COMPANIES.find(c => c.id === id);
}

// Helper to get contracts by company
export function getContractsByCompany(companyId: string): Contract[] {
    return MOCK_CONTRACTS.filter(c => c.companyId === companyId);
}

// Helper to get compliance by company
export function getComplianceByCompany(companyId: string): ComplianceTask[] {
    return MOCK_COMPLIANCE_TASKS.filter(c => c.companyId === companyId);
}

// Helper to get documents by company
export function getDocumentsByCompany(companyId: string): Document[] {
    return MOCK_DOCUMENTS.filter(d => d.companyId === companyId);
}

// Calculate legal health score
export function calculateHealthScore(): number {
    const contracts = MOCK_CONTRACTS;
    const compliance = MOCK_COMPLIANCE_TASKS;

    let score = 100;

    // Deduct for high-risk contracts
    const highRiskContracts = contracts.filter(c => (c.riskScore || 0) > 60).length;
    score -= highRiskContracts * 5;

    // Deduct for overdue compliance
    const overdueCompliance = compliance.filter(c => c.status === "overdue").length;
    score -= overdueCompliance * 10;

    // Deduct for expiring contracts
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    const expiringContracts = contracts.filter(c => {
        if (!c.expiryDate) return false;
        const daysToExpiry = c.expiryDate.getTime() - Date.now();
        return daysToExpiry > 0 && daysToExpiry < thirtyDays;
    }).length;
    score -= expiringContracts * 3;

    return Math.max(0, Math.min(100, score));
}

// Format INR currency
export function formatINR(value: number): string {
    const str = value.toString();
    let result = "";
    let count = 0;

    for (let i = str.length - 1; i >= 0; i--) {
        if (count === 3) {
            result = "," + result;
            count = 0;
        }
        result = str[i] + result;
        count++;
    }

    return "₹" + result;
}

// Get risk color class
export function getRiskColor(riskScore: number): string {
    if (riskScore < 40) return "text-[var(--success)]";
    if (riskScore < 70) return "text-[var(--warning)]";
    return "text-[var(--destructive)]";
}

// Get status badge class
export function getStatusBadgeClass(status: string): string {
    const statusMap: Record<string, string> = {
        draft: "bg-[var(--surface-3)] text-[var(--muted-foreground)]",
        review: "bg-blue-500/10 text-blue-500",
        sent: "bg-yellow-500/10 text-yellow-500",
        signed: "bg-green-500/10 text-green-500",
        expired: "bg-red-500/10 text-red-500",
        archived: "bg-gray-500/10 text-gray-500",
        renewing: "bg-orange-500/10 text-orange-500",
        pending: "bg-yellow-500/10 text-yellow-500",
        due: "bg-orange-500/10 text-orange-500",
        overdue: "bg-red-500/10 text-red-500",
        completed: "bg-green-500/10 text-green-500",
        upcoming: "bg-blue-500/10 text-blue-500",
    };

    return statusMap[status] || statusMap.draft;
}

// Get initials from name
export function getInitials(name: string): string {
    return name
        .split(" ")
        .map(word => word[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

// ─── UI-Ready flat data (used by dashboard and feature pages) ───────────────

export const ORG = {
    name: "BrandMonk Technologies",
    plan: "Scale",
    initials: "BM"
};

export interface ContractItem {
    id: string;
    name: string;
    party: string;
    type: string;
    value: string;
    status: string;
    risk: "Low" | "Medium" | "High";
    owner: string;
    updated: string;
    tags: string[];
}

export const CONTRACTS: ContractItem[] = [
    { id: "C-2041", name: "Master Services Agreement", party: "TechNova Solutions Pvt Ltd", type: "MSA", value: "₹48,00,000 / yr", status: "Active", risk: "Low", owner: "Ananya Rao", updated: "2 days ago", tags: ["Auto-renew", "Tier-1"] },
    { id: "C-2039", name: "Mutual Non-Disclosure Agreement", party: "BluePeak Logistics", type: "NDA", value: "—", status: "In Review", risk: "Medium", owner: "Vikram Nair", updated: "5 hrs ago", tags: ["Inbound"] },
    { id: "C-2036", name: "SaaS Subscription Agreement", party: "AstraVeda Healthcare", type: "Subscription", value: "₹12,50,000 / yr", status: "Active", risk: "Low", owner: "Ananya Rao", updated: "1 week ago", tags: ["Customer"] },
    { id: "C-2034", name: "Vendor Supply Agreement", party: "Kaveri Textiles", type: "Vendor", value: "₹22,00,000", status: "Expiring", risk: "High", owner: "Vikram Nair", updated: "3 days ago", tags: ["Expires in 14d"] },
    { id: "C-2030", name: "Share Subscription Agreement", party: "Meridian Capital Advisors", type: "SSA", value: "₹3.5 Cr", status: "In Review", risk: "High", owner: "Legal Desk", updated: "Yesterday", tags: ["Funding", "Confidential"] },
    { id: "C-2028", name: "Employment Agreement", party: "Rohan Mehta — Sr. Engineer", type: "Employment", value: "—", status: "Signed", risk: "Low", owner: "People Ops", updated: "2 weeks ago", tags: ["ESOP"] },
    { id: "C-2025", name: "Founders' Agreement", party: "BrandMonk Technologies", type: "Internal", value: "—", status: "Draft", risk: "Medium", owner: "Legal Desk", updated: "4 days ago", tags: ["Cap table"] },
    { id: "C-2019", name: "Commercial Lease Deed", party: "Indus Mobility (Landlord)", type: "Lease", value: "₹1,85,000 / mo", status: "Active", risk: "Low", owner: "Ananya Rao", updated: "1 month ago", tags: ["Bengaluru"] },
];

export interface DeadlineItem {
    id: string;
    task: string;
    due: string;
    dueDate: Date;
    days: number;
    status: "Pending" | "In Progress" | "Submitted" | "Overdue" | "Upcoming";
    kind: string;
    category: ComplianceCategory;
}

export type ComplianceCategory =
    | "gst"
    | "tds"
    | "roc"
    | "pf_esi"
    | "professional_tax"
    | "income_tax"
    | "msme"
    | "other";

export interface ComplianceCategoryData {
    id: ComplianceCategory;
    name: string;
    shortName: string;
    color: string;
    bgColor: string;
    icon: string;
    items: ComplianceItem[];
}

export interface ComplianceItem {
    id: string;
    name: string;
    description: string;
    frequency: "monthly" | "quarterly" | "annually" | "event-based";
    dueDate: Date;
    lastFiledDate?: Date;
    status: "filed" | "pending" | "overdue" | "na" | "upcoming";
    responsible: string;
    documentsRequired: string[];
    governmentLink: string;
}

export interface CalendarDeadline {
    date: Date;
    items: DeadlineItem[];
}

// Current FY: April 2025 - March 2026
const FY_START = new Date("2025-04-01");
const FY_END = new Date("2026-03-31");

// Helper to get days until due date
function getDaysUntil(date: Date): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(date);
    target.setHours(0, 0, 0, 0);
    return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

// Create date relative to current time for demo
function createDate(month: number, day: number, year: number = 2025): Date {
    return new Date(year, month - 1, day);
}

// Comprehensive Compliance Data for BrandMonk Technologies
export const COMPLIANCE_DATA: ComplianceCategoryData[] = [
    // GST Compliance
    {
        id: "gst",
        name: "GST",
        shortName: "GST",
        color: "var(--purple-500)",
        bgColor: "bg-purple-500/10",
        icon: "₹",
        items: [
            {
                id: "gst_1",
                name: "GSTR-1",
                description: "Outward supplies return showing all sales invoices",
                frequency: "monthly",
                dueDate: createDate(7, 11), // 11th of next month
                lastFiledDate: createDate(6, 11),
                status: "filed",
                responsible: "Finance Team",
                documentsRequired: ["Sales invoices", "Export documents", "Credit/Debit notes"],
                governmentLink: "https://www.gst.gov.in"
            },
            {
                id: "gst_2",
                name: "GSTR-3B",
                description: "Summary return with tax payment details",
                frequency: "monthly",
                dueDate: createDate(7, 20), // 20th of next month
                lastFiledDate: createDate(6, 20),
                status: "pending",
                responsible: "Finance Team",
                documentsRequired: ["GSTR-1", "GSTR-2A", "Payment challans"],
                governmentLink: "https://www.gst.gov.in"
            },
            {
                id: "gst_3",
                name: "GSTR-9",
                description: "Annual return consolidating all monthly/quarterly returns",
                frequency: "annually",
                dueDate: createDate(12, 31), // 31st Dec
                lastFiledDate: createDate(24, 12, 2024),
                status: "filed",
                responsible: "CA/Finance",
                documentsRequired: ["GSTR-1", "GSTR-3B", "GSTR-2A", "Ledger statements"],
                governmentLink: "https://www.gst.gov.in"
            },
            {
                id: "gst_4",
                name: "GST Annual",
                description: "Reconciliation statement for FY",
                frequency: "annually",
                dueDate: createDate(1, 30, 2026), // 30th Jan next year
                status: "upcoming",
                responsible: "CA/Finance",
                documentsRequired: ["GSTR-9", "Financial statements", "Reconciliation data"],
                governmentLink: "https://www.gst.gov.in"
            }
        ]
    },
    // TDS Compliance
    {
        id: "tds",
        name: "TDS",
        shortName: "TDS",
        color: "var(--blue-500)",
        bgColor: "bg-blue-500/10",
        icon: "T",
        items: [
            {
                id: "tds_1",
                name: "TDS Payment",
                description: "Monthly TDS deposit to government",
                frequency: "monthly",
                dueDate: createDate(7, 7), // 7th of next month
                lastFiledDate: createDate(6, 7),
                status: "pending",
                responsible: "Finance Team",
                documentsRequired: ["TDS certificates", "PAN cards", "Payment challan"],
                governmentLink: "https://www.tdscpc.gov.in"
            },
            {
                id: "tds_2",
                name: "TDS Return (27Q)",
                description: "Quarterly statement for payments to non-residents",
                frequency: "quarterly",
                dueDate: createDate(7, 31), // 31st Jul for Q1
                lastFiledDate: createDate(4, 31),
                status: "filed",
                responsible: "CA/Finance",
                documentsRequired: ["TDS certificates", "Payment proofs", "Non-resident details"],
                governmentLink: "https://www.tdscpc.gov.in"
            },
            {
                id: "tds_3",
                name: "TDS Certificate (16A)",
                description: "Certificate to be issued to deductees",
                frequency: "quarterly",
                dueDate: createDate(8, 15), // 15 days after quarter end
                status: "pending",
                responsible: "Finance Team",
                documentsRequired: ["TDS details", "Employee PANs"],
                governmentLink: "https://www.tdscpc.gov.in"
            },
            {
                id: "tds_4",
                name: "Form 26QA",
                description: "TDS return for payments to non-residents",
                frequency: "quarterly",
                dueDate: createDate(7, 30),
                status: "filed",
                responsible: "CA/Finance",
                documentsRequired: ["Contract details", "Non-resident PANs", "Payment records"],
                governmentLink: "https://www.tdscpc.gov.in"
            }
        ]
    },
    // ROC Compliance
    {
        id: "roc",
        name: "ROC",
        shortName: "ROC",
        color: "var(--amber-500)",
        bgColor: "bg-amber-500/10",
        icon: "R",
        items: [
            {
                id: "roc_1",
                name: "AOC-4",
                description: "Annual Return for Financial Statements",
                frequency: "annually",
                dueDate: createDate(11, 29), // 29th Nov (within 30 days of AGM)
                lastFiledDate: createDate(23, 11, 2024),
                status: "filed",
                responsible: "Company Secretary/CA",
                documentsRequired: ["Financial statements", "Board reports", "AGM minutes"],
                governmentLink: "https://www.mca.gov.in"
            },
            {
                id: "roc_2",
                name: "MGT-7",
                description: "Annual Return showing shareholder details",
                frequency: "annually",
                dueDate: createDate(11, 29),
                lastFiledDate: createDate(23, 11, 2024),
                status: "filed",
                responsible: "Company Secretary/CA",
                documentsRequired: ["Shareholder list", "Director details", "Meeting records"],
                governmentLink: "https://www.mca.gov.in"
            },
            {
                id: "roc_3",
                name: "DIR-3 KYC",
                description: "Director KYC verification for DIN holders",
                frequency: "annually",
                dueDate: createDate(9, 30),
                lastFiledDate: createDate(9, 30, 2024),
                status: "filed",
                responsible: "Directors",
                documentsRequired: ["DIN", "Aadhaar", "PAN", "Passport size photo"],
                governmentLink: "https://www.mca.gov.in"
            },
            {
                id: "roc_4",
                name: "INC-20A",
                description: "Declaration for commencement of business",
                frequency: "event-based",
                dueDate: createDate(6, 30),
                status: "filed",
                responsible: "Directors/CA",
                documentsRequired: ["Proof of capital deployment", "Registered office proof"],
                governmentLink: "https://www.mca.gov.in"
            },
            {
                id: "roc_5",
                name: "Board Meeting (Q1)",
                description: "First quarter board meeting for FY26",
                frequency: "quarterly",
                dueDate: createDate(6, 30),
                status: "overdue",
                responsible: "Company Secretary",
                documentsRequired: ["Agenda", "Minutes template", "Financials"],
                governmentLink: "https://www.mca.gov.in"
            },
            {
                id: "roc_6",
                name: "Event-based Filing",
                description: "Any change in capital structure, director, etc.",
                frequency: "event-based",
                dueDate: createDate(7, 15),
                status: "pending",
                responsible: "Company Secretary",
                documentsRequired: ["Event details", "Supporting documents"],
                governmentLink: "https://www.mca.gov.in"
            }
        ]
    },
    // PF/ESI Compliance
    {
        id: "pf_esi",
        name: "PF/ESI",
        shortName: "PF/ESI",
        color: "var(--cyan-500)",
        bgColor: "bg-cyan-500/10",
        icon: "P",
        items: [
            {
                id: "pf_1",
                name: "PF Remittance",
                description: "Monthly EPF contribution deposit",
                frequency: "monthly",
                dueDate: createDate(7, 15), // 15th of next month
                lastFiledDate: createDate(6, 15),
                status: "pending",
                responsible: "HR/Finance",
                documentsRequired: ["UAN list", "Salary registers", "ECR"],
                governmentLink: "https://www.epfindia.gov.in"
            },
            {
                id: "pf_2",
                name: "ESI Remittance",
                description: "Monthly ESI contribution deposit",
                frequency: "monthly",
                dueDate: createDate(7, 15),
                lastFiledDate: createDate(6, 15),
                status: "pending",
                responsible: "HR/Finance",
                documentsRequired: ["Employee IP list", "Monthly contribution"],
                governmentLink: "https://www.esic.nic.in"
            },
            {
                id: "pf_3",
                name: "PF Return",
                description: "Annual ECR filing for PF",
                frequency: "annually",
                dueDate: createDate(1, 25, 2026),
                lastFiledDate: createDate(1, 25, 2025),
                status: "filed",
                responsible: "HR/CA",
                documentsRequired: ["ECR", "Member details", "Contribution proof"],
                governmentLink: "https://www.epfindia.gov.in"
            },
            {
                id: "pf_4",
                name: "ESI Return",
                description: "Annual return for ESI",
                frequency: "annually",
                dueDate: createDate(5, 15),
                lastFiledDate: createDate(5, 15, 2025),
                status: "filed",
                responsible: "HR/CA",
                documentsRequired: ["Employee list", "Contribution records"],
                governmentLink: "https://www.esic.nic.in"
            }
        ]
    },
    // Professional Tax
    {
        id: "professional_tax",
        name: "Professional Tax",
        shortName: "PT",
        color: "var(--emerald-500)",
        bgColor: "bg-emerald-500/10",
        icon: "T",
        items: [
            {
                id: "pt_1",
                name: "PT Payment",
                description: "Karnataka Professional Tax monthly deposit",
                frequency: "monthly",
                dueDate: createDate(7, 20),
                lastFiledDate: createDate(6, 20),
                status: "pending",
                responsible: "Finance",
                documentsRequired: ["PT payment challan", "Employee count"],
                governmentLink: "https://ktax.karnataka.gov.in"
            },
            {
                id: "pt_2",
                name: "PT Return",
                description: "Annual Professional Tax return filing",
                frequency: "annually",
                dueDate: createDate(5, 30),
                lastFiledDate: createDate(5, 30, 2025),
                status: "filed",
                responsible: "CA/Finance",
                documentsRequired: ["Annual statement", "Payment receipts"],
                governmentLink: "https://ktax.karnataka.gov.in"
            }
        ]
    },
    // Income Tax
    {
        id: "income_tax",
        name: "Income Tax",
        shortName: "IT",
        color: "var(--green-600)",
        bgColor: "bg-green-600/10",
        icon: "I",
        items: [
            {
                id: "it_1",
                name: "ITR Filing",
                description: "Income Tax Return for FY25-26",
                frequency: "annually",
                dueDate: createDate(11, 30), // 30th Nov (extended)
                lastFiledDate: createDate(23, 11, 2024),
                status: "filed",
                responsible: "CA/Finance",
                documentsRequired: ["Form 16", "Financials", "Tax computation"],
                governmentLink: "https://www.incometax.gov.in"
            },
            {
                id: "it_2",
                name: "Tax Audit",
                description: "Tax audit report if applicable",
                frequency: "annually",
                dueDate: createDate(10, 30), // 30th Sep (extended)
                lastFiledDate: createDate(22, 10, 2024),
                status: "filed",
                responsible: "CA",
                documentsRequired: ["Audit report", "Financials", "Tax details"],
                governmentLink: "https://www.incometax.gov.in"
            },
            {
                id: "it_3",
                name: "Transfer Pricing",
                description: "Transfer pricing documentation",
                frequency: "annually",
                dueDate: createDate(11, 30),
                status: "filed",
                responsible: "CA/Finance",
                documentsRequired: ["Related party transactions", "Arm's length documentation"],
                governmentLink: "https://www.incometax.gov.in"
            }
        ]
    },
    // MSME Compliance
    {
        id: "msme",
        name: "MSME",
        shortName: "MSME",
        color: "var(--orange-500)",
        bgColor: "bg-orange-500/10",
        icon: "M",
        items: [
            {
                id: "msme_1",
                name: "MSME Return",
                description: "Half-yearly return for MSME payments",
                frequency: "quarterly",
                dueDate: createDate(10, 15), // 15th Oct for H1
                lastFiledDate: createDate(4, 15),
                status: "filed",
                responsible: "Finance",
                documentsRequired: ["Payment details to MSMEs", "Supplier invoices"],
                governmentLink: "https://msme.gov.in"
            }
        ]
    },
    // Other Compliance
    {
        id: "other",
        name: "Other",
        shortName: "Other",
        color: "var(--gray-500)",
        bgColor: "bg-gray-500/10",
        icon: "O",
        items: [
            {
                id: "other_1",
                name: "Shops & Establishment",
                description: "Shops and Establishment license renewal",
                frequency: "annually",
                dueDate: createDate(12, 31),
                lastFiledDate: createDate(24, 12, 2024),
                status: "filed",
                responsible: "Admin/HR",
                documentsRequired: ["License copy", "Employee list", "Address proof"],
                governmentLink: "https://karnataka.gov.in"
            },
            {
                id: "other_2",
                name: "Trademark Renewal",
                description: "Trademark renewal every 10 years",
                frequency: "event-based",
                dueDate: createDate(8, 15, 2026),
                status: "upcoming",
                responsible: "Legal",
                documentsRequired: ["Trademark certificate", "User affidavit"],
                governmentLink: "https://ipindia.gov.in"
            },
            {
                id: "other_3",
                name: "R&D Tax Incentive",
                description: "Weighted deduction for R&D expenditure",
                frequency: "annually",
                dueDate: createDate(11, 30),
                status: "filed",
                responsible: "Finance/CA",
                documentsRequired: ["R&D expenditure details", "In-house research reports"],
                governmentLink: "https://www.incometax.gov.in"
            }
        ]
    }
];

// Generate Deadlines from Compliance Data
function generateDeadlines(): DeadlineItem[] {
    const deadlines: DeadlineItem[] = [];
    const today = new Date();

    COMPLIANCE_DATA.forEach(category => {
        category.items.forEach(item => {
            const days = getDaysUntil(item.dueDate);
            let status: DeadlineItem["status"] = "Upcoming";

            if (item.status === "filed") {
                status = "Submitted";
            } else if (item.status === "overdue" || days < 0) {
                status = "Overdue";
            } else if (item.status === "pending") {
                status = days <= 7 ? "Pending" : "Pending";
            }

            deadlines.push({
                id: item.id,
                task: item.name,
                due: item.dueDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
                dueDate: item.dueDate,
                days: days,
                status: status,
                kind: category.name,
                category: category.id
            });
        });
    });

    return deadlines.sort((a, b) => a.days - b.days);
}

export const DEADLINES: DeadlineItem[] = generateDeadlines();

// Company Compliance Summary
export const COMPANY_COMPLIANCE = {
    company: MOCK_COMPANIES[0],
    healthScore: 78,
    trend: "+4",
    lastAudit: createDate(6, 15),
    nextAudit: createDate(12, 15, 2025),
    overallStatus: "Good",
    filedCount: 18,
    pendingCount: 6,
    overdueCount: 1,
    upcomingCount: 4,
    complianceBreakdown: [
        { category: "GST", score: 85, filed: 4, pending: 1, overdue: 0 },
        { category: "TDS", score: 75, filed: 3, pending: 1, overdue: 0 },
        { category: "ROC", score: 60, filed: 3, pending: 1, overdue: 1 },
        { category: "PF/ESI", score: 90, filed: 4, pending: 0, overdue: 0 },
        { category: "PT", score: 80, filed: 1, pending: 1, overdue: 0 },
        { category: "IT", score: 100, filed: 3, pending: 0, overdue: 0 },
        { category: "MSME", score: 100, filed: 1, pending: 0, overdue: 0 },
        { category: "Other", score: 67, filed: 2, pending: 1, overdue: 0 }
    ]
};

// Helper to get deadlines by date
export function getDeadlinesByDate(date: Date): DeadlineItem[] {
    return DEADLINES.filter(d => {
        return d.dueDate.getDate() === date.getDate() &&
            d.dueDate.getMonth() === date.getMonth() &&
            d.dueDate.getFullYear() === date.getFullYear();
    });
}

// Helper to get upcoming deadlines (next N days)
export function getUpcomingDeadlines(days: number = 7): DeadlineItem[] {
    return DEADLINES.filter(d => d.days >= 0 && d.days <= days);
}

// Helper to get overdue items
export function getOverdueItems(): DeadlineItem[] {
    return DEADLINES.filter(d => d.days < 0 || d.status === "Overdue");
}

export interface ActivityItem {
    who: string;
    what: string;
    obj: string;
    when: string;
    tone: "ok" | "warn" | "neutral" | "bad";
}

export const ACTIVITY: ActivityItem[] = [
    { who: "Ananya Rao", what: "approved", obj: "Master Services Agreement", when: "2h", tone: "ok" },
    { who: "LegalOS AI", what: "flagged 3 clauses in", obj: "Share Subscription Agreement", when: "4h", tone: "warn" },
    { who: "Vikram Nair", what: "uploaded a new version of", obj: "Vendor Supply Agreement", when: "6h", tone: "neutral" },
    { who: "System", what: "marked overdue:", obj: "Board Meeting Minutes — Q1", when: "1d", tone: "bad" },
    { who: "Ananya Rao", what: "shared", obj: "SaaS Subscription Agreement", when: "1d", tone: "neutral" },
];

export interface AISuggestionItem {
    title: string;
    body: string;
    action: string;
    sev: "low" | "med" | "high";
}

export const AI_SUGGESTIONS: AISuggestionItem[] = [
    { title: "Vendor Supply Agreement expires in 14 days", body: "No renewal notice sent. Kaveri Textiles requires 30-day written notice — act now to avoid auto-lapse.", action: "Draft renewal notice", sev: "high" },
    { title: "Indemnity cap missing in SSA", body: "The Meridian SSA has uncapped indemnity. Market standard for this round is 1× the subscription amount.", action: "Suggest a cap clause", sev: "med" },
    { title: "3 contracts lack a governing-law clause", body: "Recommend standardising to Karnataka jurisdiction across your active agreements.", action: "Review contracts", sev: "low" },
];

export interface ClauseItem {
    name: string;
    risk: "Low" | "Medium" | "High";
    note: string;
}

export const CLAUSES: ClauseItem[] = [
    { name: "Limitation of Liability", risk: "High", note: "Liability is uncapped. Recommend capping at 12 months' fees." },
    { name: "Indemnification", risk: "Medium", note: "Mutual indemnity present but lacks a defence-cost carve-out." },
    { name: "Termination for Convenience", risk: "Low", note: "Either party may terminate on 60 days' notice. Standard." },
    { name: "Governing Law & Jurisdiction", risk: "Low", note: "Courts of Bengaluru, Karnataka. Aligns with your default." },
    { name: "Confidentiality", risk: "Low", note: "Survives 3 years post-termination. Acceptable." },
];

export interface VersionItem {
    v: string;
    who: string;
    when: string;
    note: string;
}

export const VERSIONS: VersionItem[] = [
    { v: "v4 — current", who: "Ananya Rao", when: "2 days ago", note: "Accepted AI clause suggestions" },
    { v: "v3", who: "TechNova (counterparty)", when: "5 days ago", note: "Counter-redlines on payment terms" },
    { v: "v2", who: "Vikram Nair", when: "1 week ago", note: "Added SLA schedule" },
    { v: "v1 — original", who: "LegalOS Template", when: "2 weeks ago", note: "Generated from MSA template" },
];

export interface ApprovalItem {
    who: string;
    role: string;
    state: "done" | "active" | "pending";
    when: string;
}

export const APPROVALS: ApprovalItem[] = [
    { who: "Vikram Nair", role: "Reviewer", state: "done", when: "5 days ago" },
    { who: "Ananya Rao", role: "Legal Lead", state: "done", when: "2 days ago" },
    { who: "Jnanesh S.", role: "Signatory", state: "active", when: "Pending" },
];

export interface FileItem {
    name: string;
    type: "PDF" | "XLSX" | "DOCX";
    size: string;
    owner: string;
    when: string;
    folder: string;
}

export const FILES: FileItem[] = [
    { name: "MSA — TechNova (signed).pdf", type: "PDF", size: "1.2 MB", owner: "Ananya Rao", when: "2 days ago", folder: "Contracts" },
    { name: "Certificate of Incorporation.pdf", type: "PDF", size: "640 KB", owner: "Legal Desk", when: "1 month ago", folder: "Corporate" },
    { name: "GST Registration — RC.pdf", type: "PDF", size: "310 KB", owner: "Finance", when: "3 weeks ago", folder: "Tax" },
    { name: "Cap Table — Q1 FY26.xlsx", type: "XLSX", size: "88 KB", owner: "Jnanesh S.", when: "4 days ago", folder: "Corporate" },
    { name: "Board Resolution — ESOP Pool.docx", type: "DOCX", size: "44 KB", owner: "Legal Desk", when: "1 week ago", folder: "Corporate" },
    { name: "Vendor MSA — Kaveri.pdf", type: "PDF", size: "920 KB", owner: "Vikram Nair", when: "3 days ago", folder: "Contracts" },
];

// Document Vault types
export type DocumentCategory =
    | "contracts"
    | "corporate"
    | "tax"
    | "compliance"
    | "legal"
    | "hr"
    | "finance"
    | "intellectual_property"
    | "real_estate"
    | "miscellaneous";

export interface DocumentVaultItem {
    id: string;
    name: string;
    type: "pdf" | "docx" | "xlsx" | "png" | "jpg";
    category: DocumentCategory;
    size: string;
    uploadedAt: Date;
    uploadedBy: string;
    tags: string[];
    description?: string;
    relatedContractId?: string;
    versions?: number;
}

export interface VaultCategory {
    id: DocumentCategory;
    name: string;
    icon: string;
    color: string;
    bgColor: string;
    count: number;
}

// Vault categories configuration
export const VAULT_CATEGORIES: VaultCategory[] = [
    { id: "contracts", name: "Contracts", icon: "📄", color: "var(--primary)", bgColor: "bg-primary/10", count: 0 },
    { id: "corporate", name: "Corporate", icon: "🏢", color: "var(--blue-500)", bgColor: "bg-blue-500/10", count: 0 },
    { id: "tax", name: "Tax", icon: "💰", color: "var(--green-600)", bgColor: "bg-green-600/10", count: 0 },
    { id: "compliance", name: "Compliance", icon: "✅", color: "var(--amber-500)", bgColor: "bg-amber-500/10", count: 0 },
    { id: "legal", name: "Legal", icon: "⚖️", color: "var(--purple-500)", bgColor: "bg-purple-500/10", count: 0 },
    { id: "hr", name: "HR", icon: "👥", color: "var(--cyan-500)", bgColor: "bg-cyan-500/10", count: 0 },
    { id: "finance", name: "Finance", icon: "📊", color: "var(--emerald-500)", bgColor: "bg-emerald-500/10", count: 0 },
    { id: "intellectual_property", name: "IP", icon: "💡", color: "var(--orange-500)", bgColor: "bg-orange-500/10", count: 0 },
    { id: "real_estate", name: "Real Estate", icon: "🏠", color: "var(--pink-500)", bgColor: "bg-pink-500/10", count: 0 },
    { id: "miscellaneous", name: "Miscellaneous", icon: "📁", color: "var(--gray-500)", bgColor: "bg-gray-500/10", count: 0 },
];

// Mock vault documents
export const VAULT_DOCUMENTS: DocumentVaultItem[] = [
    // Contracts
    { id: "vault_1", name: "MSA — TechNova Solutions (signed).pdf", type: "pdf", category: "contracts", size: "1.2 MB", uploadedAt: new Date("2024-08-20"), uploadedBy: "Ananya Rao", tags: ["signed", "vendor", "msa"], description: "Master Services Agreement with TechNova Solutions for software development services", relatedContractId: "contract_1", versions: 4 },
    { id: "vault_2", name: "NDA — BluePeak Logistics.pdf", type: "pdf", category: "contracts", size: "890 KB", uploadedAt: new Date("2024-12-18"), uploadedBy: "Vikram Nair", tags: ["nda", "mutual", "draft"], description: "Mutual NDA for logistics partnership discussions", relatedContractId: "contract_2", versions: 2 },
    { id: "vault_3", name: "SaaS Agreement — AstraVeda Healthcare.pdf", type: "pdf", category: "contracts", size: "2.1 MB", uploadedAt: new Date("2024-06-30"), uploadedBy: "Ananya Rao", tags: ["saas", "signed", "healthcare"], description: "SaaS subscription agreement for healthcare management platform", relatedContractId: "contract_3", versions: 3 },
    { id: "vault_4", name: "Vendor MSA — Kaveri Textiles.pdf", type: "pdf", category: "contracts", size: "920 KB", uploadedAt: new Date("2024-12-16"), uploadedBy: "Vikram Nair", tags: ["vendor", "draft"], description: "Vendor supply agreement for textile procurement", relatedContractId: "contract_4", versions: 1 },
    { id: "vault_5", name: "SSA — Meridian Capital Advisors.pdf", type: "pdf", category: "contracts", size: "3.4 MB", uploadedAt: new Date("2024-12-17"), uploadedBy: "Jnanesh Shetty", tags: ["funding", "confidential", "ssa"], description: "Share Subscription Agreement for Series A funding", relatedContractId: "contract_5", versions: 2 },
    { id: "vault_6", name: "Employment — Rohan Mehta.pdf", type: "pdf", category: "contracts", size: "445 KB", uploadedAt: new Date("2024-11-15"), uploadedBy: "Ananya Rao", tags: ["employment", "esop", "signed"], description: "Employment agreement with ESOP terms for Senior Engineer position", relatedContractId: "contract_6", versions: 1 },
    { id: "vault_7", name: "Lease Deed — Indus Mobility.pdf", type: "pdf", category: "contracts", size: "1.8 MB", uploadedAt: new Date("2023-12-01"), uploadedBy: "Ananya Rao", tags: ["lease", "office", "bengaluru"], description: "Commercial lease deed for Indiranagar office space", relatedContractId: "contract_8", versions: 2 },

    // Corporate
    { id: "vault_8", name: "Certificate of Incorporation.pdf", type: "pdf", category: "corporate", size: "640 KB", uploadedAt: new Date("2022-04-01"), uploadedBy: "Jnanesh Shetty", tags: ["incorporation", "mca", "brandmonk"], description: "Certificate of Incorporation from Registrar of Companies" },
    { id: "vault_9", name: "MOA — BrandMonk Technologies.pdf", type: "pdf", category: "corporate", size: "1.1 MB", uploadedAt: new Date("2022-04-01"), uploadedBy: "Jnanesh Shetty", tags: ["memorandum", "objects", "mca"] },
    { id: "vault_10", name: "AOA — BrandMonk Technologies.pdf", type: "pdf", category: "corporate", size: "1.5 MB", uploadedAt: new Date("2022-04-01"), uploadedBy: "Jnanesh Shetty", tags: ["articles", "association", "mca"] },
    { id: "vault_11", name: "Cap Table — Q1 FY26.xlsx", type: "xlsx", category: "corporate", size: "88 KB", uploadedAt: new Date("2024-12-10"), uploadedBy: "Jnanesh Shetty", tags: ["cap-table", "equity", "shareholding"], description: "Capitalization table showing shareholder breakdown" },
    { id: "vault_12", name: "Board Resolution — ESOP Pool.docx", type: "docx", category: "corporate", size: "44 KB", uploadedAt: new Date("2024-12-08"), uploadedBy: "Ananya Rao", tags: ["esop", "board-resolution", "equity"] },
    { id: "vault_13", name: "Shareholders Agreement.pdf", type: "pdf", category: "corporate", size: "890 KB", uploadedAt: new Date("2022-04-01"), uploadedBy: "Jnanesh Shetty", tags: ["shareholders", "founder", "equity"] },
    { id: "vault_14", name: "Director List — FY26.pdf", type: "pdf", category: "corporate", size: "156 KB", uploadedAt: new Date("2024-04-01"), uploadedBy: "Ananya Rao", tags: ["directors", "roc", "kyc"] },

    // Tax
    { id: "vault_15", name: "GST Registration Certificate.pdf", type: "pdf", category: "tax", size: "310 KB", uploadedAt: new Date("2022-06-15"), uploadedBy: "Jnanesh Shetty", tags: ["gst", "registration", "rc"], description: "GST registration certificate for Karnataka" },
    { id: "vault_16", name: "PAN Card — BrandMonk.pdf", type: "pdf", category: "tax", size: "125 KB", uploadedAt: new Date("2022-04-01"), uploadedBy: "Jnanesh Shetty", tags: ["pan", "income-tax"] },
    { id: "vault_17", name: "TAN Allotment Letter.pdf", type: "pdf", category: "tax", size: "98 KB", uploadedAt: new Date("2022-06-20"), uploadedBy: "Finance", tags: ["tan", "tds"] },
    { id: "vault_18", name: "GSTR-9 — FY25.pdf", type: "pdf", category: "tax", size: "2.3 MB", uploadedAt: new Date("2024-12-31"), uploadedBy: "CA Team", tags: ["gst", "annual-return", "fy25"] },
    { id: "vault_19", name: "ITR Receipt — FY25.pdf", type: "pdf", category: "tax", size: "445 KB", uploadedAt: new Date("2024-11-28"), uploadedBy: "CA Team", tags: ["income-tax", "return", "fy25"] },
    { id: "vault_20", name: "Form 16A — Q4 FY25.pdf", type: "pdf", category: "tax", size: "567 KB", uploadedAt: new Date("2025-04-15"), uploadedBy: "Finance", tags: ["tds", "form16", "q4"] },

    // Compliance
    { id: "vault_21", name: "ROC Form AOC-4 — FY25.pdf", type: "pdf", category: "compliance", size: "1.2 MB", uploadedAt: new Date("2024-11-28"), uploadedBy: "CS Team", tags: ["roc", "aoc4", "annual-filing"] },
    { id: "vault_22", name: "ROC Form MGT-7 — FY25.pdf", type: "pdf", category: "compliance", size: "890 KB", uploadedAt: new Date("2024-11-28"), uploadedBy: "CS Team", tags: ["roc", "mgt7", "annual-return"] },
    { id: "vault_23", name: "DIR-3 KYC — FY25.pdf", type: "pdf", category: "compliance", size: "445 KB", uploadedAt: new Date("2024-09-30"), uploadedBy: "CS Team", tags: ["dir3", "kyc", "director"] },
    { id: "vault_24", name: "PF Registration Certificate.pdf", type: "pdf", category: "compliance", size: "234 KB", uploadedAt: new Date("2022-08-01"), uploadedBy: "HR", tags: ["pf", "epfo", "registration"] },
    { id: "vault_25", name: "ESI Registration.pdf", type: "pdf", category: "compliance", size: "198 KB", uploadedAt: new Date("2022-08-01"), uploadedBy: "HR", tags: ["esi", "registration"] },
    { id: "vault_26", name: "Professional Tax Certificate.pdf", type: "pdf", category: "compliance", size: "156 KB", uploadedAt: new Date("2025-04-01"), uploadedBy: "Finance", tags: ["pt", "professional-tax", "karnataka"] },

    // Legal
    { id: "vault_27", name: "Legal Notice — Customer Dispute.pdf", type: "pdf", category: "legal", size: "567 KB", uploadedAt: new Date("2024-10-15"), uploadedBy: "Legal Desk", tags: ["legal-notice", "customer", "dispute"] },
    { id: "vault_28", name: "Court Order — IP Case 2024.pdf", type: "pdf", category: "legal", size: "1.8 MB", uploadedAt: new Date("2024-11-20"), uploadedBy: "Legal Desk", tags: ["court-order", "ip", "trademark"] },
    { id: "vault_29", name: "Arbitration Award — TechNova.pdf", type: "pdf", category: "legal", size: "890 KB", uploadedAt: new Date("2024-08-30"), uploadedBy: "Legal Desk", tags: ["arbitration", "award", "settlement"] },

    // HR
    { id: "vault_30", name: "Offer Letter — Rohan Mehta.pdf", type: "pdf", category: "hr", size: "234 KB", uploadedAt: new Date("2024-10-28"), uploadedBy: "HR", tags: ["offer-letter", "engineering", "offer"] },
    { id: "vault_31", name: "Appointment Letter — Rohan Mehta.pdf", type: "pdf", category: "hr", size: "245 KB", uploadedAt: new Date("2024-11-01"), uploadedBy: "HR", tags: ["appointment", "engineering"] },
    { id: "vault_32", name: "Appointment Letter — Priya Sharma.pdf", type: "pdf", category: "hr", size: "238 KB", uploadedAt: new Date("2024-09-15"), uploadedBy: "HR", tags: ["appointment", "product"] },
    { id: "vault_33", name: "Offer Letter — Arjun Nair.pdf", type: "pdf", category: "hr", size: "230 KB", uploadedAt: new Date("2024-11-20"), uploadedBy: "HR", tags: ["offer-letter", "design"] },
    { id: "vault_34", name: "Employee Policy Handbook.pdf", type: "pdf", category: "hr", size: "3.2 MB", uploadedAt: new Date("2024-01-15"), uploadedBy: "HR", tags: ["policy", "handbook", "employees"] },
    { id: "vault_35", name: "ESOP Policy Document.pdf", type: "pdf", category: "hr", size: "1.1 MB", uploadedAt: new Date("2024-04-01"), uploadedBy: "HR", tags: ["esop", "policy", "equity"] },
    { id: "vault_36", name: "Leave Policy — FY26.pdf", type: "pdf", category: "hr", size: "445 KB", uploadedAt: new Date("2024-04-01"), uploadedBy: "HR", tags: ["leave", "policy", "hr"] },

    // Finance
    { id: "vault_37", name: "Audited Financials — FY25.pdf", type: "pdf", category: "finance", size: "5.6 MB", uploadedAt: new Date("2024-09-30"), uploadedBy: "CA Team", tags: ["audit", "financials", "fy25"] },
    { id: "vault_38", name: "Tax Audit Report — FY25.pdf", type: "pdf", category: "finance", size: "2.8 MB", uploadedAt: new Date("2024-10-15"), uploadedBy: "CA Team", tags: ["tax-audit", "fy25"] },
    { id: "vault_39", name: "Invoice — Invoice-2024-0145.pdf", type: "pdf", category: "finance", size: "89 KB", uploadedAt: new Date("2024-12-20"), uploadedBy: "Finance", tags: ["invoice", "techova", "dec24"] },
    { id: "vault_40", name: "Receipt — Payment to AWS.pdf", type: "pdf", category: "finance", size: "45 KB", uploadedAt: new Date("2024-12-15"), uploadedBy: "Finance", tags: ["receipt", "aws", "cloud"] },
    { id: "vault_41", name: "Bank Statement — Nov 2024.pdf", type: "pdf", category: "finance", size: "1.2 MB", uploadedAt: new Date("2024-12-01"), uploadedBy: "Finance", tags: ["bank-statement", "nov24"] },

    // Intellectual Property
    { id: "vault_42", name: "Trademark Certificate — BrandMonk.pdf", type: "pdf", category: "intellectual_property", size: "567 KB", uploadedAt: new Date("2023-06-01"), uploadedBy: "Legal Desk", tags: ["trademark", "brandmonk", "ipo"] },
    { id: "vault_43", name: "Trademark Application — Logo.pdf", type: "pdf", category: "intellectual_property", size: "890 KB", uploadedAt: new Date("2024-08-15"), uploadedBy: "Legal Desk", tags: ["trademark", "logo", "application"] },
    { id: "vault_44", name: "Copyright Certificate — Software.pdf", type: "pdf", category: "intellectual_property", size: "445 KB", uploadedAt: new Date("2024-03-20"), uploadedBy: "Legal Desk", tags: ["copyright", "software", "ip"] },
    { id: "vault_45", name: "Patent Search Report.pdf", type: "pdf", category: "intellectual_property", size: "1.8 MB", uploadedAt: new Date("2024-11-01"), uploadedBy: "Legal Desk", tags: ["patent", "search", "ip"] },

    // Real Estate
    { id: "vault_46", name: "Office Lease Agreement.pdf", type: "pdf", category: "real_estate", size: "2.4 MB", uploadedAt: new Date("2023-11-15"), uploadedBy: "Legal Desk", tags: ["lease", "office", "indiranagar"] },
    { id: "vault_47", name: "Rent Agreement — Indiranagar.pdf", type: "pdf", category: "real_estate", size: "1.6 MB", uploadedAt: new Date("2023-11-15"), uploadedBy: "Legal Desk", tags: ["rent", "office", "agreement"] },
    { id: "vault_48", name: "Property Tax Receipt — FY25.pdf", type: "pdf", category: "real_estate", size: "234 KB", uploadedAt: new Date("2024-05-15"), uploadedBy: "Admin", tags: ["property-tax", "bbmp", "fy25"] },

    // Miscellaneous
    { id: "vault_49", name: "NDA Template — Standard.pdf", type: "pdf", category: "miscellaneous", size: "445 KB", uploadedAt: new Date("2024-01-10"), uploadedBy: "Legal Desk", tags: ["nda", "template", "standard"] },
    { id: "vault_50", name: "Company Logo — Brand Assets.zip", type: "pdf", category: "miscellaneous", size: "12.5 MB", uploadedAt: new Date("2024-02-01"), uploadedBy: "Design", tags: ["brand", "logo", "assets"] },
    { id: "vault_51", name: "Insurance Policy — Corporate.pdf", type: "pdf", category: "miscellaneous", size: "1.2 MB", uploadedAt: new Date("2024-06-01"), uploadedBy: "Admin", tags: ["insurance", "corporate", "policy"] },
    { id: "vault_52", name: "Business Card Design — Jnanesh.pdf", type: "pdf", category: "miscellaneous", size: "890 KB", uploadedAt: new Date("2024-04-15"), uploadedBy: "Design", tags: ["business-card", "branding"] },
];

// Helper to get documents by category
export function getDocumentsByCategory(category: DocumentCategory): DocumentVaultItem[] {
    return VAULT_DOCUMENTS.filter(d => d.category === category);
}

// Helper to get vault stats
export function getVaultStats() {
    const totalDocs = VAULT_DOCUMENTS.length;
    const totalSize = VAULT_DOCUMENTS.reduce((acc, doc) => {
        const sizeMatch = doc.size.match(/[\d.]+/);
        return acc + (sizeMatch ? parseFloat(sizeMatch[0]) : 0);
    }, 0);
    const byCategory = VAULT_CATEGORIES.map(cat => ({
        ...cat,
        count: VAULT_DOCUMENTS.filter(d => d.category === cat.id).length
    }));
    return { totalDocs, totalSize: totalSize.toFixed(1) + " MB", byCategory };
}

export interface ChatMsgItem {
    from: "user" | "ai" | "tool";
    text?: string;
    tool?: string;
    args?: string;
    result?: string;
    confidence?: number;
}

export const CHAT: ChatMsgItem[] = [
    { from: "ai", text: "I've reviewed the Share Subscription Agreement with Meridian Capital. Here's what stands out." },
    { from: "tool", tool: "analyze_contract", args: "C-2030 · 14 pages", result: "3 high-risk clauses, 2 missing protections" },
    { from: "ai", text: "The indemnity is uncapped, the liquidation preference is 2× (non-standard for a Series A), and there's no anti-dilution carve-out for the ESOP top-up. I'd negotiate the cap first — it carries the most downside.", confidence: 0.92 },
];

// Team Member types
export type TeamRole = "admin" | "legal" | "finance" | "operations" | "viewer";
export type TeamMemberStatus = "active" | "pending" | "inactive";

export interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: TeamRole;
    status: TeamMemberStatus;
    joinedAt: Date;
    avatar?: string;
    designation?: string;
}

export interface PendingInvitation {
    id: string;
    email: string;
    role: TeamRole;
    invitedAt: Date;
    expiresAt: Date;
}

// Mock Team Members
export const MOCK_TEAM: TeamMember[] = [
    {
        id: "team_1",
        name: "Jnanesh Shetty",
        email: "jnanesh@brandmonk.in",
        role: "admin",
        status: "active",
        joinedAt: new Date("2022-04-01"),
        designation: "Founder & CEO",
    },
    {
        id: "team_2",
        name: "Ananya Rao",
        email: "ananya@brandmonk.in",
        role: "legal",
        status: "active",
        joinedAt: new Date("2024-02-01"),
        designation: "Head of Legal",
    },
    {
        id: "team_3",
        name: "Vikram Nair",
        email: "vikram@brandmonk.in",
        role: "legal",
        status: "active",
        joinedAt: new Date("2024-02-15"),
        designation: "Legal Counsel",
    },
    {
        id: "team_4",
        name: "Priya Sharma",
        email: "priya@brandmonk.in",
        role: "finance",
        status: "active",
        joinedAt: new Date("2024-06-01"),
        designation: "Finance Manager",
    },
    {
        id: "team_5",
        name: "Rohan Mehta",
        email: "rohan@brandmonk.in",
        role: "operations",
        status: "active",
        joinedAt: new Date("2024-09-15"),
        designation: "Operations Lead",
    },
    {
        id: "team_6",
        name: "Arjun Nair",
        email: "arjun@brandmonk.in",
        role: "viewer",
        status: "active",
        joinedAt: new Date("2024-11-01"),
        designation: "Product Designer",
    },
];

// Mock Pending Invitations
export const MOCK_PENDING_INVITATIONS: PendingInvitation[] = [
    {
        id: "invite_1",
        email: "sneha@brandmonk.in",
        role: "finance",
        invitedAt: new Date("2024-12-20"),
        expiresAt: new Date("2024-12-27"),
    },
    {
        id: "invite_2",
        email: "karthik@brandmonk.in",
        role: "legal",
        invitedAt: new Date("2024-12-22"),
        expiresAt: new Date("2024-12-29"),
    },
];

// Role labels and colors
export const ROLE_LABELS: Record<TeamRole, { label: string; color: string; bgColor: string }> = {
    admin: { label: "Admin", color: "text-purple-600", bgColor: "bg-purple-500/10" },
    legal: { label: "Legal", color: "text-blue-600", bgColor: "bg-blue-500/10" },
    finance: { label: "Finance", color: "text-green-600", bgColor: "bg-green-500/10" },
    operations: { label: "Operations", color: "text-orange-600", bgColor: "bg-orange-500/10" },
    viewer: { label: "Viewer", color: "text-gray-600", bgColor: "bg-gray-500/10" },
};

// AI Chat types
export interface ChatConversation {
    id: string;
    title: string;
    updatedAt: Date;
    messageCount: number;
}

export interface ChatMessageItem {
    id: string;
    role: "user" | "ai" | "tool" | "suggestion";
    content: string;
    timestamp: Date;
    toolName?: string;
    toolArgs?: string;
    toolResult?: string;
    confidence?: number;
    actions?: AIAction[];
}

export interface AIAction {
    type: "review" | "rewrite" | "shorten" | "simplify" | "translate" | "compare" | "generate" | "summarize" | "export" | "share";
    label: string;
}

// Mock AI Chat Conversations
export const MOCK_CONVERSATIONS: ChatConversation[] = [
    { id: "conv_1", title: "Share Subscription Agreement Review", updatedAt: new Date("2024-12-18T10:30:00"), messageCount: 12 },
    { id: "conv_2", title: "NDA Draft for Vendor", updatedAt: new Date("2024-12-17T15:45:00"), messageCount: 8 },
    { id: "conv_3", title: "GST Compliance Query", updatedAt: new Date("2024-12-16T09:20:00"), messageCount: 5 },
    { id: "conv_4", title: "Employment Agreement Review", updatedAt: new Date("2024-12-15T14:10:00"), messageCount: 6 },
    { id: "conv_5", title: "Companies Act Amendment Query", updatedAt: new Date("2024-12-14T11:00:00"), messageCount: 3 },
];

// Mock AI Chat Messages
export const MOCK_AI_CHAT_MESSAGES: ChatMessageItem[] = [
    {
        id: "chat_msg_1",
        role: "ai",
        content: "I've reviewed the Share Subscription Agreement with Meridian Capital. Here's what stands out.",
        timestamp: new Date("2024-12-18T10:30:00"),
        actions: [
            { type: "summarize", label: "Summarize" },
            { type: "review", label: "Review in detail" },
        ],
    },
    {
        id: "chat_msg_2",
        role: "tool",
        content: "analyze_contract",
        timestamp: new Date("2024-12-18T10:30:01"),
        toolName: "analyze_contract",
        toolArgs: "C-2030 · 14 pages",
        toolResult: "3 high-risk clauses, 2 missing protections",
    },
    {
        id: "chat_msg_3",
        role: "ai",
        content: "The indemnity is uncapped, the liquidation preference is 2× (non-standard for a Series A), and there's no anti-dilution carve-out for the ESOP top-up. I'd negotiate the cap first — it carries the most downside.",
        timestamp: new Date("2024-12-18T10:30:05"),
        confidence: 0.92,
        actions: [
            { type: "rewrite", label: "Suggest alternative" },
            { type: "export", label: "Export analysis" },
        ],
    },
];

// Suggested prompts for AI Chat
export const SUGGESTED_PROMPTS = [
    "Summarize the key risks in my vendor agreements",
    "Draft an NDA for a new software vendor",
    "What's the due date for my next GST filing?",
    "Review the liability clause in my MSA",
    "Explain the implications of the new Companies Act amendment",
    "Generate a board resolution for ESOP allocation",
];

// Quick actions for AI Chat toolbar
export const QUICK_ACTIONS = [
    { id: "draft_contract", label: "Draft Contract", icon: "FileText" },
    { id: "review_document", label: "Review Document", icon: "Search" },
    { id: "check_compliance", label: "Check Compliance", icon: "Shield" },
    { id: "legal_research", label: "Legal Research", icon: "BookOpen" },
    { id: "explain_clause", label: "Explain Clause", icon: "MessageSquare" },
];

// ─── Enhanced AI Chat Types ─────────────────────────────────────────────────

// Conversation Types for AI Memory
export type ConversationType =
    | "general"
    | "contract_review"
    | "compliance"
    | "employment"
    | "gst"
    | "labour_law"
    | "legal_research"
    | "startup"
    | "fundraising"
    | "trademark"
    | "policy_generator";

// Conversation Folder
export type ConversationFolder = "recent" | "saved" | "templates" | "research" | "shared" | "trash";

// AI Action Modes
export type AIActionMode =
    | "ask"
    | "research"
    | "review"
    | "draft"
    | "summarize"
    | "rewrite"
    | "compare"
    | "explain"
    | "generate"
    | "analyze";

// Enhanced Chat Conversation
export interface EnhancedChatConversation {
    id: string;
    title: string;
    type: ConversationType;
    folder: ConversationFolder;
    updatedAt: Date;
    createdAt: Date;
    messageCount: number;
    isPinned: boolean;
    isShared: boolean;
    sharedWith?: string[];
    tags: string[];
    context?: string[];
    preview?: string;
}

// Chat Message with Rich Sections
export interface RichChatMessage {
    id: string;
    role: "user" | "ai" | "tool" | "system";
    content: string;
    timestamp: Date;
    actionMode?: AIActionMode;
    // Rich AI Response Sections
    sections?: {
        summary?: string;
        explanation?: string;
        applicableLaw?: {
            act: string;
            section: string;
            description: string;
        }[];
        businessRecommendation?: string;
        risks?: {
            level: "low" | "medium" | "high";
            description: string;
        }[];
        nextSteps?: {
            action: string;
            priority: "high" | "medium" | "low";
            deadline?: string;
        }[];
    };
    // Tool Usage
    toolName?: string;
    toolArgs?: string;
    toolResult?: string;
    toolSteps?: {
        name: string;
        status: "pending" | "running" | "completed" | "error";
        result?: string;
    }[];
    // Confidence and Sources
    confidence?: number;
    sources?: {
        title: string;
        url: string;
        type: "contract" | "law" | "article" | "template";
    }[];
    // Actions
    actions?: AIAction[];
    // Document Reference
    documentRef?: {
        id: string;
        name: string;
        type: string;
        pages?: number;
    };
}

// Context Item for AI Memory
export interface ContextItem {
    id: string;
    type: "company" | "contract" | "compliance" | "employee" | "document" | "template";
    label: string;
    value: string;
    icon?: string;
}

// Document Analysis Result
export interface DocumentAnalysis {
    id: string;
    name: string;
    type: string;
    size: string;
    pages?: number;
    uploadedAt: Date;
    extractedParties?: string[];
    keyDates?: {
        label: string;
        date: string;
    }[];
    detectedClauses?: {
        type: string;
        confidence: number;
        riskLevel: "low" | "medium" | "high";
    }[];
    summary?: string;
    referencedLaws?: string[];
    aiSuggestions?: string[];
}

// Suggested Prompts
export const ENHANCED_SUGGESTED_PROMPTS = [
    { text: "Review my employment agreement", category: "employment" as ConversationType },
    { text: "What GST applies to SaaS?", category: "gst" as ConversationType },
    { text: "Draft an NDA for a new vendor", category: "draft" as ConversationType },
    { text: "Explain the liability clause", category: "explain" as ConversationType },
    { text: "What's due before 15 July?", category: "compliance" as ConversationType },
    { text: "Analyze my Series A documents", category: "fundraising" as ConversationType },
    { text: "What are the Indian startup grants available?", category: "startup" as ConversationType },
    { text: "Review my vendor contract for risks", category: "contract_review" as ConversationType },
];

// AI Action Bar Actions
export const AI_ACTION_MODES: { id: AIActionMode; label: string; icon: string; description: string }[] = [
    { id: "ask", label: "Ask", icon: "MessageCircle", description: "Simple question & answer" },
    { id: "research", label: "Research", icon: "Search", description: "Deep research on a topic" },
    { id: "review", label: "Review", icon: "FileCheck", description: "Review documents" },
    { id: "draft", label: "Draft", icon: "FilePlus", description: "Draft new documents" },
    { id: "summarize", label: "Summarize", icon: "AlignLeft", description: "Summarize content" },
    { id: "rewrite", label: "Rewrite", icon: "RefreshCw", description: "Rewrite/edit content" },
    { id: "compare", label: "Compare", icon: "GitCompare", description: "Compare multiple items" },
    { id: "explain", label: "Explain", icon: "HelpCircle", description: "Explain legal concepts" },
    { id: "generate", label: "Generate", icon: "Wand2", description: "Generate legal artifacts" },
    { id: "analyze", label: "Analyze", icon: "BarChart3", description: "Analyze documents/data" },
];

// Conversation Type Configuration
export const CONVERSATION_TYPE_CONFIG: Record<ConversationType, { label: string; icon: string; color: string; bgColor: string }> = {
    general: { label: "General", icon: "MessageSquare", color: "text-gray-500", bgColor: "bg-gray-500/10" },
    contract_review: { label: "Contract Review", icon: "FileText", color: "text-blue-500", bgColor: "bg-blue-500/10" },
    compliance: { label: "Compliance", icon: "Shield", color: "text-green-500", bgColor: "bg-green-500/10" },
    employment: { label: "Employment", icon: "Users", color: "text-purple-500", bgColor: "bg-purple-500/10" },
    gst: { label: "GST", icon: "Rupee", color: "text-orange-500", bgColor: "bg-orange-500/10" },
    labour_law: { label: "Labour Law", icon: "Scale", color: "text-cyan-500", bgColor: "bg-cyan-500/10" },
    legal_research: { label: "Legal Research", icon: "BookOpen", color: "text-indigo-500", bgColor: "bg-indigo-500/10" },
    startup: { label: "Startup", icon: "Rocket", color: "text-pink-500", bgColor: "bg-pink-500/10" },
    fundraising: { label: "Fundraising", icon: "TrendingUp", color: "text-emerald-500", bgColor: "bg-emerald-500/10" },
    trademark: { label: "Trademark", icon: "Award", color: "text-amber-500", bgColor: "bg-amber-500/10" },
    policy_generator: { label: "Policy Generator", icon: "FileKey", color: "text-teal-500", bgColor: "bg-teal-500/10" },
};

// Mock Enhanced Conversations
export const ENHANCED_CONVERSATIONS: EnhancedChatConversation[] = [
    {
        id: "enc_1",
        title: "Share Subscription Agreement Review",
        type: "contract_review",
        folder: "recent",
        updatedAt: new Date("2024-12-18T10:30:00"),
        createdAt: new Date("2024-12-18T09:00:00"),
        messageCount: 12,
        isPinned: true,
        isShared: false,
        tags: ["funding", "high-risk"],
        preview: "Analyzed indemnity, liquidation preference...",
        context: ["BrandMonk Technologies", "Meridian Capital Advisors"],
    },
    {
        id: "enc_2",
        title: "NDA Draft for TechNova Vendor",
        type: "contract_review",
        folder: "recent",
        updatedAt: new Date("2024-12-17T15:45:00"),
        createdAt: new Date("2024-12-17T14:00:00"),
        messageCount: 8,
        isPinned: false,
        isShared: true,
        sharedWith: ["ananya@brandmonk.in", "vikram@brandmonk.in"],
        tags: ["vendor", "nda"],
        preview: "Drafted mutual NDA with Karnataka jurisdiction...",
        context: ["TechNova Solutions Pvt Ltd"],
    },
    {
        id: "enc_3",
        title: "GST Compliance Q4 2024",
        type: "compliance",
        folder: "recent",
        updatedAt: new Date("2024-12-16T09:20:00"),
        createdAt: new Date("2024-12-16T08:30:00"),
        messageCount: 5,
        isPinned: false,
        isShared: false,
        tags: ["gst", "filing"],
        preview: "GSTR-3B due on 20th January 2025...",
        context: ["BrandMonk Technologies", "GST Registration"],
    },
    {
        id: "enc_4",
        title: "Employment Agreement - Senior Engineer",
        type: "employment",
        folder: "saved",
        updatedAt: new Date("2024-12-15T14:10:00"),
        createdAt: new Date("2024-12-14T11:00:00"),
        messageCount: 6,
        isPinned: true,
        isShared: false,
        tags: ["employment", "esop"],
        preview: "Reviewed notice period and IP assignment clauses...",
        context: ["Rohan Mehta"],
    },
    {
        id: "enc_5",
        title: "Companies Act Amendment 2020",
        type: "legal_research",
        folder: "saved",
        updatedAt: new Date("2024-12-14T11:00:00"),
        createdAt: new Date("2024-12-10T10:00:00"),
        messageCount: 3,
        isPinned: false,
        isShared: true,
        sharedWith: ["ananya@brandmonk.in"],
        tags: ["research", "companies-act"],
        preview: "Key changes in decriminalization and CSR...",
    },
    {
        id: "enc_6",
        title: "Board Resolution ESOP Pool",
        type: "policy_generator",
        folder: "templates",
        updatedAt: new Date("2024-12-08T16:00:00"),
        createdAt: new Date("2024-12-08T15:00:00"),
        messageCount: 4,
        isPinned: false,
        isShared: false,
        tags: ["esop", "board-resolution"],
        preview: "Generated board resolution for 10% ESOP pool...",
    },
    {
        id: "enc_7",
        title: "Vendor Risk Analysis",
        type: "contract_review",
        folder: "research",
        updatedAt: new Date("2024-12-05T10:00:00"),
        createdAt: new Date("2024-12-05T09:00:00"),
        messageCount: 9,
        isPinned: false,
        isShared: false,
        tags: ["vendor", "risk"],
        preview: "Analyzed 8 vendor agreements for risks...",
    },
    {
        id: "enc_8",
        title: "Trademark Search - BrandMonk",
        type: "trademark",
        folder: "shared",
        updatedAt: new Date("2024-11-28T14:00:00"),
        createdAt: new Date("2024-11-28T13:00:00"),
        messageCount: 6,
        isPinned: false,
        isShared: true,
        sharedWith: ["legal@brandmonk.in"],
        tags: ["trademark", "ipo"],
        preview: "Trademark application status and class analysis...",
    },
    {
        id: "enc_9",
        title: "Old Contract Review",
        type: "contract_review",
        folder: "trash",
        updatedAt: new Date("2024-10-15T10:00:00"),
        createdAt: new Date("2024-10-10T09:00:00"),
        messageCount: 4,
        isPinned: false,
        isShared: false,
        tags: ["old", "archived"],
        preview: "Review of 2023 vendor agreement...",
    },
];

// Mock Current Context
export const MOCK_CURRENT_CONTEXT: ContextItem[] = [
    { id: "ctx_1", type: "company", label: "Company", value: "BrandMonk Technologies", icon: "Building2" },
    { id: "ctx_2", type: "company", label: "Type", value: "Private Limited", icon: "BadgeCheck" },
    { id: "ctx_3", type: "company", label: "Jurisdiction", value: "Karnataka", icon: "MapPin" },
    { id: "ctx_4", type: "company", label: "Employees", value: "42", icon: "Users" },
    { id: "ctx_5", type: "compliance", label: "GST Status", value: "Registered", icon: "Rupee" },
];

// Mock Document Analysis
export const MOCK_DOCUMENT_ANALYSIS: DocumentAnalysis = {
    id: "doc_anal_1",
    name: "Share Subscription Agreement - Meridian Capital.pdf",
    type: "pdf",
    size: "1.2 MB",
    pages: 14,
    uploadedAt: new Date("2024-12-18T09:00:00"),
    extractedParties: ["Meridian Capital Advisors LLP", "BrandMonk Technologies Pvt Ltd", "Jnanesh Shetty (Founder)"],
    keyDates: [
        { label: "Agreement Date", date: "15 December 2024" },
        { label: "Completion Deadline", date: "31 December 2024" },
        { label: "Long Stop Date", date: "15 January 2025" },
    ],
    detectedClauses: [
        { type: "Indemnity", confidence: 0.95, riskLevel: "high" },
        { type: "Liquidation Preference", confidence: 0.92, riskLevel: "high" },
        { type: "Anti-Dilution", confidence: 0.88, riskLevel: "medium" },
        { type: "Voting Rights", confidence: 0.85, riskLevel: "medium" },
        { type: "Governing Law", confidence: 0.99, riskLevel: "low" },
    ],
    summary: "Series A Share Subscription Agreement with standard investor rights including pro-rata, information rights, and board representation. Key concerns: uncapped indemnity and 2× liquidation preference.",
    referencedLaws: [
        "Companies Act, 2013 - Section 42",
        "SEBI (ICDR) Regulations, 2018",
        "Income Tax Act, 1961 - Section 56(2)(viib)",
    ],
    aiSuggestions: [
        "Negotiate indemnity cap at 1× subscription amount",
        "Reduce liquidation preference to 1× standard",
        "Add anti-dilution protection for ESOP pool",
        "Include market-based valuation definition",
    ],
};

// Rich AI Response Templates
export function generateRichAIResponse(
    userMessage: string,
    actionMode: AIActionMode = "ask"
): RichChatMessage {
    const lowerMsg = userMessage.toLowerCase();

    // Contract Review Response
    if (lowerMsg.includes("review") || lowerMsg.includes("analyze") || lowerMsg.includes("contract")) {
        return {
            id: `msg_${Date.now()}`,
            role: "ai",
            content: "I've completed a comprehensive analysis of the Share Subscription Agreement. Here's what you need to know:",
            timestamp: new Date(),
            actionMode,
            sections: {
                summary: "The SSA has 3 high-risk clauses that require immediate attention before signing. The uncapped indemnity and 2× liquidation preference are non-standard for a Series A round.",
                explanation: `**Key Issues Identified:**

1. **Uncapped Indemnity** - The current clause exposes you to unlimited liability. Market standard is 1× the subscription amount.

2. **2× Liquidation Preference** - Non-standard for Indian Series A (market is 1×). This means investors get 2× their money back before common shareholders in an exit.

3. **Missing Anti-Dilution** - No carve-out for ESOP pool expansion, which could dilute investor returns unexpectedly.

**Positive Points:**
- Standard pro-rata rights included
- Information rights are reasonable (quarterly + annual)
- Board seat composition is fair (2 founder, 1 investor, 1 independent)`,
                applicableLaw: [
                    { act: "Companies Act, 2013", section: "Section 42", description: "Governes issue of securities/shares to investors" },
                    { act: "SEBI (ICDR) Regulations", section: "Regulation 71", description: "Pricing guidelines for preferential issues" },
                    { act: "Income Tax Act", section: "Section 56(2)(viib)", description: "Valuation requirements to prevent share premium being treated as income" },
                ],
                businessRecommendation: "Do NOT sign in current form. Redline the indemnity cap (1×) and liquidation preference (1×) before proceeding. The investor is likely expecting negotiation on these terms.",
                risks: [
                    { level: "high", description: "Uncapped indemnity exposes founders to personal liability in case of disputes" },
                    { level: "high", description: "2× liquidation preference significantly reduces founder upside in exits below 2× valuation" },
                    { level: "medium", description: "Missing ESOP anti-dilution could cause cap table conflicts during hiring" },
                ],
                nextSteps: [
                    { action: "Redline indemnity clause to cap at 1× subscription amount", priority: "high", deadline: "Before next investor call" },
                    { action: "Negotiate liquidation preference down to 1×", priority: "high", deadline: "Before next investor call" },
                    { action: "Add ESOP pool anti-dilution carve-out", priority: "medium", deadline: "Before signing" },
                    { action: "Get CA confirmation on Section 56(2)(viib) compliance", priority: "medium" },
                ],
            },
            confidence: 0.94,
            sources: [
                { title: "Companies Act 2013 - Section 42", url: "https://www.mca.gov.in", type: "law" },
                { title: "SEBI ICDR Regulations 2018", url: "https://www.sebi.gov.in", type: "law" },
                { title: "Indian Startup M&A Playbook", url: "https://example.com/startup-playbook", type: "article" },
            ],
            actions: [
                { type: "generate", label: "Generate Redlined Document" },
                { type: "summarize", label: "Executive Summary" },
                { type: "export", label: "Export to PDF" },
                { type: "share", label: "Share with Team" },
            ],
            toolName: "analyze_contract",
            toolArgs: "SSA-Meridian · 14 pages · 3 high-risk clauses",
            toolResult: "Analysis complete: 3 high-risk, 2 medium-risk, 5 low-risk clauses identified",
            toolSteps: [
                { name: "Extract text from document", status: "completed", result: "14 pages processed" },
                { name: "Identify key clauses", status: "completed", result: "23 clauses detected" },
                { name: "Risk assessment", status: "completed", result: "3 high-risk issues found" },
                { name: "Generate recommendations", status: "completed", result: "5 suggestions generated" },
            ],
        };
    }

    // GST/Compliance Response
    if (lowerMsg.includes("gst") || lowerMsg.includes("compliance") || lowerMsg.includes("due") || lowerMsg.includes("filing")) {
        return {
            id: `msg_${Date.now()}`,
            role: "ai",
            content: "Here's your GST compliance status for December 2024:",
            timestamp: new Date(),
            actionMode,
            sections: {
                summary: "Your GSTR-3B for December 2024 is due on 20th January 2025. You have 22 days to file. Current compliance score: 85%.",
                explanation: `**Upcoming GST Deadlines:**

| Return | Due Date | Status |
|--------|----------|--------|
| GSTR-1 | 11 Jan 2025 | Pending |
| GSTR-3B | 20 Jan 2025 | Pending |
| GSTR-2B | 14 Jan 2025 | Auto-populated |

**Documents Required for GSTR-3B:**
1. GSTR-1 (outward supplies) - ₹12,50,000 total sales
2. GSTR-2B (inward ITC) - Auto-calculated
3. Payment challan - ₹2,25,000 GST deposited
4. Amendment invoices if any adjustments

**Input Tax Credit Status:**
- Available ITC: ₹8,45,000
- Provisional ITC: ₹1,20,000
- Final ITC: ₹7,25,000`,
                applicableLaw: [
                    { act: "CGST Act, 2017", section: "Section 39", description: "Monthly GSTR-3B return filing requirement" },
                    { act: "CGST Act, 2017", section: "Section 16", description: "Eligibility and conditions for input tax credit" },
                    { act: "CGST Act, 2017", section: "Section 50", description: "Interest on late payment of tax" },
                ],
                businessRecommendation: "File GSTR-1 first to confirm outward supply figures, then file GSTR-3B before the 20th to avoid ₹225/day penalty and maintain compliance score.",
                risks: [
                    { level: "medium", description: "Delayed filing attracts 1% monthly penalty on tax dues" },
                    { level: "low", description: "Provisional ITC of ₹1.2L may need reconciliation with GSTR-2B" },
                ],
                nextSteps: [
                    { action: "Reconcile GSTR-2B with purchase invoices", priority: "high", deadline: "Before 14 Jan" },
                    { action: "File GSTR-1", priority: "high", deadline: "Before 11 Jan" },
                    { action: "File GSTR-3B", priority: "high", deadline: "Before 20 Jan" },
                    { action: "Update GST portal with any amendment invoices", priority: "medium", deadline: "Before 15 Jan" },
                ],
            },
            confidence: 0.98,
            actions: [
                { type: "generate", label: "Generate Filing Checklist" },
                { type: "summarize", label: "View All Deadlines" },
                { type: "export", label: "Export to Calendar" },
            ],
            toolName: "check_compliance",
            toolArgs: "GST · December 2024 · 22 days remaining",
            toolResult: "GSTR-3B due: 20 Jan 2025 · Tax liability: ₹2,25,000",
        };
    }

    // Draft NDA Response
    if (lowerMsg.includes("draft") && (lowerMsg.includes("nda") || lowerMsg.includes("agreement"))) {
        return {
            id: `msg_${Date.now()}`,
            role: "ai",
            content: "I've drafted a Mutual NDA based on your preferences and the information provided.",
            timestamp: new Date(),
            actionMode,
            sections: {
                summary: "Drafted Mutual NDA with Karnataka jurisdiction, 3-year confidentiality period, and standard carve-outs. Ready for review and customization.",
                explanation: `**Document Generated: Mutual NDA**

**Parties:**
- Disclosing Party: BrandMonk Technologies Pvt Ltd
- Receiving Party: [Counterparty Name]

**Key Terms:**
• Jurisdiction: Karnataka courts
• Confidentiality Period: 3 years from disclosure
• Governing Law: Indian law
• Notice Period: 30 days for termination

**Included Clauses:**
1. Definition of Confidential Information
2. Obligations of Receiving Party
3. Exclusions (public info, independently developed, etc.)
4. Term and Termination
5. Return of Information
6. Remedies (injunctive relief)
7. Non-disclosure obligations survive termination`,
                applicableLaw: [
                    { act: "Indian Contract Act, 1872", section: "Section 1", description: "General principles of contract law" },
                    { act: "Specific Relief Act", section: "Section 51", description: "Specific performance and injunctions" },
                ],
                businessRecommendation: "This NDA template is suitable for initial discussions. For long-term partnerships or significant disclosures, consider adding specific safeguards for source code and technical documentation.",
                risks: [
                    { level: "low", description: "Standard mutual NDA - balanced protection for both parties" },
                ],
                nextSteps: [
                    { action: "Review and customize party details", priority: "high" },
                    { action: "Add specific confidential information categories if needed", priority: "medium" },
                    { action: "Send to counterparty for review", priority: "medium" },
                ],
            },
            confidence: 0.96,
            actions: [
                { type: "generate", label: "Download Draft" },
                { type: "review", label: "Preview Document" },
                { type: "rewrite", label: "Customize Further" },
                { type: "share", label: "Share with Team" },
            ],
            toolName: "draft_document",
            toolArgs: "Type: NDA Mutual · Jurisdiction: Karnataka · Duration: 3 years",
            toolResult: "Document drafted: 8 clauses, 4 pages",
            toolSteps: [
                { name: "Load NDA template", status: "completed", result: "Template: NDA_MUTUAL_V2" },
                { name: "Apply company preferences", status: "completed", result: "Karnataka jurisdiction, 3yr term" },
                { name: "Customize clauses", status: "completed", result: "8 standard clauses" },
                { name: "Generate document", status: "completed", result: "Draft ready for review" },
            ],
        };
    }

    // Default Response
    return {
        id: `msg_${Date.now()}`,
        role: "ai",
        content: "I understand you're asking about legal matters. Let me help you with that.",
        timestamp: new Date(),
        actionMode,
        sections: {
            summary: "I can assist with contract review, compliance tracking, document drafting, and legal research for Indian businesses.",
            explanation: `Based on your query, I can help with:

**Contract Analysis**
• Review agreements for risks and missing clauses
• Suggest redline language
• Compare with market standards

**Compliance Management**
• Track GST, TDS, ROC, PF/ESI deadlines
• Generate filing checklists
• Monitor regulatory changes

**Document Drafting**
• NDAs, MSAs, Employment agreements
• Board resolutions
• Legal policies and templates

**Legal Research**
• Indian corporate law
• Startup regulations
• Industry-specific compliance

Your current context: BrandMonk Technologies (42 employees, Karnataka, GST registered)`,
            businessRecommendation: "Tell me more about what you're working on - a specific contract, compliance deadline, or document you need help with.",
        },
        confidence: 0.85,
        actions: [
            { type: "summarize", label: "View My Capabilities" },
            { type: "review", label: "Review a Contract" },
            { type: "generate", label: "Draft a Document" },
        ],
    };
}

// AI response generator helper
export function generateAIResponse(userMessage: string): { content: string; toolName?: string; toolArgs?: string; toolResult?: string; confidence?: number; actions?: AIAction[] } {
    const lowerMsg = userMessage.toLowerCase();

    if (lowerMsg.includes("summarize") && lowerMsg.includes("risk")) {
        return {
            content: "I've analyzed your 8 active vendor agreements. Key findings:\n\n• 3 contracts have uncapped liability clauses\n• 2 agreements lack a governing law clause (recommend Karnataka)\n• 1 contract (Kaveri Textiles) expires in 14 days without renewal notice\n\nYour overall vendor risk score is 65/100. The most critical action is sending a renewal notice to Kaveri Textiles immediately.",
            toolName: "analyze_contracts",
            toolResult: "8 contracts analyzed · 3 high-risk · 2 medium-risk · 3 low-risk",
            confidence: 0.94,
            actions: [
                { type: "summarize", label: "Get full report" },
                { type: "export", label: "Export to PDF" },
            ],
        };
    }

    if (lowerMsg.includes("draft") && lowerMsg.includes("nda")) {
        return {
            content: "I'll draft a Mutual NDA for your software vendor. Based on your AI preferences, I'll use:\n\n• Karnataka jurisdiction\n• 3-year confidentiality period\n• Standard carve-outs for publicly available information\n\nThe draft will include:\n1. Definition of Confidential Information\n2. Obligations of receiving party\n3. Exclusions from confidentiality\n4. Term and termination\n5. Return of information clause",
            toolName: "draft_document",
            toolArgs: "Template: NDA Mutual · Jurisdiction: Karnataka · Duration: 3 years",
            confidence: 0.96,
            actions: [
                { type: "generate", label: "Generate draft" },
                { type: "review", label: "Preview template" },
            ],
        };
    }

    if (lowerMsg.includes("gst") && (lowerMsg.includes("due") || lowerMsg.includes("filing"))) {
        return {
            content: "Your next GST filing deadline is:\n\n• **GSTR-3B for December 2024** due on **20th January 2025**\n\nDocuments needed:\n• GSTR-1 (outward supplies)\n• GSTR-2A (inward supplies)\n• Payment challans for tax deposit\n\nYou have 22 days to file. Your compliance score for GST is currently 85%.",
            toolName: "check_compliance",
            toolArgs: "Compliance type: GST · Period: December 2024",
            confidence: 0.98,
            actions: [
                { type: "generate", label: "Generate filing checklist" },
                { type: "summarize", label: "View all GST deadlines" },
            ],
        };
    }

    if (lowerMsg.includes("liability") && lowerMsg.includes("msa")) {
        return {
            content: "I've reviewed the liability clause in your MSA with TechNova. Here's what I found:\n\n**Current Clause Issues:**\n• Liability is uncapped (market standard is 12 months' fees)\n• No carve-out for consequential damages\n• No mutual limitation structure\n\n**Recommended Negotiation Points:**\n1. Cap liability at the greater of ₹50 lakhs or 12 months' fees\n2. Add mutual carve-out for IP infringement and confidentiality breach\n3. Limit indirect/consequential damages to 6 months' fees\n\nThe current clause exposes you to significant downside risk. I'd recommend redlining this before signing.",
            toolName: "analyze_clause",
            toolArgs: "Clause type: Liability · Contract: MSA-TechNova",
            confidence: 0.89,
            actions: [
                { type: "rewrite", label: "Suggest alternative language" },
                { type: "compare", label: "Compare with standard clause" },
            ],
        };
    }

    if (lowerMsg.includes("companies act") || lowerMsg.includes("amendment")) {
        return {
            content: "The Companies (Amendment) Act 2020 and subsequent notifications have introduced several key changes relevant to your private limited company:\n\n**Key Changes:**\n\n1. **Decriminalization**: 35 compoundable offences moved from courts to in-house adjudication\n\n2. **CSR**: Mandatory 2% spend now applies to companies with ₹250+ crore turnover (increased from ₹1000 crore)\n\n3. **Independent Directors**: Must hold first board meeting within 30 days of appointment\n\n4. **Audit Rotation**: Mandatory partner rotation every 5 years for listed companies\n\n5. **Director KYC**: Annual DIR-3 KYC filing mandatory for all directors\n\n**Action Items for BrandMonk:**\n• Ensure DIR-3 KYC is filed for all directors before due date\n• Review board meeting frequency compliance",
            confidence: 0.92,
            actions: [
                { type: "summarize", label: "Get compliance checklist" },
                { type: "generate", label: "Generate board resolution" },
            ],
        };
    }

    if (lowerMsg.includes("board resolution") || (lowerMsg.includes("esop") && lowerMsg.includes("allocation"))) {
        return {
            content: "I'll help you generate a Board Resolution for ESOP allocation. Based on your company details:\n\n**Resolution Details:**\n• Company: BrandMonk Technologies Pvt Ltd\n• CIN: U72900KA2022PTC161204\n• Total ESOP Pool: 10% of paid-up capital\n• Number of options: To be determined based on employee allocation\n\n**Key Clauses to Include:**\n1. Authorization of ESOP pool\n2. Identification of select employees\n3. Vesting schedule (typically 4 years with 1-year cliff)\n4. Exercise price determination\n5. Grant date and terms\n\n**Required Documents:**\n• Special resolution under Section 62(1)(b)\n• Employee stock option scheme (ESOS) document\n• Valuation report from registered valuer",
            toolName: "generate_document",
            toolArgs: "Document type: Board Resolution · Purpose: ESOP Allocation",
            confidence: 0.95,
            actions: [
                { type: "generate", label: "Generate resolution" },
                { type: "review", label: "Preview template" },
            ],
        };
    }

    // Default response
    return {
        content: "I understand you're asking about legal matters. Let me help you with that.\n\nBased on your query, I can assist with:\n• Contract review and analysis\n• Compliance deadline tracking\n• Document drafting (NDAs, agreements, resolutions)\n• Legal research on Indian corporate law\n• Risk assessment for your agreements\n\nCould you provide more details about what you'd like to accomplish? For example:\n• Which specific contract or clause you'd like reviewed\n• What type of document you need drafted\n• Which compliance requirement you're asking about",
        confidence: 0.85,
        actions: [
            { type: "summarize", label: "How can you help?" },
        ],
    };
}