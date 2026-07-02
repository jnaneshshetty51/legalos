// ─── Types ───────────────────────────────────────────────────────────────────

export type SignatureStatus =
  | "draft" | "prepared" | "sent" | "opened" | "viewed"
  | "partially_signed" | "completed" | "verified" | "archived"
  | "cancelled" | "expired" | "rejected";

export type SignerStatus =
  | "waiting" | "sent" | "opened" | "viewed" | "signed"
  | "rejected" | "expired";

export type SigningMode = "sequential" | "parallel" | "custom";

export type SignerRole =
  | "employee" | "client" | "vendor" | "partner" | "director"
  | "investor" | "witness" | "hr" | "legal";

export interface ESignSigner {
  id: string;
  name: string;
  email: string;
  role: SignerRole;
  order: number;
  status: SignerStatus;
  statusAt: string;
  ip?: string;
  device?: string;
  location?: string;
}

export interface AuditEvent {
  id: string;
  time: string;
  action: string;
  actor: string;
  ip?: string;
  device?: string;
  location?: string;
}

export interface ESignAgreement {
  id: string;
  title: string;
  type: string;
  version: number;
  status: SignatureStatus;
  signingMode: SigningMode;
  signers: ESignSigner[];
  createdAt: string;
  sentAt: string;
  completedAt?: string;
  expiresAt: string;
  reminderEvery: string;
  message?: string;
  auditEvents: AuditEvent[];
  tags: string[];
  verificationId: string;
  documentHash: string;
}

// ─── Status configs ───────────────────────────────────────────────────────────

export const STATUS_CONFIG: Record<SignatureStatus, {
  label: string; color: string; bg: string; border: string; dot: string;
}> = {
  draft:            { label: "Draft",       color: "text-gray-600",    bg: "bg-gray-100",   border: "border-gray-200",   dot: "bg-gray-400"    },
  prepared:         { label: "Prepared",    color: "text-blue-600",    bg: "bg-blue-50",    border: "border-blue-200",   dot: "bg-blue-500"    },
  sent:             { label: "Sent",        color: "text-violet-600",  bg: "bg-violet-50",  border: "border-violet-200", dot: "bg-violet-500"  },
  opened:           { label: "Opened",      color: "text-indigo-600",  bg: "bg-indigo-50",  border: "border-indigo-200", dot: "bg-indigo-500"  },
  viewed:           { label: "Viewed",      color: "text-purple-600",  bg: "bg-purple-50",  border: "border-purple-200", dot: "bg-purple-500"  },
  partially_signed: { label: "In Progress", color: "text-amber-600",   bg: "bg-amber-50",   border: "border-amber-200",  dot: "bg-amber-500"   },
  completed:        { label: "Completed",   color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200",dot: "bg-emerald-500" },
  verified:         { label: "Verified",    color: "text-teal-600",    bg: "bg-teal-50",    border: "border-teal-200",   dot: "bg-teal-500"    },
  archived:         { label: "Archived",    color: "text-slate-500",   bg: "bg-slate-100",  border: "border-slate-200",  dot: "bg-slate-400"   },
  cancelled:        { label: "Cancelled",   color: "text-red-600",     bg: "bg-red-50",     border: "border-red-200",    dot: "bg-red-500"     },
  expired:          { label: "Expired",     color: "text-orange-600",  bg: "bg-orange-50",  border: "border-orange-200", dot: "bg-orange-500"  },
  rejected:         { label: "Rejected",    color: "text-rose-600",    bg: "bg-rose-50",    border: "border-rose-200",   dot: "bg-rose-500"    },
};

export const SIGNER_STATUS_CONFIG: Record<SignerStatus, {
  label: string; color: string; bg: string; dot: string;
}> = {
  waiting:  { label: "Waiting",  color: "text-gray-500",    bg: "bg-gray-100",   dot: "bg-gray-300"    },
  sent:     { label: "Sent",     color: "text-blue-600",    bg: "bg-blue-50",    dot: "bg-blue-500"    },
  opened:   { label: "Opened",   color: "text-violet-600",  bg: "bg-violet-50",  dot: "bg-violet-500"  },
  viewed:   { label: "Viewed",   color: "text-purple-600",  bg: "bg-purple-50",  dot: "bg-purple-500"  },
  signed:   { label: "Signed",   color: "text-emerald-600", bg: "bg-emerald-50", dot: "bg-emerald-500" },
  rejected: { label: "Rejected", color: "text-red-600",     bg: "bg-red-50",     dot: "bg-red-500"     },
  expired:  { label: "Expired",  color: "text-orange-600",  bg: "bg-orange-50",  dot: "bg-orange-500"  },
};

export const SIGNER_ROLE_LABELS: Record<SignerRole, string> = {
  employee: "Employee",
  client:   "Client",
  vendor:   "Vendor",
  partner:  "Partner",
  director: "Director",
  investor: "Investor",
  witness:  "Witness",
  hr:       "HR",
  legal:    "Legal Counsel",
};

// ─── Mock agreements ──────────────────────────────────────────────────────────

export const MOCK_AGREEMENTS: ESignAgreement[] = [
  {
    id: "esign-001",
    title: "Employment Agreement – Rohan Mehta",
    type: "Employment",
    version: 4,
    status: "partially_signed",
    signingMode: "sequential",
    signers: [
      { id: "s1", name: "Jnanesh Shetty",  email: "jnanesh@brandmonk.in", role: "director", order: 1, status: "signed",  statusAt: "Jun 29, 10:15 AM", ip: "103.21.58.4",  device: "Chrome / macOS" },
      { id: "s2", name: "Rohan Mehta",     email: "rohan@brandmonk.in",   role: "employee", order: 2, status: "opened",  statusAt: "Jun 29, 11:02 AM", device: "Safari / iPhone", location: "Bengaluru, KA" },
      { id: "s3", name: "Ananya Rao",      email: "ananya@brandmonk.in",  role: "hr",       order: 3, status: "waiting", statusAt: "—" },
    ],
    createdAt: "Jun 29, 2026",
    sentAt: "Jun 29, 10:00 AM",
    expiresAt: "Jul 13, 2026",
    reminderEvery: "Every 3 days",
    message: "Please review and sign your employment agreement.",
    auditEvents: [
      { id: "e1", time: "10:00 AM", action: "Signature request created",         actor: "Jnanesh Shetty" },
      { id: "e2", time: "10:01 AM", action: "Invitation sent to all signers",    actor: "System" },
      { id: "e3", time: "10:15 AM", action: "Signed by Jnanesh Shetty",          actor: "Jnanesh Shetty",  ip: "103.21.58.4",  device: "Chrome / macOS" },
      { id: "e4", time: "10:16 AM", action: "Invitation sent to Rohan Mehta",    actor: "System" },
      { id: "e5", time: "11:02 AM", action: "Email opened by Rohan Mehta",       actor: "Rohan Mehta",     ip: "49.207.12.34", device: "Safari / iPhone", location: "Bengaluru, KA" },
    ],
    tags: ["HR", "Onboarding"],
    verificationId: "LOSV-2026-001-AB3F",
    documentHash: "sha256:a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
  },
  {
    id: "esign-002",
    title: "Master Services Agreement – TechNova Solutions",
    type: "MSA",
    version: 5,
    status: "completed",
    signingMode: "parallel",
    signers: [
      { id: "s1", name: "Jnanesh Shetty", email: "jnanesh@brandmonk.in",  role: "director", order: 1, status: "signed", statusAt: "Jun 25, 3:10 PM", ip: "103.21.58.4" },
      { id: "s2", name: "Ananya Rao",     email: "ananya@brandmonk.in",   role: "legal",    order: 1, status: "signed", statusAt: "Jun 25, 3:45 PM" },
      { id: "s3", name: "Rajesh Menon",   email: "rajesh@technova.in",    role: "client",   order: 2, status: "signed", statusAt: "Jun 26, 9:30 AM", ip: "49.36.12.100", device: "Chrome / Windows", location: "Mumbai, MH" },
    ],
    createdAt: "Jun 24, 2026",
    sentAt: "Jun 24, 4:00 PM",
    completedAt: "Jun 26, 9:30 AM",
    expiresAt: "Jul 8, 2026",
    reminderEvery: "Every 3 days",
    auditEvents: [
      { id: "e1", time: "Jun 24, 4:00 PM", action: "Signature request created",            actor: "Jnanesh Shetty" },
      { id: "e2", time: "Jun 24, 4:01 PM", action: "Invitations sent to all signers",      actor: "System" },
      { id: "e3", time: "Jun 25, 3:10 PM", action: "Signed by Jnanesh Shetty",             actor: "Jnanesh Shetty",  ip: "103.21.58.4" },
      { id: "e4", time: "Jun 25, 3:45 PM", action: "Signed by Ananya Rao",                 actor: "Ananya Rao" },
      { id: "e5", time: "Jun 26, 9:30 AM", action: "Signed by Rajesh Menon",               actor: "Rajesh Menon",    ip: "49.36.12.100" },
      { id: "e6", time: "Jun 26, 9:31 AM", action: "Agreement completed — all parties",    actor: "System" },
      { id: "e7", time: "Jun 26, 9:31 AM", action: "Certificate of completion generated",  actor: "System" },
    ],
    tags: ["Customer", "Tier-1"],
    verificationId: "LOSV-2026-002-CD7E",
    documentHash: "sha256:b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3",
  },
  {
    id: "esign-003",
    title: "Mutual NDA – BluePeak Logistics",
    type: "NDA",
    version: 2,
    status: "completed",
    signingMode: "sequential",
    signers: [
      { id: "s1", name: "Vikram Nair",  email: "vikram@brandmonk.in",  role: "legal",  order: 1, status: "signed", statusAt: "Jun 20, 2:00 PM" },
      { id: "s2", name: "Suresh Kumar", email: "suresh@bluepeak.in",   role: "vendor", order: 2, status: "signed", statusAt: "Jun 21, 10:00 AM", ip: "122.160.45.12", location: "Chennai, TN" },
    ],
    createdAt: "Jun 19, 2026",
    sentAt: "Jun 19, 5:00 PM",
    completedAt: "Jun 21, 10:00 AM",
    expiresAt: "Jul 3, 2026",
    reminderEvery: "Every week",
    auditEvents: [],
    tags: ["NDA", "Inbound"],
    verificationId: "LOSV-2026-003-EF9G",
    documentHash: "sha256:c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4",
  },
  {
    id: "esign-004",
    title: "Share Subscription Agreement – Meridian Capital",
    type: "SSA",
    version: 3,
    status: "sent",
    signingMode: "custom",
    signers: [
      { id: "s1", name: "Jnanesh Shetty",   email: "jnanesh@brandmonk.in",          role: "director", order: 1, status: "waiting", statusAt: "—" },
      { id: "s2", name: "Ananya Rao",        email: "ananya@brandmonk.in",           role: "legal",    order: 2, status: "waiting", statusAt: "—" },
      { id: "s3", name: "Dhruv Kapoor",      email: "dhruv@meridiancapital.in",      role: "investor", order: 3, status: "waiting", statusAt: "—" },
      { id: "s4", name: "Rahul Jain",        email: "rahul.jain@meridiancapital.in", role: "partner",  order: 3, status: "waiting", statusAt: "—" },
    ],
    createdAt: "Jun 28, 2026",
    sentAt: "Jun 28, 11:00 AM",
    expiresAt: "Jul 12, 2026",
    reminderEvery: "Every 3 days",
    message: "Please review and sign the SSA at your earliest convenience. This is time-sensitive.",
    auditEvents: [
      { id: "e1", time: "Jun 28, 11:00 AM", action: "Signature request created",         actor: "Jnanesh Shetty" },
      { id: "e2", time: "Jun 28, 11:01 AM", action: "Invitations sent to all signers",   actor: "System" },
    ],
    tags: ["Funding", "Confidential"],
    verificationId: "LOSV-2026-004-GH2I",
    documentHash: "sha256:d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5",
  },
  {
    id: "esign-005",
    title: "Vendor Supply Agreement – Kaveri Textiles",
    type: "Vendor",
    version: 2,
    status: "opened",
    signingMode: "sequential",
    signers: [
      { id: "s1", name: "Jnanesh Shetty", email: "jnanesh@brandmonk.in", role: "director", order: 1, status: "signed", statusAt: "Jun 27, 9:30 AM" },
      { id: "s2", name: "Meena Reddy",    email: "meena@kaveri.co.in",   role: "vendor",   order: 2, status: "opened", statusAt: "Jun 27, 2:15 PM", device: "Firefox / Windows", location: "Coimbatore, TN" },
    ],
    createdAt: "Jun 27, 2026",
    sentAt: "Jun 27, 9:00 AM",
    expiresAt: "Jul 11, 2026",
    reminderEvery: "Every 3 days",
    auditEvents: [
      { id: "e1", time: "9:00 AM",  action: "Request created",                 actor: "Jnanesh Shetty" },
      { id: "e2", time: "9:01 AM",  action: "Invitation sent",                 actor: "System" },
      { id: "e3", time: "9:30 AM",  action: "Signed by Jnanesh Shetty",        actor: "Jnanesh Shetty" },
      { id: "e4", time: "9:31 AM",  action: "Invitation sent to Meena Reddy",  actor: "System" },
      { id: "e5", time: "2:15 PM",  action: "Email opened by Meena Reddy",     actor: "Meena Reddy",   device: "Firefox / Windows", location: "Coimbatore, TN" },
    ],
    tags: ["Vendor", "Renewal"],
    verificationId: "LOSV-2026-005-IJ5K",
    documentHash: "sha256:e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6",
  },
  {
    id: "esign-006",
    title: "Founders Agreement – BrandMonk Technologies",
    type: "Internal",
    version: 1,
    status: "draft",
    signingMode: "sequential",
    signers: [
      { id: "s1", name: "Jnanesh Shetty", email: "jnanesh@brandmonk.in", role: "director", order: 1, status: "waiting", statusAt: "—" },
    ],
    createdAt: "Jun 30, 2026",
    sentAt: "—",
    expiresAt: "—",
    reminderEvery: "—",
    auditEvents: [
      { id: "e1", time: "Jun 30, 9:00 AM", action: "Draft created", actor: "Jnanesh Shetty" },
    ],
    tags: ["Internal", "Cap Table"],
    verificationId: "—",
    documentHash: "—",
  },
  {
    id: "esign-007",
    title: "SaaS Subscription Agreement – AstraVeda Healthcare",
    type: "Subscription",
    version: 3,
    status: "verified",
    signingMode: "parallel",
    signers: [
      { id: "s1", name: "Ananya Rao",   email: "ananya@brandmonk.in",  role: "legal",  order: 1, status: "signed", statusAt: "Jun 15, 11:00 AM" },
      { id: "s2", name: "Dr. Kavya Iyer", email: "kavya@astraveda.in", role: "client", order: 1, status: "signed", statusAt: "Jun 16, 2:00 PM",  ip: "117.221.33.5", location: "Hyderabad, TS" },
    ],
    createdAt: "Jun 14, 2026",
    sentAt: "Jun 14, 5:00 PM",
    completedAt: "Jun 16, 2:00 PM",
    expiresAt: "Jun 28, 2026",
    reminderEvery: "Every 3 days",
    auditEvents: [],
    tags: ["Customer", "SaaS"],
    verificationId: "LOSV-2026-007-MN8O",
    documentHash: "sha256:f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1",
  },
  {
    id: "esign-008",
    title: "Employment Agreement – Priya Sharma",
    type: "Employment",
    version: 2,
    status: "rejected",
    signingMode: "sequential",
    signers: [
      { id: "s1", name: "Jnanesh Shetty", email: "jnanesh@brandmonk.in", role: "director", order: 1, status: "signed",   statusAt: "Jun 10, 10:30 AM" },
      { id: "s2", name: "Priya Sharma",   email: "priya@brandmonk.in",   role: "employee", order: 2, status: "rejected", statusAt: "Jun 10, 3:30 PM", device: "Chrome / Windows" },
    ],
    createdAt: "Jun 10, 2026",
    sentAt: "Jun 10, 10:00 AM",
    expiresAt: "Jun 24, 2026",
    reminderEvery: "Every 3 days",
    auditEvents: [
      { id: "e1", time: "10:00 AM", action: "Request created and sent",          actor: "Jnanesh Shetty" },
      { id: "e2", time: "10:30 AM", action: "Signed by Jnanesh Shetty",          actor: "Jnanesh Shetty" },
      { id: "e3", time: "3:30 PM",  action: "Rejected by Priya Sharma",          actor: "Priya Sharma",  device: "Chrome / Windows" },
      { id: "e4", time: "3:31 PM",  action: "Request marked as rejected",        actor: "System" },
    ],
    tags: ["HR", "Rejected"],
    verificationId: "—",
    documentHash: "—",
  },
  {
    id: "esign-009",
    title: "Service Agreement – DevCraft Studios",
    type: "Service",
    version: 1,
    status: "expired",
    signingMode: "sequential",
    signers: [
      { id: "s1", name: "Vikram Nair", email: "vikram@brandmonk.in", role: "legal",  order: 1, status: "signed",  statusAt: "Jun 1, 11:00 AM" },
      { id: "s2", name: "Aditya Dev",  email: "aditya@devcraft.io",  role: "client", order: 2, status: "expired", statusAt: "Jun 15, 11:59 PM" },
    ],
    createdAt: "Jun 1, 2026",
    sentAt: "Jun 1, 11:00 AM",
    expiresAt: "Jun 15, 2026",
    reminderEvery: "Every week",
    auditEvents: [
      { id: "e1", time: "Jun 1, 11:00 AM",   action: "Request created", actor: "Vikram Nair" },
      { id: "e2", time: "Jun 1, 11:01 AM",   action: "Invitation sent", actor: "System" },
      { id: "e3", time: "Jun 15, 11:59 PM",  action: "Signature link expired — no action taken", actor: "System" },
    ],
    tags: ["Service", "Expired"],
    verificationId: "—",
    documentHash: "—",
  },
  {
    id: "esign-010",
    title: "Consulting Agreement – LexPro Advisors",
    type: "Consulting",
    version: 2,
    status: "partially_signed",
    signingMode: "sequential",
    signers: [
      { id: "s1", name: "Jnanesh Shetty", email: "jnanesh@brandmonk.in", role: "director", order: 1, status: "signed", statusAt: "Jun 28, 4:05 PM" },
      { id: "s2", name: "Prashant Lal",   email: "prashant@lexpro.in",   role: "legal",    order: 2, status: "viewed", statusAt: "Jun 29, 9:00 AM", device: "Edge / Windows", location: "Mumbai, MH" },
    ],
    createdAt: "Jun 28, 2026",
    sentAt: "Jun 28, 4:00 PM",
    expiresAt: "Jul 12, 2026",
    reminderEvery: "Every 3 days",
    auditEvents: [
      { id: "e1", time: "4:00 PM",           action: "Request created",                          actor: "Jnanesh Shetty" },
      { id: "e2", time: "4:05 PM",           action: "Signed by Jnanesh Shetty",                 actor: "Jnanesh Shetty" },
      { id: "e3", time: "4:06 PM",           action: "Invitation sent to Prashant Lal",          actor: "System" },
      { id: "e4", time: "Jun 29, 9:00 AM",  action: "Document viewed by Prashant Lal (pp. 1–8)", actor: "Prashant Lal", device: "Edge / Windows", location: "Mumbai, MH" },
    ],
    tags: ["Legal", "Consulting"],
    verificationId: "LOSV-2026-010-QR1S",
    documentHash: "sha256:a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
  },
  {
    id: "esign-011",
    title: "Commercial Lease Deed – Indus Mobility",
    type: "Lease",
    version: 3,
    status: "archived",
    signingMode: "parallel",
    signers: [
      { id: "s1", name: "Jnanesh Shetty",  email: "jnanesh@brandmonk.in",    role: "director", order: 1, status: "signed", statusAt: "May 15, 2026" },
      { id: "s2", name: "Ramesh Gopalan",  email: "ramesh@indusmobility.in",  role: "partner",  order: 1, status: "signed", statusAt: "May 16, 2026" },
    ],
    createdAt: "May 14, 2026",
    sentAt: "May 14, 2026",
    completedAt: "May 16, 2026",
    expiresAt: "May 28, 2026",
    reminderEvery: "—",
    auditEvents: [],
    tags: ["Lease", "Bengaluru"],
    verificationId: "LOSV-2026-011-UV3W",
    documentHash: "sha256:b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3",
  },
  {
    id: "esign-012",
    title: "Partnership Agreement – InnoLabs",
    type: "Partnership",
    version: 1,
    status: "sent",
    signingMode: "sequential",
    signers: [
      { id: "s1", name: "Jnanesh Shetty", email: "jnanesh@brandmonk.in", role: "director", order: 1, status: "waiting", statusAt: "—" },
      { id: "s2", name: "Nikhil Sharma",  email: "nikhil@innolabs.in",   role: "partner",  order: 2, status: "waiting", statusAt: "—" },
    ],
    createdAt: "Jun 30, 2026",
    sentAt: "Jun 30, 9:00 AM",
    expiresAt: "Jul 14, 2026",
    reminderEvery: "Every 3 days",
    auditEvents: [
      { id: "e1", time: "9:00 AM", action: "Request created and sent", actor: "Jnanesh Shetty" },
    ],
    tags: ["Partnership"],
    verificationId: "LOSV-2026-012-XY5Z",
    documentHash: "sha256:c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4",
  },
];

export function getAgreementById(id: string): ESignAgreement | undefined {
  return MOCK_AGREEMENTS.find(a => a.id === id);
}
