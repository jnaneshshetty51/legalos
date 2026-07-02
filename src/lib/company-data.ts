// Indian Company Types
export type IndianCompanyType =
    | "private_limited"
    | "public_limited"
    | "llp"
    | "opc"
    | "partnership"
    | "sole_proprietorship"
    | "section_8_company"
    | "trust"
    | "society"
    | "startup";

// Company Status
export type CompanyStatus = "active" | "under_creation" | "strike_off" | "liquidated" | "dissolved";

// Indian States and Union Territories
export const INDIAN_STATES = [
    { code: "AN", name: "Andaman and Nicobar Islands" },
    { code: "AP", name: "Andhra Pradesh" },
    { code: "AR", name: "Arunachal Pradesh" },
    { code: "AS", name: "Assam" },
    { code: "BR", name: "Bihar" },
    { code: "CH", name: "Chandigarh" },
    { code: "CT", name: "Chhattisgarh" },
    { code: "DN", name: "Dadra and Nagar Haveli and Daman and Diu" },
    { code: "DL", name: "Delhi" },
    { code: "GA", name: "Goa" },
    { code: "GJ", name: "Gujarat" },
    { code: "HR", name: "Haryana" },
    { code: "HP", name: "Himachal Pradesh" },
    { code: "JK", name: "Jammu and Kashmir" },
    { code: "JH", name: "Jharkhand" },
    { code: "KA", name: "Karnataka" },
    { code: "KL", name: "Kerala" },
    { code: "LA", name: "Ladakh" },
    { code: "LD", name: "Lakshadweep" },
    { code: "MP", name: "Madhya Pradesh" },
    { code: "MH", name: "Maharashtra" },
    { code: "MN", name: "Manipur" },
    { code: "ML", name: "Meghalaya" },
    { code: "MZ", name: "Mizoram" },
    { code: "NL", name: "Nagaland" },
    { code: "OR", name: "Odisha" },
    { code: "PY", name: "Puducherry" },
    { code: "PB", name: "Punjab" },
    { code: "RJ", name: "Rajasthan" },
    { code: "SK", name: "Sikkim" },
    { code: "TN", name: "Tamil Nadu" },
    { code: "TG", name: "Telangana" },
    { code: "TR", name: "Tripura" },
    { code: "UP", name: "Uttar Pradesh" },
    { code: "UT", name: "Uttarakhand" },
    { code: "WB", name: "West Bengal" },
] as const;

// Industries
export const INDUSTRIES = [
    "Technology",
    "Healthcare",
    "Manufacturing",
    "Finance & Banking",
    "Retail & E-commerce",
    "Education",
    "Real Estate",
    "Food & Beverage",
    "Transportation & Logistics",
    "Media & Entertainment",
    "Telecommunications",
    "Energy & Utilities",
    "Construction",
    "Agriculture",
    "Pharmaceuticals",
    "Hospitality & Tourism",
    "Consulting",
    "Legal Services",
    "Other",
] as const;

// Company Type Labels
export const COMPANY_TYPE_LABELS: Record<IndianCompanyType, string> = {
    private_limited: "Private Limited",
    public_limited: "Public Limited",
    llp: "Limited Liability Partnership (LLP)",
    opc: "One Person Company (OPC)",
    partnership: "Partnership",
    sole_proprietorship: "Sole Proprietorship",
    section_8_company: "Section 8 Company (Non-Profit)",
    trust: "Trust",
    society: "Society",
    startup: "Startup",
};

// ROC Offices by State
export const ROC_OFFICES: Record<string, string[]> = {
    "Delhi": ["ROC Delhi"],
    "Maharashtra": ["ROC Mumbai", "ROC Pune"],
    "Karnataka": ["ROC Bangalore"],
    "Tamil Nadu": ["ROC Chennai"],
    "Gujarat": ["ROC Ahmedabad"],
    "West Bengal": ["ROC Kolkata"],
    "Telangana": ["ROC Hyderabad"],
    "Andhra Pradesh": ["ROC Vijayawada", "ROC Visakhapatnam"],
    "Kerala": ["ROC Ernakulam"],
    "Rajasthan": ["ROC Jaipur"],
    "Punjab": ["ROC Chandigarh"],
    "Haryana": ["ROC Chandigarh"],
    "Uttar Pradesh": ["ROC Lucknow", "ROC Kanpur"],
    "Madhya Pradesh": ["ROC Indore", "ROC Gwalior"],
    "Chhattisgarh": ["ROC Raipur"],
    "Odisha": ["ROC Bhubaneswar"],
    "Bihar": ["ROC Patna"],
    "Jharkhand": ["ROC Ranchi"],
    "Assam": ["ROC Guwahati"],
    "Other": ["ROC (Other)"],
};

// Compliance Types
export type ComplianceType =
    | "gst"
    | "tds"
    | "roc"
    | "pf"
    | "esi"
    | "professional_tax"
    | "labour_laws"
    | "director_kyc"
    | "annual_filing"
    | "inc_tax"
    | "msme"
    | "startupindia";

export const COMPLIANCE_TYPES: { value: ComplianceType; label: string; description: string }[] = [
    { value: "gst", label: "GST", description: "Goods and Services Tax filing" },
    { value: "tds", label: "TDS", description: "Tax Deducted at Source" },
    { value: "roc", label: "ROC Filing", description: "Registrar of Companies annual filings" },
    { value: "pf", label: "PF", description: "Provident Fund compliance" },
    { value: "esi", label: "ESI", description: "Employee State Insurance" },
    { value: "professional_tax", label: "Professional Tax", description: "State professional tax" },
    { value: "labour_laws", label: "Labour Laws", description: "Shop & Establishment, Labour compliance" },
    { value: "director_kyc", label: "Director KYC", description: "DIN KYC filing" },
    { value: "annual_filing", label: "Annual Filing", description: "Company annual returns" },
    { value: "inc_tax", label: "Income Tax", description: "Corporate income tax" },
    { value: "msme", label: "MSME", description: "MSME registration renewal" },
    { value: "startupindia", label: "Startup India", description: "Startup India recognition" },
];

// Notification Frequency
export type NotificationFrequency = "daily" | "weekly" | "monthly";

// Reminder Days
export type ReminderDays = 1 | 3 | 7 | 15 | 30;

// Notification Channels
export type NotificationChannel = "email" | "sms" | "in_app" | "whatsapp";

// Employment Types
export type EmploymentType = "full_time" | "part_time" | "contract" | "intern" | "consultant";

// Employment Status
export type EmploymentStatus = "active" | "on_leave" | "probation" | "resigned" | "terminated";

// Legal Contact Types
export type LegalContactType = "lawyer" | "ca" | "cs" | "compliance_consultant" | "law_firm" | "tax_advisor";

// Area of Practice
export type AreaOfPractice =
    | "corporate_law"
    | "ip_law"
    | "tax_law"
    | "labour_law"
    | "real_estate"
    | "criminal_law"
    | "civil_litigation"
    | "arbitration"
    | "securities_law"
    | "bankruptcy_law"
    | "family_law"
    | "other";

// Document Types for Upload
export type DocumentType =
    | "certificate_of_incorporation"
    | "gst_registration"
    | "pan_card"
    | "tan_letter"
    | "msme_certificate"
    | "moa_aoa"
    | "dsc"
    | "din"
    | "other";

// Director Interface
export interface Director {
    id: string;
    fullName: string;
    din: string; // 8-digit Director Identification Number
    designation: string;
    email: string;
    phone: string;
    appointmentDate: string;
    pan: string; // 10-character alphanumeric
    dscStatus: "valid" | "expired" | "pending" | "not_applicable";
    isAuthorizedSignatory: boolean;
    residentialAddress?: string;
}

// Branch/Office Interface
export interface Branch {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    gstin?: string; // 15-digit GSTIN
    managerName?: string;
    managerPhone?: string;
    isRegisteredOffice: boolean;
}

// Employee Interface
export interface Employee {
    id: string;
    fullName: string;
    designation: string;
    department: string;
    email: string;
    phone: string;
    joiningDate: string;
    employmentType: EmploymentType;
    status: EmploymentStatus;
    employeeCode?: string;
}

// Legal Contact Interface
export interface LegalContact {
    id: string;
    contactType: LegalContactType;
    organizationName: string;
    contactName: string;
    email: string;
    phone: string;
    areaOfPractice: AreaOfPractice;
    address?: string;
    isPrimary: boolean;
}

// Compliance Preferences Interface
export interface CompliancePreferences {
    frequency: NotificationFrequency;
    reminderDays: ReminderDays[];
    complianceTypes: ComplianceType[];
    notificationChannels: NotificationChannel[];
    responsiblePersons: string[]; // User IDs
}

// Document Upload Interface
export interface DocumentUpload {
    id: string;
    type: DocumentType;
    fileName: string;
    fileSize: string;
    uploadedAt: Date;
    ocrStatus: "pending" | "processing" | "completed" | "failed";
    ocrExtractedData?: Record<string, string>;
    verified: boolean;
    verifiedAt?: Date;
}

// Registered Office Interface
export interface RegisteredOffice {
    address: string;
    city: string;
    state: string;
    pincode: string;
    jurisdiction: string; // ROC Office
    rocOffice: string;
}

// Main Company Interface
export interface CompanyData {
    // Step 1: Company Profile
    id: string;
    logo?: string;
    legalName: string;
    brandName?: string;
    companyType: IndianCompanyType;
    dateOfIncorporation: string;
    companyStatus: CompanyStatus;
    website?: string;
    email: string;
    phone: string;

    // Step 2: Government Information
    cin?: string; // 21-character CIN
    gstin?: string; // 15-digit GSTIN
    pan?: string; // 10-character PAN
    tan?: string; // 10-character TAN (e.g., DELN12345)
    msmeRegistration?: string;
    startupIndiaRecognition?: string;
    iec?: string; // Import Export Code
    fssai?: string; // Food Safety and Standards Authority of India
    shopsEstablishment?: string;
    professionalTax?: string;

    // Step 3: Directors
    directors: Director[];

    // Step 4: Registered Office
    registeredOffice: RegisteredOffice;

    // Step 5: Branches
    branches: Branch[];

    // Step 6: Company Type Configuration (additional config based on type)
    companyTypeConfig?: {
        capitalAuthorized?: string;
        capitalPaidUp?: string;
        shareholders?: number;
        keyClauses?: string[];
    };

    // Step 7: Industry
    industry: string;

    // Step 8: Employees
    employees: Employee[];

    // Step 9: Legal Contacts
    legalContacts: LegalContact[];

    // Step 10: Compliance Preferences
    compliancePreferences: CompliancePreferences;

    // Step 11: Completion
    setupCompleted: boolean;
    setupCompletedAt?: Date;

    // Document Uploads
    documents: DocumentUpload[];

    // AI Context
    aiContext: {
        jurisdiction: string;
        defaultNoticePeriod: string;
        standardClauses: string[];
        approvedTemplates: string[];
    };

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

// Initial Company Data
export const initialCompanyData: Partial<CompanyData> = {
    directors: [],
    branches: [],
    employees: [],
    legalContacts: [],
    compliancePreferences: {
        frequency: "weekly",
        reminderDays: [7, 15],
        complianceTypes: ["gst", "tds", "roc", "pf", "esi"],
        notificationChannels: ["email", "in_app"],
        responsiblePersons: [],
    },
    setupCompleted: false,
    documents: [],
    aiContext: {
        jurisdiction: "India",
        defaultNoticePeriod: "30 days",
        standardClauses: [],
        approvedTemplates: [],
    },
};

// Wizard Step Interface
export interface WizardStep {
    id: number;
    title: string;
    description: string;
    icon: string;
}

// Wizard Steps
export const WIZARD_STEPS: WizardStep[] = [
    { id: 1, title: "Company Profile", description: "Basic company information", icon: "building" },
    { id: 2, title: "Government IDs", description: "CIN, GSTIN, PAN, and other registrations", icon: "government" },
    { id: 3, title: "Directors", description: "Board of Directors information", icon: "users" },
    { id: 4, title: "Registered Office", description: "Principal place of business", icon: "mapPin" },
    { id: 5, title: "Branches", description: "Additional offices and locations", icon: "office" },
    { id: 6, title: "Company Type", description: "Legal entity configuration", icon: "settings" },
    { id: 7, title: "Industry", description: "Sector classification", icon: "briefcase" },
    { id: 8, title: "Employees", description: "Team member details", icon: "userCheck" },
    { id: 9, title: "Legal Contacts", description: "Advisors and consultants", icon: "scale" },
    { id: 10, title: "Compliance", description: "Reminder preferences", icon: "shield" },
    { id: 11, title: "Review", description: "Confirm and complete setup", icon: "checkCircle" },
];

// Validation patterns for Indian IDs
export const VALIDATION_PATTERNS = {
    cin: /^[A-Z]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/, // 21 characters
    gstin: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[A-Z]{1}[0-9]{1}$/, // 15 digits
    pan: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, // 10 characters
    tan: /^[A-Z]{4}[0-9]{5}[A-Z]{1}$/, // 10 characters
    din: /^[0-9]{8}$/, // 8 digits
    mobile: /^[6-9][0-9]{9}$/, // 10 digits
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    pincode: /^[1-9][0-9]{5}$/, // 6 digits
};

// Helper function to validate Indian IDs
export function validateIndianId(type: keyof typeof VALIDATION_PATTERNS, value: string): boolean {
    return VALIDATION_PATTERNS[type].test(value.toUpperCase());
}

// Generate unique ID
export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Format currency (INR)
export function formatINR(amount: string | number): string {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(num);
}

// Format date for India
export function formatDateIndia(date: string | Date): string {
    const d = typeof date === "string" ? new Date(date) : date;
    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(d);
}
