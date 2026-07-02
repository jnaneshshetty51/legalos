// Notifications & Reminders System for LegalOS

export type NotificationType =
    | "compliance"
    | "contract"
    | "signature"
    | "team"
    | "system"
    | "approval";

export type NotificationChannel = "in_app" | "email" | "push";

export type ReminderTiming =
    | "30_days"
    | "15_days"
    | "7_days"
    | "3_days"
    | "1_day"
    | "on_due_date"
    | "overdue";

export interface NotificationPreferences {
    userId: string;
    type: NotificationType;
    enabled: boolean;
    channels: NotificationChannel[];
    timing: "immediate" | "daily_digest" | "weekly";
}

export interface Notification {
    id: string;
    userId: string;
    companyId: string;
    type: NotificationType;
    title: string;
    message: string;
    read: boolean;
    archived: boolean;
    actionUrl?: string;
    actionLabel?: string;
    priority: "low" | "medium" | "high" | "urgent";
    createdAt: Date;
    readAt?: Date;
    metadata?: Record<string, unknown>;
}

export interface Reminder {
    id: string;
    userId: string;
    companyId: string;
    title: string;
    description?: string;
    type: "compliance" | "contract" | "meeting" | "follow_up" | "custom";
    dueDate: Date;
    completed: boolean;
    completedAt?: Date;
    reminderTimings: ReminderTiming[];
    notificationsSent: ReminderTiming[];
    relatedEntityId?: string;
    relatedEntityType?: "contract" | "compliance" | "document";
    createdAt: Date;
    updatedAt: Date;
}

export interface NotificationTemplate {
    type: NotificationType;
    title: string;
    message: string;
    icon: string;
    color: string;
}

// Notification templates for different events
export const NOTIFICATION_TEMPLATES: Record<string, NotificationTemplate> = {
    // Compliance notifications
    compliance_due: {
        type: "compliance",
        title: "Compliance Due Soon",
        message: "{{complianceType}} filing is due on {{dueDate}}",
        icon: "alert-triangle",
        color: "warning",
    },
    compliance_overdue: {
        type: "compliance",
        title: "Compliance Overdue",
        message: "{{complianceType}} filing was due on {{dueDate}} and is now overdue",
        icon: "alert-circle",
        color: "destructive",
    },
    compliance_completed: {
        type: "compliance",
        title: "Compliance Completed",
        message: "{{complianceType}} filing has been marked as completed",
        icon: "check-circle",
        color: "success",
    },

    // Contract notifications
    contract_expiring: {
        type: "contract",
        title: "Contract Expiring Soon",
        message: "{{contractName}} is expiring on {{expiryDate}}",
        icon: "file-text",
        color: "warning",
    },
    contract_renewal: {
        type: "contract",
        title: "Contract Renewal Required",
        message: "{{contractName}} requires renewal attention",
        icon: "refresh",
        color: "warning",
    },
    contract_signed: {
        type: "contract",
        title: "Contract Signed",
        message: "{{contractName}} has been fully executed",
        icon: "check-circle",
        color: "success",
    },

    // Signature notifications
    signature_requested: {
        type: "signature",
        title: "Signature Requested",
        message: "You have been requested to sign {{contractName}}",
        icon: "pen-tool",
        color: "primary",
    },
    signature_completed: {
        type: "signature",
        title: "Signature Completed",
        message: "{{signerName}} has signed {{contractName}}",
        icon: "pen-tool",
        color: "success",
    },
    signature_all_complete: {
        type: "signature",
        title: "All Signatures Complete",
        message: "{{contractName}} has been fully executed by all parties",
        icon: "check-circle",
        color: "success",
    },
    signature_expired: {
        type: "signature",
        title: "Signature Request Expired",
        message: "Signature request for {{contractName}} has expired",
        icon: "clock",
        color: "destructive",
    },

    // Team notifications
    team_invitation: {
        type: "team",
        title: "Team Invitation",
        message: "You have been invited to join {{companyName}} as {{role}}",
        icon: "users",
        color: "primary",
    },
    team_role_changed: {
        type: "team",
        title: "Role Updated",
        message: "Your role has been changed to {{newRole}} in {{companyName}}",
        icon: "user-check",
        color: "primary",
    },
    team_member_joined: {
        type: "team",
        title: "New Team Member",
        message: "{{memberName}} has joined {{companyName}}",
        icon: "user-plus",
        color: "success",
    },

    // Approval notifications
    approval_requested: {
        type: "approval",
        title: "Approval Required",
        message: "Your approval is requested for {{contractName}}",
        icon: "check-square",
        color: "warning",
    },
    approval_approved: {
        type: "approval",
        title: "Contract Approved",
        message: "{{contractName}} has been approved",
        icon: "check-circle",
        color: "success",
    },
    approval_rejected: {
        type: "approval",
        title: "Contract Rejected",
        message: "{{contractName}} has been rejected",
        icon: "x-circle",
        color: "destructive",
    },
};

// Reminder timing labels
export const REMINDER_TIMING_LABELS: Record<ReminderTiming, string> = {
    "30_days": "30 days before",
    "15_days": "15 days before",
    "7_days": "7 days before",
    "3_days": "3 days before",
    "1_day": "1 day before",
    "on_due_date": "On due date",
    "overdue": "When overdue",
};

// Notification type labels
export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
    compliance: "Compliance Deadlines",
    contract: "Contract Updates",
    signature: "E-Signatures",
    team: "Team Activity",
    system: "System Updates",
    approval: "Approvals",
};

// Indian compliance deadline reminders
export const INDIAN_COMPLIANCE_DEADLINES = [
    { type: "gst", name: "GST Monthly Return", day: 20, description: "GSTR-1 and GSTR-3B filing" },
    { type: "tds", name: "TDS Deposit", day: 7, description: "Monthly TDS deposit and return" },
    { type: "pf", name: "PF Contribution", day: 15, description: "EPF and EPS contribution deposit" },
    { type: "esi", name: "ESI Contribution", day: 15, description: "ESI contribution deposit" },
    { type: "professional_tax", name: "Professional Tax", day: 30, description: "Quarterly professional tax" },
    { type: "roc_annual", name: "ROC Annual Filing", day: 29, month: 8, description: "Annual ROC filing with MCA" },
];

// Helper function to create a notification
export function createNotification(
    userId: string,
    companyId: string,
    templateKey: string,
    data: Record<string, string>,
    actionUrl?: string
): Notification {
    const template = NOTIFICATION_TEMPLATES[templateKey];
    if (!template) {
        throw new Error(`Unknown notification template: ${templateKey}`);
    }

    let message = template.message;
    Object.entries(data).forEach(([key, value]) => {
        message = message.replace(`{{${key}}}`, value);
    });

    return {
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        companyId,
        type: template.type,
        title: template.title,
        message,
        read: false,
        archived: false,
        actionUrl,
        actionLabel: actionUrl ? "View" : undefined,
        priority: "medium",
        createdAt: new Date(),
    };
}

// Helper function to calculate reminder dates
export function calculateReminderDates(
    dueDate: Date,
    timings: ReminderTiming[]
): Date[] {
    const reminderDates: Date[] = [];

    timings.forEach((timing) => {
        const reminderDate = new Date(dueDate);

        switch (timing) {
            case "30_days":
                reminderDate.setDate(reminderDate.getDate() - 30);
                break;
            case "15_days":
                reminderDate.setDate(reminderDate.getDate() - 15);
                break;
            case "7_days":
                reminderDate.setDate(reminderDate.getDate() - 7);
                break;
            case "3_days":
                reminderDate.setDate(reminderDate.getDate() - 3);
                break;
            case "1_day":
                reminderDate.setDate(reminderDate.getDate() - 1);
                break;
            case "on_due_date":
                reminderDate.setHours(9, 0, 0, 0); // Morning of due date
                break;
            case "overdue":
                reminderDate.setDate(reminderDate.getDate() + 1); // Next day
                break;
        }

        reminderDates.push(reminderDate);
    });

    return reminderDates.sort((a, b) => a.getTime() - b.getTime());
}

// Get notification icon component name
export function getNotificationIcon(type: NotificationType): string {
    switch (type) {
        case "compliance":
            return "alert-triangle";
        case "contract":
            return "file-text";
        case "signature":
            return "pen-tool";
        case "team":
            return "users";
        case "approval":
            return "check-square";
        case "system":
        default:
            return "bell";
    }
}
