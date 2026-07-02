// ─── Types ────────────────────────────────────────────────────────────────────

export type ContractStatus =
  | "draft" | "review" | "approved" | "signed"
  | "active" | "renewal_due" | "renewed" | "expired"
  | "archived";

export type ContractType =
  | "MSA" | "NDA" | "Employment" | "Vendor" | "Service"
  | "Lease" | "SSA" | "Consulting" | "Partnership" | "AMC"
  | "Licensing" | "Internal";

export type ContractRisk = "low" | "medium" | "high" | "critical";

// ─── Configs ──────────────────────────────────────────────────────────────────

export const STATUS_CONFIG: Record<ContractStatus, {
  label: string; color: string; bg: string; border: string; dot: string;
}> = {
  draft:       { label: "Draft",        color: "text-gray-600",    bg: "bg-gray-100",    border: "border-gray-200",    dot: "bg-gray-400"    },
  review:      { label: "In Review",    color: "text-amber-600",   bg: "bg-amber-50",    border: "border-amber-200",   dot: "bg-amber-500"   },
  approved:    { label: "Approved",     color: "text-blue-600",    bg: "bg-blue-50",     border: "border-blue-200",    dot: "bg-blue-500"    },
  signed:      { label: "Signed",       color: "text-violet-600",  bg: "bg-violet-50",   border: "border-violet-200",  dot: "bg-violet-500"  },
  active:      { label: "Active",       color: "text-emerald-600", bg: "bg-emerald-50",  border: "border-emerald-200", dot: "bg-emerald-500" },
  renewal_due: { label: "Renewal Due",  color: "text-orange-600",  bg: "bg-orange-50",   border: "border-orange-200",  dot: "bg-orange-500"  },
  renewed:     { label: "Renewed",      color: "text-teal-600",    bg: "bg-teal-50",     border: "border-teal-200",    dot: "bg-teal-500"    },
  expired:     { label: "Expired",      color: "text-rose-600",    bg: "bg-rose-50",     border: "border-rose-200",    dot: "bg-rose-500"    },
  archived:    { label: "Archived",     color: "text-slate-500",   bg: "bg-slate-100",   border: "border-slate-200",   dot: "bg-slate-400"   },
};

export const RISK_CONFIG: Record<ContractRisk, {
  label: string; color: string; bg: string; border: string; dot: string;
}> = {
  low:      { label: "Low",      color: "text-emerald-600", bg: "bg-emerald-50",  border: "border-emerald-200", dot: "bg-emerald-500" },
  medium:   { label: "Medium",   color: "text-amber-600",   bg: "bg-amber-50",    border: "border-amber-200",   dot: "bg-amber-500"   },
  high:     { label: "High",     color: "text-rose-600",    bg: "bg-rose-50",     border: "border-rose-200",    dot: "bg-rose-500"    },
  critical: { label: "Critical", color: "text-red-700",     bg: "bg-red-50",      border: "border-red-200",     dot: "bg-red-600"     },
};

export const TYPE_COLORS: Record<ContractType, string> = {
  MSA:        "bg-blue-50 text-blue-700 border-blue-200",
  NDA:        "bg-indigo-50 text-indigo-700 border-indigo-200",
  Employment: "bg-violet-50 text-violet-700 border-violet-200",
  Vendor:     "bg-amber-50 text-amber-700 border-amber-200",
  Service:    "bg-sky-50 text-sky-700 border-sky-200",
  Lease:      "bg-orange-50 text-orange-700 border-orange-200",
  SSA:        "bg-rose-50 text-rose-700 border-rose-200",
  Consulting: "bg-purple-50 text-purple-700 border-purple-200",
  Partnership:"bg-emerald-50 text-emerald-700 border-emerald-200",
  AMC:        "bg-teal-50 text-teal-700 border-teal-200",
  Licensing:  "bg-cyan-50 text-cyan-700 border-cyan-200",
  Internal:   "bg-gray-100 text-gray-600 border-gray-200",
};

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface ContractParty {
  name: string;
  role: "company" | "counterparty" | "witness" | "guarantor";
  email?: string;
  gstin?: string;
}

export interface ContractClause {
  id: string;
  title: string;
  category: string;
  risk: ContractRisk;
  content: string;
  notes?: string;
}

export interface ContractVersion {
  id: string;
  version: number;
  label: string;
  createdAt: string;
  author: string;
  reason: string;
  isLocked: boolean;
  isCurrent: boolean;
}

export interface ContractAudit {
  id: string;
  time: string;
  action: string;
  actor: string;
  detail?: string;
}

export interface ContractAI {
  score: number;
  summary: string;
  parties: string[];
  effectiveDate: string;
  expiryDate: string;
  renewalDate?: string;
  jurisdiction: string;
  paymentTerms?: string;
  pages: number;
  obligations: string[];
  riskFactors: string[];
  recommendations: string[];
  clauses: ContractClause[];
}

export interface Contract {
  id: string;
  title: string;
  type: ContractType;
  status: ContractStatus;
  risk: ContractRisk;
  parties: ContractParty[];
  owner: string;
  department: string;
  value?: string;
  tags: string[];
  version: number;
  folder: string;
  createdAt: string;
  updatedAt: string;
  effectiveDate?: string;
  expiryDate?: string;
  renewalDate?: string;
  signedAt?: string;
  daysToExpiry?: number;
  daysToRenewal?: number;
  versions: ContractVersion[];
  auditLog: ContractAudit[];
  ai: ContractAI;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

export const MOCK_CONTRACTS: Contract[] = [
  {
    id: "C-2041",
    title: "Master Services Agreement",
    type: "MSA",
    status: "active",
    risk: "low",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company", email: "legal@brandmonk.in" },
      { name: "TechNova Solutions Pvt. Ltd.", role: "counterparty", email: "contracts@technova.in", gstin: "27AABCT1234C1Z5" },
    ],
    owner: "Ananya Rao",
    department: "Commercial",
    value: "₹48,00,000 / yr",
    tags: ["Auto-renew", "Tier-1", "Customer"],
    version: 5,
    folder: "Commercial",
    createdAt: "Mar 10, 2026",
    updatedAt: "Jun 26, 2026",
    effectiveDate: "Apr 1, 2026",
    expiryDate: "Mar 31, 2027",
    renewalDate: "Mar 1, 2027",
    signedAt: "Mar 28, 2026",
    daysToExpiry: 274,
    daysToRenewal: 245,
    versions: [
      { id: "v5", version: 5, label: "v5", createdAt: "Mar 28, 2026", author: "Ananya Rao",   reason: "Final signed version",       isLocked: true,  isCurrent: true  },
      { id: "v4", version: 4, label: "v4", createdAt: "Mar 20, 2026", author: "Vikram Nair",  reason: "Legal review amendments",    isLocked: false, isCurrent: false },
      { id: "v3", version: 3, label: "v3", createdAt: "Mar 12, 2026", author: "Ananya Rao",   reason: "Counterparty redlines",      isLocked: false, isCurrent: false },
      { id: "v2", version: 2, label: "v2", createdAt: "Mar 11, 2026", author: "Jnanesh Shetty","reason": "SLA schedule added",      isLocked: false, isCurrent: false },
      { id: "v1", version: 1, label: "v1", createdAt: "Mar 10, 2026", author: "Jnanesh Shetty","reason": "Initial draft",          isLocked: false, isCurrent: false },
    ],
    auditLog: [
      { id: "a1", time: "Mar 10, 10:00 AM", action: "Contract created",            actor: "Jnanesh Shetty" },
      { id: "a2", time: "Mar 14, 11:00 AM", action: "Sent for internal review",    actor: "Ananya Rao" },
      { id: "a3", time: "Mar 18, 9:30 AM",  action: "Counterparty sent redlines",  actor: "Rajesh Menon (TechNova)" },
      { id: "a4", time: "Mar 22, 3:00 PM",  action: "Legal review completed",      actor: "Vikram Nair" },
      { id: "a5", time: "Mar 28, 4:10 PM",  action: "Signed by all parties",       actor: "System" },
      { id: "a6", time: "Apr 1, 12:00 AM",  action: "Contract became active",      actor: "System" },
    ],
    ai: {
      score: 91,
      summary: "A comprehensive Master Services Agreement for ongoing technology consulting engagements. Both parties have strong reputations with no red flags. Payment terms and SLAs are well-defined. Auto-renewal clause is standard.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "TechNova Solutions Pvt. Ltd."],
      effectiveDate: "Apr 1, 2026",
      expiryDate: "Mar 31, 2027",
      renewalDate: "Mar 1, 2027",
      jurisdiction: "Bengaluru, Karnataka",
      paymentTerms: "Net 30 days from invoice; monthly invoicing cycle",
      pages: 12,
      obligations: ["Deliver services per Schedule A", "Maintain SLA of 99.5% uptime", "Provide monthly status reports", "Invoice by 25th of each month"],
      riskFactors: ["Unlimited liability cap in clause 9.2", "Auto-renewal requires 60-day notice to cancel"],
      recommendations: ["Consider capping liability at 2x annual contract value", "Set calendar reminder 90 days before renewal"],
      clauses: [
        { id: "cl1", title: "Service Level Agreement", category: "Performance",    risk: "low",    content: "Provider guarantees 99.5% uptime for all platform services as defined in Schedule A." },
        { id: "cl2", title: "Unlimited Liability",     category: "Liability",      risk: "high",   content: "Each party shall be liable for all direct damages without cap under this agreement.", notes: "Consider negotiating a cap" },
        { id: "cl3", title: "Auto-Renewal",            category: "Termination",    risk: "medium", content: "This Agreement auto-renews for successive 1-year terms unless either party provides 60-day written notice." },
        { id: "cl4", title: "Confidentiality",         category: "Confidentiality",risk: "low",    content: "Both parties agree to keep all shared information confidential for 3 years post-termination." },
        { id: "cl5", title: "IP Ownership",            category: "Intellectual Property", risk: "low", content: "All deliverables created specifically for Client become Client property upon full payment." },
      ],
    },
  },

  {
    id: "C-2039",
    title: "Mutual Non-Disclosure Agreement",
    type: "NDA",
    status: "review",
    risk: "medium",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "BluePeak Logistics Pvt. Ltd.", role: "counterparty", email: "legal@bluepeak.in" },
    ],
    owner: "Vikram Nair",
    department: "Legal",
    tags: ["Inbound", "Confidential"],
    version: 2,
    folder: "NDA",
    createdAt: "Jun 20, 2026",
    updatedAt: "Jun 29, 2026",
    effectiveDate: "Jul 1, 2026",
    expiryDate: "Jun 30, 2028",
    daysToExpiry: 730,
    versions: [
      { id: "v2", version: 2, label: "v2", createdAt: "Jun 27, 2026", author: "Vikram Nair",   reason: "Counterparty redlines reviewed", isLocked: false, isCurrent: true  },
      { id: "v1", version: 1, label: "v1", createdAt: "Jun 20, 2026", author: "Jnanesh Shetty","reason": "Initial draft",               isLocked: false, isCurrent: false },
    ],
    auditLog: [
      { id: "a1", time: "Jun 20, 9:00 AM",  action: "Draft created",             actor: "Jnanesh Shetty" },
      { id: "a2", time: "Jun 22, 11:00 AM", action: "Sent to counterparty",      actor: "Vikram Nair" },
      { id: "a3", time: "Jun 27, 4:30 PM",  action: "Redlines received",         actor: "BluePeak Legal" },
      { id: "a4", time: "Jun 29, 10:00 AM", action: "In review",                 actor: "Vikram Nair" },
    ],
    ai: {
      score: 74,
      summary: "Standard mutual NDA. Counterparty has proposed broader definition of Confidential Information and a shorter confidentiality period. Two clauses require legal review before signing.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "BluePeak Logistics Pvt. Ltd."],
      effectiveDate: "Jul 1, 2026",
      expiryDate: "Jun 30, 2028",
      jurisdiction: "Mumbai, Maharashtra",
      pages: 4,
      obligations: ["Protect confidential information", "Return or destroy info on request", "No reverse engineering"],
      riskFactors: ["Broader definition of Confidential Info than standard", "Only 1-year post-termination confidentiality (counterparty request)"],
      recommendations: ["Negotiate back to 3-year post-termination period", "Add carve-out for publicly available information"],
      clauses: [
        { id: "cl1", title: "Definition of Confidential Information", category: "Definitions",     risk: "high",   content: "All information shared between parties, oral or written, is deemed confidential by default." },
        { id: "cl2", title: "Post-Termination Period",               category: "Term",             risk: "medium", content: "Confidentiality obligations survive for 1 year after termination.", notes: "Standard is 3 years" },
        { id: "cl3", title: "Return of Information",                  category: "Data",             risk: "low",    content: "Upon request or termination, each party shall return or destroy all confidential materials." },
      ],
    },
  },

  {
    id: "C-2036",
    title: "SaaS Subscription Agreement",
    type: "MSA",
    status: "active",
    risk: "low",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "AstraVeda Healthcare Pvt. Ltd.", role: "counterparty", email: "procurement@astraveda.in" },
    ],
    owner: "Ananya Rao",
    department: "Commercial",
    value: "₹12,50,000 / yr",
    tags: ["Customer", "SaaS", "Auto-renew"],
    version: 3,
    folder: "Commercial",
    createdAt: "Jun 1, 2026",
    updatedAt: "Jun 16, 2026",
    effectiveDate: "Jun 16, 2026",
    expiryDate: "Jun 15, 2027",
    renewalDate: "May 15, 2027",
    signedAt: "Jun 15, 2026",
    daysToExpiry: 350,
    daysToRenewal: 319,
    versions: [
      { id: "v3", version: 3, label: "v3", createdAt: "Jun 15, 2026", author: "Ananya Rao",   reason: "Final executed version",  isLocked: true,  isCurrent: true  },
      { id: "v2", version: 2, label: "v2", createdAt: "Jun 8, 2026",  author: "Vikram Nair",  reason: "Legal review pass",       isLocked: false, isCurrent: false },
      { id: "v1", version: 1, label: "v1", createdAt: "Jun 1, 2026",  author: "Ananya Rao",   reason: "AI-generated draft",      isLocked: false, isCurrent: false },
    ],
    auditLog: [
      { id: "a1", time: "Jun 1",  action: "AI-generated draft", actor: "LegalOS AI" },
      { id: "a2", time: "Jun 8",  action: "Legal review",       actor: "Vikram Nair" },
      { id: "a3", time: "Jun 15", action: "Signed & active",    actor: "System" },
    ],
    ai: {
      score: 88,
      summary: "Clean SaaS subscription agreement with standard terms. Data processing addendum compliant with DPDP Act. Good payment and SLA terms.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "AstraVeda Healthcare Pvt. Ltd."],
      effectiveDate: "Jun 16, 2026",
      expiryDate: "Jun 15, 2027",
      renewalDate: "May 15, 2027",
      jurisdiction: "Bengaluru, Karnataka",
      paymentTerms: "Annual upfront payment; no refunds",
      pages: 10,
      obligations: ["Provide platform access 24/7", "Data backup daily", "Support within 4 business hours"],
      riskFactors: ["Data residency not explicitly specified"],
      recommendations: ["Add explicit India data residency clause for DPDP compliance"],
      clauses: [
        { id: "cl1", title: "Data Processing",   category: "Privacy",     risk: "medium", content: "Provider processes customer data per its privacy policy and applicable Indian law." },
        { id: "cl2", title: "Uptime Guarantee",  category: "Performance", risk: "low",    content: "Provider guarantees 99.9% monthly uptime excluding scheduled maintenance." },
        { id: "cl3", title: "Payment Terms",     category: "Finance",     risk: "low",    content: "Annual subscription fee payable upfront. No partial refunds." },
      ],
    },
  },

  {
    id: "C-2034",
    title: "Vendor Supply Agreement",
    type: "Vendor",
    status: "renewal_due",
    risk: "high",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "Kaveri Textiles Pvt. Ltd.", role: "counterparty", email: "meena@kaveri.co.in" },
    ],
    owner: "Vikram Nair",
    department: "Procurement",
    value: "₹22,00,000",
    tags: ["Vendor", "Renewal", "Urgent"],
    version: 2,
    folder: "Vendor",
    createdAt: "Jul 1, 2025",
    updatedAt: "Jun 25, 2026",
    effectiveDate: "Jul 1, 2025",
    expiryDate: "Jul 14, 2026",
    renewalDate: "Jun 29, 2026",
    daysToExpiry: 14,
    daysToRenewal: -1,
    versions: [
      { id: "v2", version: 2, label: "v2", createdAt: "Jul 1, 2025",  author: "Vikram Nair",   reason: "Final version", isLocked: true,  isCurrent: true  },
      { id: "v1", version: 1, label: "v1", createdAt: "Jun 25, 2025", author: "Jnanesh Shetty","reason": "Draft",       isLocked: false, isCurrent: false },
    ],
    auditLog: [
      { id: "a1", time: "Jul 1, 2025",   action: "Contract activated",                    actor: "System" },
      { id: "a2", time: "Jun 15, 2026",  action: "90-day renewal reminder sent",          actor: "System" },
      { id: "a3", time: "Jun 25, 2026",  action: "Renewal overdue — no action taken",     actor: "System" },
    ],
    ai: {
      score: 62,
      summary: "Vendor agreement approaching expiry with renewal overdue. High risk due to no penalty clause for supply delays and pricing not fixed for renewal. Immediate action required.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "Kaveri Textiles Pvt. Ltd."],
      effectiveDate: "Jul 1, 2025",
      expiryDate: "Jul 14, 2026",
      jurisdiction: "Coimbatore, Tamil Nadu",
      paymentTerms: "60-day credit from invoice date",
      pages: 7,
      obligations: ["Deliver goods within 15 days of PO", "Maintain quality as per Schedule B", "Provide 30-day notice for price changes"],
      riskFactors: ["No penalty for supply delays", "Pricing not fixed for renewal period", "Renewal overdue by 1 day"],
      recommendations: ["Initiate renewal immediately", "Add liquidated damages clause for delays", "Fix pricing for next 12 months"],
      clauses: [
        { id: "cl1", title: "Delivery Terms",   category: "Operations", risk: "medium", content: "Supplier shall deliver goods within 15 working days of purchase order.",         notes: "No penalty for late delivery" },
        { id: "cl2", title: "Pricing",          category: "Finance",    risk: "high",   content: "Pricing as per Schedule C. Subject to revision every 6 months with 30-day notice." },
        { id: "cl3", title: "Quality Control",  category: "Operations", risk: "low",    content: "All goods must meet specifications in Schedule B. Buyer has right to reject non-conforming goods." },
      ],
    },
  },

  {
    id: "C-2030",
    title: "Share Subscription Agreement",
    type: "SSA",
    status: "signed",
    risk: "high",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "Meridian Capital Advisors LLP", role: "counterparty", email: "dhruv@meridiancapital.in" },
      { name: "Jnanesh Shetty", role: "guarantor", email: "jnanesh@brandmonk.in" },
    ],
    owner: "Jnanesh Shetty",
    department: "Finance",
    value: "₹3.5 Cr",
    tags: ["Funding", "Confidential", "Series-A"],
    version: 4,
    folder: "Finance",
    createdAt: "Jun 1, 2026",
    updatedAt: "Jun 29, 2026",
    signedAt: "Jun 29, 2026",
    effectiveDate: "Jun 29, 2026",
    versions: [
      { id: "v4", version: 4, label: "v4", createdAt: "Jun 28, 2026", author: "Ananya Rao",    reason: "Final execution version",   isLocked: true,  isCurrent: true  },
      { id: "v3", version: 3, label: "v3", createdAt: "Jun 20, 2026", author: "Vikram Nair",   reason: "Investor counsel redlines", isLocked: false, isCurrent: false },
      { id: "v2", version: 2, label: "v2", createdAt: "Jun 10, 2026", author: "Ananya Rao",    reason: "Internal legal review",     isLocked: false, isCurrent: false },
      { id: "v1", version: 1, label: "v1", createdAt: "Jun 1, 2026",  author: "Jnanesh Shetty","reason": "Initial draft",          isLocked: false, isCurrent: false },
    ],
    auditLog: [
      { id: "a1", time: "Jun 1",  action: "Draft initiated",                actor: "Jnanesh Shetty" },
      { id: "a2", time: "Jun 10", action: "Legal review completed",          actor: "Ananya Rao" },
      { id: "a3", time: "Jun 20", action: "Investor redlines received",      actor: "Meridian Capital" },
      { id: "a4", time: "Jun 28", action: "Approved by board",               actor: "Jnanesh Shetty" },
      { id: "a5", time: "Jun 29", action: "Executed — all parties signed",   actor: "System" },
    ],
    ai: {
      score: 78,
      summary: "High-value investment agreement. Board approval and FEMA compliance have been verified. Tag-along and drag-along rights are standard. Anti-dilution provision could be more favorable.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "Meridian Capital Advisors LLP", "Jnanesh Shetty"],
      effectiveDate: "Jun 29, 2026",
      expiryDate: "—",
      jurisdiction: "New Delhi, Delhi",
      paymentTerms: "₹3.5 Cr in tranche — 50% on signing, 50% on milestone",
      pages: 18,
      obligations: ["Use of funds as per Schedule D", "Monthly investor updates", "No encumbrance on company shares without consent"],
      riskFactors: ["Broad anti-dilution protection favors investor", "Founder lock-in of 3 years", "Information rights are extensive"],
      recommendations: ["Negotiate anti-dilution to weighted average basis", "Add carve-outs to information rights clause"],
      clauses: [
        { id: "cl1", title: "Anti-Dilution",   category: "Finance",    risk: "high",   content: "Full ratchet anti-dilution protection for investor on any future financing at lower valuation." },
        { id: "cl2", title: "Tag-Along",       category: "Governance", risk: "medium", content: "Investor has right to participate in any sale of founder shares on same terms." },
        { id: "cl3", title: "Information Rights", category: "Governance", risk: "medium", content: "Investor entitled to monthly MIS, quarterly board minutes, and annual audited accounts." },
        { id: "cl4", title: "FEMA Compliance", category: "Regulatory", risk: "low",    content: "Investment is structured per FEMA regulations and Reserve Bank of India guidelines." },
      ],
    },
  },

  {
    id: "C-2028",
    title: "Employment Agreement — Rohan Mehta",
    type: "Employment",
    status: "active",
    risk: "low",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "Rohan Mehta", role: "counterparty", email: "rohan@brandmonk.in" },
    ],
    owner: "Jnanesh Shetty",
    department: "HR",
    tags: ["ESOP", "SR. Engineer", "Onboarding"],
    version: 4,
    folder: "Employment",
    createdAt: "Jun 25, 2026",
    updatedAt: "Jun 29, 2026",
    effectiveDate: "Jul 1, 2026",
    expiryDate: "—",
    signedAt: "Jun 29, 2026",
    daysToExpiry: undefined,
    versions: [
      { id: "v4", version: 4, label: "v4", createdAt: "Jun 29, 2026", author: "Jnanesh Shetty", reason: "Signed version",           isLocked: true,  isCurrent: true  },
      { id: "v3", version: 3, label: "v3", createdAt: "Jun 27, 2026", author: "Ananya Rao",     reason: "ESOP schedule added",      isLocked: false, isCurrent: false },
      { id: "v2", version: 2, label: "v2", createdAt: "Jun 26, 2026", author: "Jnanesh Shetty", reason: "Salary revised",          isLocked: false, isCurrent: false },
      { id: "v1", version: 1, label: "v1", createdAt: "Jun 25, 2026", author: "LegalOS AI",     reason: "AI-generated draft",      isLocked: false, isCurrent: false },
    ],
    auditLog: [
      { id: "a1", time: "Jun 25, 9:00 AM",  action: "AI generated draft",            actor: "LegalOS AI" },
      { id: "a2", time: "Jun 27, 11:00 AM", action: "ESOP schedule attached",        actor: "Ananya Rao" },
      { id: "a3", time: "Jun 29, 10:15 AM", action: "Signed by Jnanesh Shetty",      actor: "Jnanesh Shetty" },
      { id: "a4", time: "Jun 29, 11:02 AM", action: "Signed by Rohan Mehta",         actor: "Rohan Mehta" },
    ],
    ai: {
      score: 85,
      summary: "Standard employment contract with competitive compensation and ESOP allocation. Non-compete scope should be narrowed geographically. IP assignment clause is broad but typical for tech companies.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "Rohan Mehta"],
      effectiveDate: "Jul 1, 2026",
      expiryDate: "—",
      jurisdiction: "Bengaluru, Karnataka",
      paymentTerms: "Monthly salary of ₹85,000 + annual performance bonus of up to 20%",
      pages: 8,
      obligations: ["Monthly salary by 5th", "ESOP vesting per schedule", "30-day notice period", "NDA compliance"],
      riskFactors: ["Non-compete clause may be too broad", "IP assignment covers pre-employment work"],
      recommendations: ["Narrow non-compete to direct competitors in SaaS space", "Carve out pre-existing IP from assignment clause"],
      clauses: [
        { id: "cl1", title: "Non-Compete",       category: "Restrictions", risk: "medium", content: "Employee shall not engage in any business competing with Company for 12 months post-employment across India." },
        { id: "cl2", title: "IP Assignment",     category: "IP",           risk: "medium", content: "All work product created during employment, including prior inventions related to Company's business, shall belong to Company." },
        { id: "cl3", title: "ESOP Vesting",      category: "Compensation", risk: "low",    content: "Employee is granted 500 stock options vesting over 4 years with 1-year cliff." },
        { id: "cl4", title: "Confidentiality",   category: "Confidentiality", risk: "low", content: "Employee agrees to maintain confidentiality of all Company information during and for 3 years post-employment." },
      ],
    },
  },

  {
    id: "C-2025",
    title: "Founders Agreement",
    type: "Internal",
    status: "draft",
    risk: "medium",
    parties: [
      { name: "Jnanesh Shetty", role: "company" },
      { name: "Ananya Rao", role: "counterparty" },
    ],
    owner: "Jnanesh Shetty",
    department: "Legal",
    tags: ["Cap Table", "Internal", "Confidential"],
    version: 1,
    folder: "Corporate",
    createdAt: "Jun 30, 2026",
    updatedAt: "Jun 30, 2026",
    versions: [
      { id: "v1", version: 1, label: "v1", createdAt: "Jun 30, 2026", author: "LegalOS AI", reason: "AI-generated draft", isLocked: false, isCurrent: true },
    ],
    auditLog: [
      { id: "a1", time: "Jun 30, 9:00 AM", action: "Draft created by AI", actor: "LegalOS AI" },
    ],
    ai: {
      score: 70,
      summary: "Early-stage founders agreement. Equity split and vesting schedule need to be filled in. IP assignment and deadlock resolution clauses look good.",
      parties: ["Jnanesh Shetty", "Ananya Rao"],
      effectiveDate: "TBD",
      expiryDate: "—",
      jurisdiction: "Bengaluru, Karnataka",
      pages: 14,
      obligations: ["Equity per Schedule A (TBD)", "4-year vesting with 1-year cliff", "Full-time commitment for 2 years"],
      riskFactors: ["Equity split not yet defined", "No dispute resolution mechanism specified"],
      recommendations: ["Define equity split and vesting", "Add arbitration clause for deadlock situations"],
      clauses: [
        { id: "cl1", title: "Equity & Vesting",    category: "Governance", risk: "high",   content: "Founders shall hold equity as specified in Schedule A (to be agreed). Vesting over 4 years." },
        { id: "cl2", title: "IP Assignment",        category: "IP",         risk: "low",    content: "All Company IP developed by founders is assigned to the Company." },
        { id: "cl3", title: "Non-Solicitation",     category: "Restrictions",risk: "medium",content: "Founders agree not to solicit Company employees for 2 years post-departure." },
      ],
    },
  },

  {
    id: "C-2019",
    title: "Commercial Lease Deed",
    type: "Lease",
    status: "active",
    risk: "low",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "Indus Mobility Pvt. Ltd. (Landlord)", role: "counterparty" },
    ],
    owner: "Ananya Rao",
    department: "Administration",
    value: "₹1,85,000 / mo",
    tags: ["Bengaluru", "Office", "Registered"],
    version: 3,
    folder: "Property",
    createdAt: "May 14, 2026",
    updatedAt: "May 16, 2026",
    effectiveDate: "May 16, 2026",
    expiryDate: "May 15, 2029",
    renewalDate: "Feb 15, 2029",
    signedAt: "May 16, 2026",
    daysToExpiry: 1080,
    daysToRenewal: 990,
    versions: [
      { id: "v3", version: 3, label: "v3", createdAt: "May 15, 2026", author: "Ananya Rao",    reason: "Registered version",   isLocked: true,  isCurrent: true  },
      { id: "v2", version: 2, label: "v2", createdAt: "May 12, 2026", author: "Vikram Nair",   reason: "Legal review",         isLocked: false, isCurrent: false },
      { id: "v1", version: 1, label: "v1", createdAt: "May 8, 2026",  author: "Jnanesh Shetty","reason": "Initial draft",      isLocked: false, isCurrent: false },
    ],
    auditLog: [
      { id: "a1", time: "May 14", action: "Lease negotiated",  actor: "Jnanesh Shetty" },
      { id: "a2", time: "May 15", action: "Legal review done", actor: "Vikram Nair" },
      { id: "a3", time: "May 16", action: "Registered & active", actor: "Sub-Registrar Office" },
    ],
    ai: {
      score: 83,
      summary: "Standard 3-year commercial lease for office space. Registered with sub-registrar. Rent escalation clause is 10% annually, which is market standard. Security deposit terms are favorable.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "Indus Mobility Pvt. Ltd."],
      effectiveDate: "May 16, 2026",
      expiryDate: "May 15, 2029",
      renewalDate: "Feb 15, 2029",
      jurisdiction: "Bengaluru, Karnataka",
      paymentTerms: "Monthly rent of ₹1,85,000 payable by 5th; 6-month security deposit",
      pages: 16,
      obligations: ["Monthly rent by 5th", "Maintain premises", "No structural modifications without consent", "6-month security deposit"],
      riskFactors: ["Landlord can terminate with 3-month notice"],
      recommendations: ["Negotiate to 6-month notice period for tenant protection", "Add right of first refusal for renewal"],
      clauses: [
        { id: "cl1", title: "Rent Escalation",    category: "Finance",    risk: "low",    content: "Rent shall escalate by 10% annually on each anniversary of the commencement date." },
        { id: "cl2", title: "Termination Notice", category: "Termination",risk: "medium", content: "Either party may terminate with 3 months written notice." },
        { id: "cl3", title: "Security Deposit",   category: "Finance",    risk: "low",    content: "Tenant shall pay 6 months rent as refundable security deposit, returned within 30 days of vacation." },
      ],
    },
  },

  {
    id: "C-2015",
    title: "Consulting Agreement — LexPro Advisors",
    type: "Consulting",
    status: "review",
    risk: "medium",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "LexPro Advisors LLP", role: "counterparty", email: "prashant@lexpro.in" },
    ],
    owner: "Vikram Nair",
    department: "Legal",
    value: "₹3,60,000 / yr",
    tags: ["Legal", "Consulting", "Retainer"],
    version: 2,
    folder: "Consulting",
    createdAt: "Jun 28, 2026",
    updatedAt: "Jun 29, 2026",
    daysToExpiry: 365,
    versions: [
      { id: "v2", version: 2, label: "v2", createdAt: "Jun 29, 2026", author: "Vikram Nair",   reason: "Counterparty amendments", isLocked: false, isCurrent: true  },
      { id: "v1", version: 1, label: "v1", createdAt: "Jun 28, 2026", author: "LegalOS AI",    reason: "AI-generated draft",      isLocked: false, isCurrent: false },
    ],
    auditLog: [
      { id: "a1", time: "Jun 28, 4:00 PM", action: "Draft created",            actor: "LegalOS AI" },
      { id: "a2", time: "Jun 29, 9:00 AM", action: "Sent to counterparty",     actor: "Vikram Nair" },
      { id: "a3", time: "Jun 29, 3:00 PM", action: "Amendments received",      actor: "Prashant Lal (LexPro)" },
    ],
    ai: {
      score: 76,
      summary: "Legal retainer agreement for ongoing advisory services. Scope of work needs more precision. Indemnity clause proposed by counterparty is unusually broad.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "LexPro Advisors LLP"],
      effectiveDate: "Jul 1, 2026",
      expiryDate: "Jun 30, 2027",
      jurisdiction: "Mumbai, Maharashtra",
      paymentTerms: "Monthly retainer of ₹30,000 payable by 10th",
      pages: 6,
      obligations: ["Provide 40 hours advisory per month", "Attend monthly strategy calls", "File timely legal documents"],
      riskFactors: ["Broad indemnity proposed by counterparty", "Scope of services not well-defined"],
      recommendations: ["Narrow indemnity to only gross negligence/wilful misconduct", "Attach detailed scope of services as Schedule A"],
      clauses: [
        { id: "cl1", title: "Indemnity",         category: "Liability",  risk: "high",   content: "Company shall indemnify Advisor against all claims arising from Company's business operations.", notes: "Too broad — needs narrowing" },
        { id: "cl2", title: "Scope of Services", category: "Operations", risk: "medium", content: "Advisor shall provide general legal advisory services as requested by Company from time to time." },
        { id: "cl3", title: "Confidentiality",   category: "Confidentiality", risk: "low", content: "Advisor agrees to maintain strict confidentiality of all Company matters." },
      ],
    },
  },

  {
    id: "C-2010",
    title: "Service Agreement — DevCraft Studios",
    type: "Service",
    status: "expired",
    risk: "medium",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "DevCraft Studios Pvt. Ltd.", role: "counterparty" },
    ],
    owner: "Vikram Nair",
    department: "Technology",
    value: "₹8,40,000",
    tags: ["Technology", "Expired"],
    version: 1,
    folder: "Service",
    createdAt: "Jun 1, 2026",
    updatedAt: "Jun 15, 2026",
    effectiveDate: "Jun 1, 2026",
    expiryDate: "Jun 15, 2026",
    daysToExpiry: -15,
    versions: [
      { id: "v1", version: 1, label: "v1", createdAt: "Jun 1, 2026", author: "Vikram Nair", reason: "Initial contract", isLocked: false, isCurrent: true },
    ],
    auditLog: [
      { id: "a1", time: "Jun 1",  action: "Contract activated",      actor: "System" },
      { id: "a2", time: "Jun 15", action: "Contract expired — no renewal taken", actor: "System" },
    ],
    ai: {
      score: 55,
      summary: "Short-term service agreement that has expired without renewal. Deliverables may not have been fully completed. Legal review recommended before engaging vendor again.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "DevCraft Studios Pvt. Ltd."],
      effectiveDate: "Jun 1, 2026",
      expiryDate: "Jun 15, 2026",
      jurisdiction: "Bengaluru, Karnataka",
      paymentTerms: "50% upfront, 50% on delivery",
      pages: 5,
      obligations: ["Deliver prototype by Jun 10", "Bug fixes within 3 days of report"],
      riskFactors: ["Contract expired without delivery confirmation", "No penalty clause for delay"],
      recommendations: ["Confirm deliverable status before engaging again", "Add penalty clause in next agreement"],
      clauses: [
        { id: "cl1", title: "Deliverables", category: "Operations", risk: "high",   content: "Vendor shall deliver prototype by June 10, 2026 and complete all bug fixes within 3 days of report." },
        { id: "cl2", title: "Payment",      category: "Finance",    risk: "medium", content: "50% advance on signing, 50% on final delivery acceptance." },
      ],
    },
  },

  {
    id: "C-2008",
    title: "Annual Maintenance Contract — TechServ India",
    type: "AMC",
    status: "renewal_due",
    risk: "low",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "TechServ India Pvt. Ltd.", role: "counterparty" },
    ],
    owner: "Vikram Nair",
    department: "Technology",
    value: "₹2,40,000 / yr",
    tags: ["Infrastructure", "AMC", "Renewal"],
    version: 1,
    folder: "Service",
    createdAt: "Jul 1, 2025",
    updatedAt: "Jun 20, 2026",
    effectiveDate: "Jul 1, 2025",
    expiryDate: "Jun 30, 2026",
    renewalDate: "Jun 15, 2026",
    daysToExpiry: 0,
    daysToRenewal: -15,
    versions: [
      { id: "v1", version: 1, label: "v1", createdAt: "Jul 1, 2025", author: "Vikram Nair", reason: "Initial AMC", isLocked: true, isCurrent: true },
    ],
    auditLog: [
      { id: "a1", time: "Jul 1, 2025", action: "AMC activated",              actor: "System" },
      { id: "a2", time: "Jun 1, 2026", action: "30-day renewal reminder",    actor: "System" },
      { id: "a3", time: "Jun 15, 2026", action: "Renewal overdue",           actor: "System" },
    ],
    ai: {
      score: 72,
      summary: "Annual maintenance contract due for renewal. Vendor performance has been satisfactory. Pricing may be negotiated down by 10% given market rates. Renewal required immediately.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "TechServ India Pvt. Ltd."],
      effectiveDate: "Jul 1, 2025",
      expiryDate: "Jun 30, 2026",
      renewalDate: "Jun 15, 2026",
      jurisdiction: "Bengaluru, Karnataka",
      paymentTerms: "Annual upfront payment of ₹2,40,000",
      pages: 4,
      obligations: ["8x5 support", "On-site visits within 4 hours for critical issues", "Monthly status report"],
      riskFactors: ["Renewal overdue — service may lapse"],
      recommendations: ["Renew immediately", "Negotiate 10% reduction given 1-year relationship"],
      clauses: [
        { id: "cl1", title: "Support SLA",   category: "Performance", risk: "low", content: "Vendor shall provide 8x5 support with 4-hour on-site response for critical issues." },
        { id: "cl2", title: "Annual Renewal",category: "Term",        risk: "medium", content: "Contract renews annually unless terminated with 30 days written notice." },
      ],
    },
  },

  {
    id: "C-2005",
    title: "Partnership Agreement — InnoLabs",
    type: "Partnership",
    status: "approved",
    risk: "low",
    parties: [
      { name: "BrandMonk Technologies Pvt. Ltd.", role: "company" },
      { name: "InnoLabs Research Pvt. Ltd.", role: "counterparty" },
    ],
    owner: "Jnanesh Shetty",
    department: "Business Development",
    tags: ["Partnership", "R&D", "Revenue Share"],
    version: 2,
    folder: "Commercial",
    createdAt: "Jun 15, 2026",
    updatedAt: "Jun 28, 2026",
    effectiveDate: "Jul 1, 2026",
    expiryDate: "Jun 30, 2028",
    daysToExpiry: 730,
    versions: [
      { id: "v2", version: 2, label: "v2", createdAt: "Jun 28, 2026", author: "Jnanesh Shetty", reason: "Board approved", isLocked: false, isCurrent: true  },
      { id: "v1", version: 1, label: "v1", createdAt: "Jun 15, 2026", author: "LegalOS AI",     reason: "AI draft",       isLocked: false, isCurrent: false },
    ],
    auditLog: [
      { id: "a1", time: "Jun 15", action: "Draft created",         actor: "LegalOS AI" },
      { id: "a2", time: "Jun 25", action: "Legal review complete", actor: "Vikram Nair" },
      { id: "a3", time: "Jun 28", action: "Board approved",        actor: "Jnanesh Shetty" },
    ],
    ai: {
      score: 84,
      summary: "Well-structured partnership agreement for joint R&D and go-to-market activities. Revenue sharing model is clear. IP ownership for jointly developed IP should be clarified.",
      parties: ["BrandMonk Technologies Pvt. Ltd.", "InnoLabs Research Pvt. Ltd."],
      effectiveDate: "Jul 1, 2026",
      expiryDate: "Jun 30, 2028",
      jurisdiction: "Bengaluru, Karnataka",
      paymentTerms: "40/60 revenue split in BrandMonk favor",
      pages: 10,
      obligations: ["Joint quarterly business reviews", "Revenue sharing per Schedule B", "Co-marketing activities"],
      riskFactors: ["Joint IP ownership not defined", "Termination triggers need clarification"],
      recommendations: ["Add Schedule C defining joint IP ownership", "Clarify what constitutes material breach for termination"],
      clauses: [
        { id: "cl1", title: "Revenue Share",  category: "Finance",    risk: "low",    content: "Revenue from joint activities split 60% BrandMonk, 40% InnoLabs per Schedule B." },
        { id: "cl2", title: "Joint IP",       category: "IP",         risk: "high",   content: "IP developed jointly shall be owned jointly, with each party having right to use.", notes: "Needs clarification on licensing to third parties" },
        { id: "cl3", title: "Term",           category: "Term",       risk: "low",    content: "2-year term with mutual option to extend for 2 further years." },
      ],
    },
  },
];

// ─── Folders ──────────────────────────────────────────────────────────────────

export interface ContractFolder {
  id: string;
  name: string;
  count: number;
  color: string;
  children?: ContractFolder[];
}

export const FOLDERS: ContractFolder[] = [
  {
    id: "all", name: "All Contracts", count: MOCK_CONTRACTS.length, color: "text-gray-600",
    children: [
      { id: "commercial",  name: "Commercial",  count: 3, color: "text-blue-600"   },
      { id: "employment",  name: "Employment",  count: 1, color: "text-violet-600" },
      { id: "vendor",      name: "Vendor",      count: 1, color: "text-amber-600"  },
      { id: "nda",         name: "NDA",         count: 1, color: "text-indigo-600" },
      { id: "finance",     name: "Finance",     count: 1, color: "text-rose-600"   },
      { id: "property",    name: "Property",    count: 1, color: "text-orange-600" },
      { id: "consulting",  name: "Consulting",  count: 1, color: "text-purple-600" },
      { id: "service",     name: "Service",     count: 2, color: "text-sky-600"    },
      { id: "corporate",   name: "Corporate",   count: 1, color: "text-gray-600"   },
    ],
  },
];

// ─── Smart collections ────────────────────────────────────────────────────────

export interface SmartCollection {
  id: string;
  label: string;
  count: number;
  color: string;
  bg: string;
  description: string;
  filter: (c: Contract) => boolean;
}

export const SMART_COLLECTIONS: SmartCollection[] = [
  {
    id: "expiring",     label: "Expiring in 30 Days", count: 1,
    color: "text-orange-600", bg: "bg-orange-50",
    description: "Contracts expiring within the next 30 days",
    filter: c => (c.daysToExpiry ?? 9999) > 0 && (c.daysToExpiry ?? 9999) <= 30,
  },
  {
    id: "renewal_due",  label: "Renewal Due", count: 2,
    color: "text-amber-600",  bg: "bg-amber-50",
    description: "Contracts due for renewal",
    filter: c => c.status === "renewal_due",
  },
  {
    id: "high_risk",    label: "High Risk", count: 2,
    color: "text-rose-600",   bg: "bg-rose-50",
    description: "Contracts flagged as high risk by AI",
    filter: c => c.risk === "high" || c.risk === "critical",
  },
  {
    id: "in_review",    label: "Needs Review", count: 4,
    color: "text-blue-600",   bg: "bg-blue-50",
    description: "Contracts awaiting review or approval",
    filter: c => c.status === "review" || c.status === "draft",
  },
  {
    id: "recently_signed", label: "Recently Signed", count: 1,
    color: "text-violet-600", bg: "bg-violet-50",
    description: "Contracts signed in the last 30 days",
    filter: c => c.status === "signed",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getContractById(id: string): Contract | undefined {
  return MOCK_CONTRACTS.find(c => c.id === id);
}

export function getContractsByFolder(folder: string): Contract[] {
  if (folder === "all") return MOCK_CONTRACTS;
  return MOCK_CONTRACTS.filter(c => c.folder.toLowerCase() === folder.toLowerCase());
}
