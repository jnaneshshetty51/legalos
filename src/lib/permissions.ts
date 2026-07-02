// Team Roles & Permissions System for LegalOS

export type TeamRole = "admin" | "legal" | "finance" | "operations" | "viewer";

export interface Permission {
    resource: string;
    actions: {
        create?: boolean;
        read?: boolean;
        update?: boolean;
        delete?: boolean;
        approve?: boolean;
    };
}

export interface RolePermissions {
    role: TeamRole;
    label: string;
    description: string;
    permissions: Permission[];
}

// Permission definitions for each role
export const ROLE_PERMISSIONS: Record<TeamRole, RolePermissions> = {
    admin: {
        role: "admin",
        label: "Admin",
        description: "Full access to all features including team and billing management",
        permissions: [
            { resource: "contracts", actions: { create: true, read: true, update: true, delete: true, approve: true } },
            { resource: "compliance", actions: { create: true, read: true, update: true, delete: true, approve: true } },
            { resource: "documents", actions: { create: true, read: true, update: true, delete: true, approve: true } },
            { resource: "team", actions: { create: true, read: true, update: true, delete: true, approve: true } },
            { resource: "billing", actions: { create: true, read: true, update: true, delete: true, approve: true } },
            { resource: "settings", actions: { create: true, read: true, update: true, delete: true, approve: true } },
            { resource: "signatures", actions: { create: true, read: true, update: true, delete: true, approve: true } },
            { resource: "reports", actions: { create: true, read: true, update: true, delete: true, approve: true } },
        ],
    },
    legal: {
        role: "legal",
        label: "Legal",
        description: "Create, edit, and approve contracts and manage compliance",
        permissions: [
            { resource: "contracts", actions: { create: true, read: true, update: true, delete: false, approve: true } },
            { resource: "compliance", actions: { create: true, read: true, update: true, delete: false, approve: true } },
            { resource: "documents", actions: { create: true, read: true, update: true, delete: false, approve: true } },
            { resource: "team", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "billing", actions: { create: false, read: false, update: false, delete: false, approve: false } },
            { resource: "settings", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "signatures", actions: { create: true, read: true, update: true, delete: false, approve: true } },
            { resource: "reports", actions: { create: false, read: true, update: false, delete: false, approve: false } },
        ],
    },
    finance: {
        role: "finance",
        label: "Finance",
        description: "View contracts, manage invoices, and view compliance",
        permissions: [
            { resource: "contracts", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "compliance", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "documents", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "team", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "billing", actions: { create: true, read: true, update: true, delete: false, approve: false } },
            { resource: "settings", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "signatures", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "reports", actions: { create: true, read: true, update: false, delete: false, approve: false } },
        ],
    },
    operations: {
        role: "operations",
        label: "Operations",
        description: "View contracts, basic compliance, and document management",
        permissions: [
            { resource: "contracts", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "compliance", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "documents", actions: { create: true, read: true, update: true, delete: false, approve: false } },
            { resource: "team", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "billing", actions: { create: false, read: false, update: false, delete: false, approve: false } },
            { resource: "settings", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "signatures", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "reports", actions: { create: false, read: true, update: false, delete: false, approve: false } },
        ],
    },
    viewer: {
        role: "viewer",
        label: "Viewer",
        description: "Read-only access to contracts and documents",
        permissions: [
            { resource: "contracts", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "compliance", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "documents", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "team", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "billing", actions: { create: false, read: false, update: false, delete: false, approve: false } },
            { resource: "settings", actions: { create: false, read: false, update: false, delete: false, approve: false } },
            { resource: "signatures", actions: { create: false, read: true, update: false, delete: false, approve: false } },
            { resource: "reports", actions: { create: false, read: true, update: false, delete: false, approve: false } },
        ],
    },
};

// Check if a role has a specific permission
export function hasPermission(
    role: TeamRole,
    resource: string,
    action: keyof Permission["actions"]
): boolean {
    const rolePerms = ROLE_PERMISSIONS[role];
    if (!rolePerms) return false;

    const resourcePerm = rolePerms.permissions.find((p) => p.resource === resource);
    if (!resourcePerm) return false;

    return resourcePerm.actions[action] ?? false;
}

// Get all permissions for a role
export function getRolePermissions(role: TeamRole): RolePermissions {
    return ROLE_PERMISSIONS[role];
}

// Permission matrix for display
export const PERMISSION_MATRIX = [
    { resource: "Create Contract", contracts: { admin: true, legal: true, finance: false, operations: false, viewer: false } },
    { resource: "Edit Contract", contracts: { admin: true, legal: true, finance: false, operations: false, viewer: false } },
    { resource: "Delete Contract", contracts: { admin: true, legal: false, finance: false, operations: false, viewer: false } },
    { resource: "Approve Contract", contracts: { admin: true, legal: true, finance: false, operations: false, viewer: false } },
    { resource: "View Contracts", contracts: { admin: true, legal: true, finance: true, operations: true, viewer: true } },
    { resource: "Manage Compliance", contracts: { admin: true, legal: true, finance: true, operations: false, viewer: false } },
    { resource: "Manage Documents", contracts: { admin: true, legal: true, finance: false, operations: true, viewer: false } },
    { resource: "Manage Team", contracts: { admin: true, legal: false, finance: false, operations: false, viewer: false } },
    { resource: "Billing", contracts: { admin: true, legal: false, finance: false, operations: false, viewer: false } },
];

// Team member interface
export interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: TeamRole;
    avatar?: string;
    status: "active" | "pending" | "inactive";
    invitedAt?: Date;
    joinedAt?: Date;
    lastActiveAt?: Date;
    invitedBy?: string;
}

export interface TeamInvitation {
    id: string;
    email: string;
    role: TeamRole;
    status: "pending" | "accepted" | "expired" | "cancelled";
    invitedAt: Date;
    expiresAt: Date;
    invitedBy: string;
    message?: string;
}

// Approval workflow types
export type ApprovalType = "sequential" | "parallel";
export type ApprovalTrigger = "contract_value" | "contract_type" | "risk_level" | "manual";

export interface ApprovalWorkflow {
    id: string;
    name: string;
    type: ApprovalType;
    trigger: ApprovalTrigger;
    triggerValue?: string;
    approvers: ApprovalStep[];
    isActive: boolean;
    companyId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface ApprovalStep {
    order: number;
    approverRole: TeamRole;
    approverId?: string;
    isRequired: boolean;
}

// Compliance deadline reminders (Indian context)
export const COMPLIANCE_REMINDERS = {
    gst: { name: "GST Filing", dayOfMonth: 20, description: "Monthly GST return filing" },
    tds: { name: "TDS Filing", dayOfMonth: 7, description: "Monthly TDS deposit" },
    roc: { name: "ROC Annual", dayOfMonth: 29, month: 8, description: "Annual ROC filing (MCA)" },
    pf: { name: "PF Deposit", dayOfMonth: 15, description: "Monthly PF deposit" },
    esi: { name: "ESI Deposit", dayOfMonth: 15, description: "Monthly ESI deposit" },
    professional_tax: { name: "Professional Tax", dayOfMonth: 31, description: "Quarterly professional tax" },
} as const;

export type ComplianceReminderType = keyof typeof COMPLIANCE_REMINDERS;
