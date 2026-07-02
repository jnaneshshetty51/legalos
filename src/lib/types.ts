// User types
export interface User {
    id: string;
    email: string;
    name: string;
    role: "founder" | "legal" | "hr" | "finance" | "ca" | "external";
    avatar?: string;
    createdAt: Date;
}

// Company types
export interface Company {
    id: string;
    name: string;
    type: "private_limited" | "llp" | "opc" | "partnership" | "sole_proprietorship";
    gstin?: string; // 15-digit GST registration
    pan?: string; // 10-char PAN
    cin?: string; // 21-char MCA CIN
    state: string;
    address: string;
    city: string;
    pincode: string;
    industry?: string;
    size?: "solo" | "2-10" | "11-50" | "51-200" | "200+";
    foundedDate?: Date;
    aiPreferences: AIPreferences;
    createdAt: Date;
    updatedAt: Date;
}

export interface AIPreferences {
    defaultJurisdiction: string;
    defaultArbitrationCity: string;
    standardNoticePeriod: string;
    preferredClauses: string[];
    approvedTemplates: string[];
}

// Contract types
export type ContractStatus = "draft" | "review" | "sent" | "signed" | "expired" | "archived" | "renewing";
export type ContractType = "nda" | "msa" | "employment" | "freelancer" | "vendor" | "service" | "saas" | "partnership" | "shareholder" | "consulting" | "lease" | "custom";
export type RiskLevel = "low" | "medium" | "high";

export interface Contract {
    id: string;
    companyId: string;
    name: string;
    type: ContractType;
    status: ContractStatus;
    parties: Party[];
    value?: string; // INR value
    riskScore?: number; // 0-100
    expiryDate?: Date;
    owner: string; // User ID
    tags: string[];
    currentVersionId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Party {
    name: string;
    type: "company" | "individual";
    email?: string;
    contact?: string;
}

export interface ContractVersion {
    id: string;
    contractId: string;
    versionNumber: string;
    content: string;
    clauses: Clause[];
    aiAnalysis?: AIAnalysis;
    createdBy: string;
    createdAt: Date;
    changeSummary?: string;
}

export interface Clause {
    id: string;
    type: ClauseType;
    title: string;
    originalText: string;
    aiSummary?: string;
    riskLevel: RiskLevel;
    alternatives?: string[];
    references?: string[];
    suggestions?: string[];
}

export type ClauseType =
    | "termination"
    | "payment"
    | "liability"
    | "indemnity"
    | "jurisdiction"
    | "ip"
    | "warranty"
    | "confidentiality"
    | "force_majeure"
    | "dispute_resolution"
    | "non_compete"
    | "non_solicitation"
    | "assignment"
    | "notice"
    | "renewal"
    | "severability"
    | "amendment"
    | "counterparts"
    | "entire_agreement";

export interface AIAnalysis {
    summary: string;
    overallRiskScore: number;
    keyIssues: string[];
    missingClauses: ClauseType[];
    recommendations: string[];
    plainEnglishExplanations: Record<string, string>;
}

// Compliance types
export type ComplianceType = "gst" | "tds" | "roc" | "pf" | "esi" | "professional_tax" | "labour" | "director_kyc" | "annual_filing";
export type ComplianceStatus = "pending" | "due" | "overdue" | "completed" | "upcoming";

export interface ComplianceTask {
    id: string;
    companyId: string;
    type: ComplianceType;
    title: string;
    description: string;
    deadline: Date;
    status: ComplianceStatus;
    documentsRequired: string[];
    governmentLink?: string;
    responsibleUserId: string;
    proofUrl?: string;
    completedAt?: Date;
    createdAt: Date;
}

// Document types
export interface Document {
    id: string;
    companyId: string;
    contractId?: string;
    name: string;
    type: "pdf" | "docx" | "xlsx" | "png" | "jpg";
    folder: string;
    tags: string[];
    fileUrl: string;
    fileSize: string;
    ocrText?: string;
    uploadedBy: string;
    uploadedAt: Date;
    metadata?: Record<string, unknown>;
}

// Chat types
export interface ChatMessage {
    id: string;
    role: "user" | "ai" | "system" | "tool";
    content: string;
    timestamp: Date;
    attachments?: string[];
    confidence?: number;
    actions?: AIAction[];
    metadata?: Record<string, unknown>;
}

export interface AIAction {
    type: "review" | "rewrite" | "shorten" | "simplify" | "translate" | "compare" | "generate" | "summarize" | "export" | "share";
    label: string;
    result?: unknown;
}

export interface AIConversation {
    id: string;
    userId: string;
    companyId: string;
    contextType?: "contract" | "compliance" | "general" | "research";
    contextId?: string;
    messages: ChatMessage[];
    summary?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Notification types
export interface Notification {
    id: string;
    userId: string;
    companyId: string;
    type: "compliance" | "contract" | "team" | "system";
    title: string;
    message: string;
    read: boolean;
    actionUrl?: string;
    createdAt: Date;
}

// Template types
export interface Template {
    id: string;
    name: string;
    category: TemplateCategory;
    description: string;
    content: string;
    variables: TemplateVariable[];
    clauses: string[]; // ClauseType[]
    isPublic: boolean;
    companyId?: string;
    usageCount: number;
    createdAt: Date;
}

export type TemplateCategory =
    | "employment"
    | "consulting"
    | "freelancer"
    | "nda"
    | "business"
    | "startup"
    | "hr"
    | "policies";

export interface TemplateVariable {
    name: string;
    label: string;
    type: "text" | "number" | "date" | "select" | "currency";
    required: boolean;
    options?: string[];
    defaultValue?: string;
}

// API Response types
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}