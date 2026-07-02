/**
 * Contract Generator for LegalOS
 * AI-powered contract generation engine that combines templates, variables, and clauses
 */

import { CONTRACT_TEMPLATES, type ContractTemplate } from "./contract-templates";
import { CLAUSE_LIBRARY, getClauseById, getClauseText, calculateContractRiskScore } from "./clause-library";
import type { RiskLevel } from "./types";

// Generated contract output
export interface GeneratedContract {
    id: string;
    name: string;
    type: string;
    content: string;
    summary: ContractSummary;
    clauses: GeneratedClause[];
    metadata: ContractMetadata;
    riskScore: number;
    riskLevel: RiskLevel;
    aiSuggestions: string[];
    version: string;
    createdAt: Date;
}

export interface ContractSummary {
    parties: string[];
    effectiveDate: string;
    expiryDate?: string;
    value?: string;
    duration?: string;
    jurisdiction: string;
    keyPoints: string[];
}

export interface GeneratedClause {
    id: string;
    type: string;
    title: string;
    content: string;
    riskLevel: RiskLevel;
    isRequired: boolean;
    isModified: boolean;
    originalText?: string;
    aiNotes?: string;
}

export interface ContractMetadata {
    templateId: string;
    templateName: string;
    companyName: string;
    companyId?: string;
    parties: Party[];
    status: "draft" | "review" | "approved" | "signed";
    effectiveDate: Date;
    expiryDate?: Date;
    renewalType?: "auto" | "manual" | "none";
    language: string;
    jurisdiction: string;
    governingLaw: string;
    tags: string[];
    author: string;
    approver?: string;
    reviewer?: string;
    version: string;
    indianContext?: {
        acts: string[];
        complianceNotes: string[];
        gstImplications?: string;
    };
}

export interface Party {
    name: string;
    type: "company" | "individual";
    role: "disclosing" | "receiving" | "employer" | "employee" | "provider" | "client" | "vendor" | "partner" | "shareholder" | "consultant";
    address?: string;
    email?: string;
    phone?: string;
    gstin?: string;
    pan?: string;
    representative?: string;
}

// Variable values from wizard
export interface VariableValues {
    [key: string]: string | boolean | number | undefined;
}

// Generate unique ID
function generateId(): string {
    return "contract_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
}

// Format date for contract
function formatDate(date: Date): string {
    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

// Format currency in INR
function formatINR(amount: string | number): string {
    const num = typeof amount === "string" ? parseFloat(amount.replace(/,/g, "")) : amount;
    if (isNaN(num)) return String(amount);

    const str = num.toFixed(0).toString();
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

    return "Rs. " + result;
}

// Replace variables in text
function replaceVariables(text: string, values: VariableValues, companyData?: Record<string, unknown>): string {
    let result = text;

    // Replace {{variable}} patterns
    Object.entries(values).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
            const displayValue = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);
            result = result.replace(new RegExp("{{" + key + "}}", "gi"), displayValue);
        }
    });

    // Replace company data variables
    if (companyData) {
        Object.entries(companyData).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                result = result.replace(new RegExp("{{company_" + key + "}}", "gi"), String(value));
            }
        });
    }

    return result;
}

// Get party role label
function getPartyRoleLabel(role: Party["role"]): string {
    const labels: Record<Party["role"], string> = {
        disclosing: "Disclosing Party",
        receiving: "Receiving Party",
        employer: "Employer",
        employee: "Employee",
        provider: "Service Provider",
        client: "Client",
        vendor: "Vendor",
        partner: "Partner",
        shareholder: "Shareholder/Investor",
        consultant: "Consultant",
    };
    return labels[role];
}

// Build party information section
function buildPartiesSection(parties: Party[]): string {
    let section = "PARTIES\n\n";

    parties.forEach((party, index) => {
        const partyLabel = party.role === "employer" || party.role === "provider" || party.role === "vendor"
            ? "PARTY A"
            : "PARTY B";

        section += partyLabel + ":\n";
        section += "Name: " + party.name + "\n";
        if (party.type === "company") {
            section += "Company Type: Corporation/Limited Company\n";
        }
        if (party.address) {
            section += "Address: " + party.address + "\n";
        }
        if (party.email) {
            section += "Email: " + party.email + "\n";
        }
        if (party.phone) {
            section += "Phone: " + party.phone + "\n";
        }
        if (party.gstin) {
            section += "GSTIN: " + party.gstin + "\n";
        }
        if (party.pan) {
            section += "PAN: " + party.pan + "\n";
        }
        if (party.representative) {
            section += "Authorized Representative: " + party.representative + "\n";
        }
        section += "\n";
    });

    return section;
}

// Build recitalsWHEREAS section
function buildWhereasSection(template: ContractTemplate, values: VariableValues): string {
    let section = "WHEREAS\n\n";

    switch (template.key) {
        case "nda_mutual":
        case "nda_one_way":
            section += "A. The Disclosing Party possesses certain confidential and proprietary information relating to " + (values.purpose || "[PURPOSE]") + ".\n\n";
            section += "B. The Receiving Party desires to receive certain Confidential Information for the Purpose stated herein.\n\n";
            section += "C. The parties wish to establish the terms under which such Confidential Information may be shared.\n";
            break;
        case "employment":
            section += "A. The Company is engaged in the business of technology and software development and desires to employ the Employee in the capacity of " + (values.designation || "[DESIGNATION]") + ".\n\n";
            section += "B. The Employee has the necessary qualifications, skills, and experience to perform the duties of the position.\n\n";
            section += "C. The parties wish to enter into this Agreement setting forth the terms and conditions of employment.\n";
            break;
        case "freelancer":
            section += "A. The Client desires to engage the Freelancer to perform certain services as described herein.\n\n";
            section += "B. The Freelancer has the necessary expertise and capabilities to perform the required services.\n\n";
            section += "C. The parties wish to set forth the terms and conditions of this engagement.\n";
            break;
        default:
            section += "A. The parties wish to enter into this Agreement for the purpose of " + (values.agreement_purpose || values.purpose || "[PURPOSE]") + ".\n\n";
            section += "B. Each party has the authority and capacity to enter into this Agreement.\n";
    }

    return section;
}

// Build main terms section
function buildTermsSection(template: ContractTemplate, values: VariableValues): string {
    const section = "NOW, THEREFORE, in consideration of the mutual covenants and agreements hereinafter set forth and for other good and valuable consideration, the receipt and sufficiency of which are hereby acknowledged, the parties agree as follows:\n\n";
    return section;
}

// Build clause content
function buildClauseContent(clauseId: string, values: VariableValues, companyData?: Record<string, unknown>): string {
    const clause = getClauseById(clauseId);
    if (!clause) {
        return "[Clause: " + clauseId + " - Content not available]";
    }

    // Get base text and replace variables
    let content = getClauseText(clauseId, {
        confidentiality_period: "3",
        notice_period: "30",
        notice_period_during_probation: "15",
        payment_days: "30",
        non_compete_period: "6",
        non_compete_party: "Freelancer/Service Provider",
        territory: "India",
        non_solicit_period: "6",
        jurisdiction: (values.jurisdiction as string) || "Karnataka",
        arbitration_city: values.jurisdiction === "Delhi" ? "New Delhi" : "Bengaluru",
        arbitration_institution: "ICC, Singapore",
        uptime_sla: "99.9",
        downtime_credit: "5",
        max_credit: "25",
        acceptance_period: "14",
        defect_notification_period: "7",
        warranty_period: "90 days",
        inspection_period: "7",
        ld_rate: "0.5",
        ld_max: "10",
        withdrawal_threshold: "Rs. 50,000",
        debt_threshold: "Rs. 1,00,00,000",
        rpt_threshold: "Rs. 10,00,000",
        board_seats: "1",
        minimum_valuation: "Rs. 10 Crores",
        liquidation_multiplier: "1",
        seniority: "senior",
        probation_period: (values.probation as string) || "6 months",
        extension_period: "3 months",
        annual_leave_days: (values.leaves_annual as string) || "24",
        annual_leave_accrual: "2",
        sick_leave_days: (values.leaves_sick as string) || "12",
        casual_leave_days: "5",
        max_leave_carry_forward: "30",
        encashment_rate: "last drawn salary / 26",
    });

    // Replace variables in clause content
    content = replaceVariables(content, values, companyData);

    return content;
}

// Generate complete contract
export function generateContract(
    templateId: string,
    values: VariableValues,
    selectedClauses: string[],
    companyData?: Record<string, unknown>,
    options?: {
        includeIndianContext?: boolean;
        customParties?: Party[];
    }
): GeneratedContract {
    const template = CONTRACT_TEMPLATES.find((t) => t.id === templateId);
    if (!template) {
        throw new Error("Template not found: " + templateId);
    }

    // Determine which clauses to include
    const allClauses = new Set([
        ...template.requiredClauses,
        ...selectedClauses.filter((c) => !template.requiredClauses.includes(c)),
    ]);

    // Build parties
    const parties: Party[] = options?.customParties || buildPartiesFromValues(template, values);

    // Build contract content
    let content = "";
    content += template.name.toUpperCase() + "\n";
    content += "=".repeat(60) + "\n\n";
    content += "This " + template.name + " (\"Agreement\") is entered into as of " + formatDate(new Date()) + " (\"Effective Date\").\n\n";

    // Parties section
    content += buildPartiesSection(parties);

    // Whereas section
    content += buildWhereasSection(template, values);

    // Terms section
    content += buildTermsSection(template, values);

    // Generate clauses
    const generatedClauses: GeneratedClause[] = [];
    let clauseNumber = 1;

    allClauses.forEach((clauseId) => {
        const clause = getClauseById(clauseId);
        if (!clause) return;

        const clauseContent = buildClauseContent(clauseId, values, companyData);

        content += clauseNumber + ". " + clause.name.toUpperCase() + "\n";
        const indentedContent = clauseContent.split("\n").map((line) => "   " + line).join("\n");
        content += indentedContent + "\n\n";

        generatedClauses.push({
            id: clause.id,
            type: clause.type,
            title: clause.name,
            content: clauseContent,
            riskLevel: clause.riskLevel,
            isRequired: template.requiredClauses.includes(clauseId),
            isModified: false,
        });

        clauseNumber++;
    });

    // Signature block
    content += "IN WITNESS WHEREOF, the parties hereto have executed this Agreement as of the date first written above.\n\n";
    content += "=".repeat(60) + "\n\n";

    parties.forEach((party, index) => {
        content += "FOR " + party.name.toUpperCase() + ":\n\n";
        content += "Signature: _________________________\n\n";
        content += "Name: _____________________________\n\n";
        content += "Title: _____________________________\n\n";
        content += "Date: _____________________________\n\n";
        if (index === 0) {
            content += "\n".repeat(3);
        }
    });

    // Calculate risk score
    const riskScore = calculateContractRiskScore(Array.from(allClauses));
    const riskLevel: RiskLevel = riskScore > 60 ? "high" : riskScore > 30 ? "medium" : "low";

    // Build summary
    const summary: ContractSummary = {
        parties: parties.map((p) => p.name),
        effectiveDate: formatDate(new Date()),
        expiryDate: values.end_date ? formatDate(new Date(values.end_date as string)) : undefined,
        value: values.contract_value || values.payment_amount || values.consulting_fee || values.ctc
            ? formatINR((values.contract_value || values.payment_amount || values.consulting_fee || values.ctc) as string | number)
            : undefined,
        duration: values.duration || values.end_date ? String(values.duration || "") : undefined,
        jurisdiction: (values.jurisdiction as string) || "India",
        keyPoints: generateKeyPoints(template, values, generatedClauses),
    };

    // Indian context
    const indianContext = options?.includeIndianContext !== false ? {
        acts: template.indianContext?.act ? [template.indianContext.act] : [],
        complianceNotes: template.indianContext?.complianceNotes || [],
        gstImplications: detectGSTImplications(template, values),
    } : undefined;

    // Generate contract ID and name
    const contractId = generateId();
    const counterpartyName = parties.find((p) => p.role !== "employer" && p.role !== "provider")?.name || "Party";
    const contractName = template.shortName + " - " + counterpartyName;

    return {
        id: contractId,
        name: contractName,
        type: template.key,
        content,
        summary,
        clauses: generatedClauses,
        metadata: {
            templateId: template.id,
            templateName: template.name,
            companyName: (companyData?.companyName as string) || (values.company_name as string) || "Company",
            parties,
            status: "draft",
            effectiveDate: new Date(),
            expiryDate: values.end_date ? new Date(values.end_date as string) : undefined,
            renewalType: "manual",
            language: "English",
            jurisdiction: (values.jurisdiction as string) || "India",
            governingLaw: "Laws of India",
            tags: [template.category, ...(values.tags ? [values.tags as string] : [])],
            author: "LegalOS AI",
            version: "1.0",
            indianContext,
        },
        riskScore,
        riskLevel,
        aiSuggestions: generateAISuggestions(template, values, generatedClauses),
        version: "1.0",
        createdAt: new Date(),
    };
}

// Build parties from values
function buildPartiesFromValues(template: ContractTemplate, values: VariableValues): Party[] {
    const parties: Party[] = [];

    switch (template.key) {
        case "nda_mutual":
            parties.push({
                name: values.company_name as string || "First Party",
                type: "company",
                role: "disclosing",
                address: values.company_address as string,
            });
            parties.push({
                name: values.counterparty_name as string || "Second Party",
                type: "company",
                role: "receiving",
                address: values.counterparty_address as string,
            });
            break;
        case "nda_one_way":
            parties.push({
                name: values.disclosing_party as string || "Disclosing Party",
                type: "company",
                role: "disclosing",
                address: values.disclosing_address as string,
            });
            parties.push({
                name: values.receiving_party as string || "Receiving Party",
                type: "company",
                role: "receiving",
                address: values.receiving_address as string,
            });
            break;
        case "employment":
            parties.push({
                name: values.company_name as string || "Employer",
                type: "company",
                role: "employer",
                address: values.company_address as string,
                gstin: values.employer_gstin as string,
            });
            parties.push({
                name: values.employee_name as string || "Employee",
                type: "individual",
                role: "employee",
                email: values.employee_email as string,
                pan: values.employee_pan as string,
            });
            break;
        case "freelancer":
            parties.push({
                name: values.company_name as string || "Client",
                type: "company",
                role: "client",
            });
            parties.push({
                name: values.freelancer_name as string || "Freelancer",
                type: "individual",
                role: "provider",
                email: values.freelancer_email as string,
                pan: values.freelancer_pan as string,
                address: values.freelancer_address as string,
            });
            break;
        case "vendor":
            parties.push({
                name: values.company_name as string || "Buyer/Client",
                type: "company",
                role: "client",
            });
            parties.push({
                name: values.vendor_name as string || "Vendor",
                type: "company",
                role: "vendor",
                email: values.vendor_email as string,
                gstin: values.vendor_gstin as string,
                address: values.vendor_address as string,
            });
            break;
        default:
            parties.push({
                name: (values.company_name || values.party_a_name) as string || "Party A",
                type: "company",
                role: "provider",
            });
            parties.push({
                name: (values.counterparty_name || values.party_b_name) as string || "Party B",
                type: "company",
                role: "client",
            });
    }

    return parties;
}

// Generate key points summary
function generateKeyPoints(template: ContractTemplate, values: VariableValues, clauses: GeneratedClause[]): string[] {
    const keyPoints: string[] = [];

    // Add template-specific key points
    switch (template.key) {
        case "nda_mutual":
        case "nda_one_way":
            keyPoints.push("NDA Type: " + (values.nda_type || "Mutual"));
            keyPoints.push("Confidentiality Period: " + (values.duration || "3 years"));
            keyPoints.push("Purpose: " + (values.purpose || "Business discussions"));
            break;
        case "employment":
            keyPoints.push("Position: " + (values.designation || "Employee"));
            keyPoints.push("Department: " + (values.department || "TBD"));
            keyPoints.push("CTC: " + (values.ctc ? formatINR(values.ctc as string) : "TBD"));
            keyPoints.push("Probation: " + (values.probation || "6 months"));
            keyPoints.push("Notice Period: " + (values.notice_period || "30 days"));
            keyPoints.push("Work Location: " + (values.work_location || "TBD"));
            break;
        case "freelancer":
            keyPoints.push("Project: " + (values.project_name || values.project_description || "TBD"));
            keyPoints.push("Fee: " + (values.payment_amount ? formatINR(values.payment_amount as string) : "TBD"));
            keyPoints.push("Payment Schedule: " + (values.payment_schedule || "TBD"));
            keyPoints.push("IP Ownership: " + (values.ip_ownership || "Client owns all IP"));
            break;
        default:
            keyPoints.push("Contract Value: " + (values.contract_value ? formatINR(values.contract_value as string) : "TBD"));
    }

    // Add risk highlights
    const highRiskClauses = clauses.filter((c) => c.riskLevel === "high");
    if (highRiskClauses.length > 0) {
        keyPoints.push(highRiskClauses.length + " high-risk clause(s) require review");
    }

    return keyPoints;
}

// Detect GST implications
function detectGSTImplications(template: ContractTemplate, values: VariableValues): string | undefined {
    if (template.key === "freelancer" || template.key === "consulting") {
        const fee = parseFloat((values.payment_amount || values.consulting_fee || "0") as string);
        if (fee > 0) {
            return "GST @ 18% may be applicable on professional fees. TDS under Section 194J is deductible if fees exceed Rs. 30,000 in a fiscal year.";
        }
    }
    if (template.key === "vendor") {
        return "Input tax credit (ITC) can be claimed on vendor payments. Ensure proper GST-compliant invoices are obtained.";
    }
    if (template.key === "saas") {
        return "SaaS subscriptions attract GST @ 18%. The recipient can claim ITC of the GST paid.";
    }
    return undefined;
}

// Generate AI suggestions
function generateAISuggestions(template: ContractTemplate, values: VariableValues, clauses: GeneratedClause[]): string[] {
    const suggestions: string[] = [];

    // Check for missing protective clauses
    if (!clauses.find((c) => c.type === "liability")) {
        suggestions.push("Consider adding a Limitation of Liability clause to cap potential damages.");
    }

    if (!clauses.find((c) => c.type === "indemnity")) {
        suggestions.push("An Indemnification clause would protect against third-party claims.");
    }

    if (!clauses.find((c) => c.type === "data_protection") && template.key === "saas") {
        suggestions.push("Add a Data Protection clause to address SPDI requirements for customer data.");
    }

    // Indian context suggestions
    if ((values.jurisdiction as string)?.toLowerCase().includes("karnataka")) {
        suggestions.push("For Karnataka jurisdiction, courts in Bengaluru have specialized commercial courts.");
    }

    // Risk-based suggestions
    if (clauses.some((c) => c.riskLevel === "high")) {
        suggestions.push("High-risk clauses detected. Consider having legal counsel review before finalizing.");
    }

    // Payment suggestions
    if (template.key === "vendor" && !values.payment_terms) {
        suggestions.push("Recommend adding payment terms to ensure timely payments (e.g., Net 30).");
    }

    return suggestions;
}

// Export to different formats
export function exportToPDF(contract: GeneratedContract): string {
    // In a real implementation, this would generate a PDF
    // For now, return HTML formatted for PDF conversion
    return "<html><head><title>" + contract.name + "</title></head><body><h1>" + contract.name + "</h1><pre>" + contract.content + "</pre></body></html>";
}

export function exportToDOCX(contract: GeneratedContract): string {
    // In a real implementation, this would generate a DOCX
    return contract.content;
}

export function exportToPlainText(contract: GeneratedContract): string {
    return contract.content;
}

// Validate contract completeness
export function validateContract(contract: GeneratedContract): {
    isValid: boolean;
    issues: string[];
    warnings: string[];
} {
    const issues: string[] = [];
    const warnings: string[] = [];

    // Check required fields
    if (!contract.name) issues.push("Contract name is missing");
    if (!contract.content) issues.push("Contract content is empty");
    if (contract.metadata.parties.length < 2) issues.push("At least two parties are required");

    // Check parties have required info
    contract.metadata.parties.forEach((party: Party, index: number) => {
        if (!party.name) issues.push("Party " + (index + 1) + " name is missing");
    });

    // Check for high-risk clauses
    const highRiskClauses = contract.clauses.filter((c) => c.riskLevel === "high");
    if (highRiskClauses.length > 0) {
        warnings.push(highRiskClauses.length + " high-risk clause(s) present");
    }

    // Check for missing key terms
    if (!contract.summary.jurisdiction) {
        warnings.push("Jurisdiction not specified");
    }

    // Indian context warnings
    if (contract.metadata.indianContext) {
        if (contract.metadata.parties.some((p) => !p.gstin && p.type === "company")) {
            warnings.push("Some company parties are missing GSTIN - may affect GST compliance");
        }
    }

    return {
        isValid: issues.length === 0,
        issues,
        warnings,
    };
}
