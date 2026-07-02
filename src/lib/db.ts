import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type {
    User as DbUser,
    Company as DbCompany,
    Director as DbDirector,
    Contract as DbContract,
    ContractVersion as DbContractVersion,
    Conversation as DbChatConversation,
    ComplianceTask as DbComplianceTask,
    TeamMember as DbTeamMember,
    ChatDocument as DbChatDocument,
    VaultDocument as DbVaultDocument,
    EsignEnvelope as DbEsignEnvelope,
    EsignSigner as DbEsignSigner,
    EsignAuditEvent as DbEsignAuditEvent,
    GeneratedPolicy as DbGeneratedPolicy,
    ReviewReport as DbReviewReport,
    Notification as DbNotification,
} from "@prisma/client";

import type {
    User,
    Company,
    Director,
    Contract,
    ContractVersion,
    Conversation,
    ComplianceTask,
    TeamMember,
} from "@prisma/client";

export const db = {
    users: {
        findById: (id: string) => prisma.user.findUnique({ where: { id } }),

        findByEmail: (email: string) =>
            prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } }),

        create: (user: Prisma.UserCreateInput) =>
            prisma.user.create({ data: user }),

        update: (id: string, updates: Partial<Omit<User, "id">>) =>
            prisma.user.update({ where: { id }, data: updates }).catch(() => undefined),

        delete: async (id: string): Promise<boolean> => {
            await prisma.user.delete({ where: { id } }).catch(() => null);
            return true;
        },
    },

    companies: {
        findById: (id: string) => prisma.company.findUnique({ where: { id } }),

        findByUserId: (userId: string) => prisma.company.findMany({ where: { userId } }),

        create: (company: Prisma.CompanyUncheckedCreateInput) =>
            prisma.company.create({ data: company }),

        update: (id: string, updates: Partial<Omit<Company, "id">>) =>
            prisma.company
                .update({ where: { id }, data: updates as Prisma.CompanyUncheckedUpdateInput })
                .catch(() => undefined),

        delete: async (id: string): Promise<boolean> => {
            await prisma.company.delete({ where: { id } }).catch(() => null);
            return true;
        },
    },

    directors: {
        findById: (id: string) => prisma.director.findUnique({ where: { id } }),

        findByCompanyId: (companyId: string) =>
            prisma.director.findMany({ where: { companyId }, orderBy: { createdAt: "asc" } }),

        create: (director: Omit<Director, "id" | "createdAt" | "updatedAt">) =>
            prisma.director.create({ data: director as Prisma.DirectorUncheckedCreateInput }),

        update: (id: string, updates: Partial<Omit<Director, "id">>) =>
            prisma.director
                .update({ where: { id }, data: updates as Prisma.DirectorUncheckedUpdateInput })
                .catch(() => undefined),

        delete: async (id: string): Promise<boolean> => {
            await prisma.director.delete({ where: { id } }).catch(() => null);
            return true;
        },
    },

    contracts: {
        findById: (id: string) => prisma.contract.findUnique({ where: { id } }),

        findByCompanyId: (companyId: string) =>
            prisma.contract.findMany({ where: { companyId }, orderBy: { updatedAt: "desc" } }),

        findByOwner: (ownerId: string) =>
            prisma.contract.findMany({ where: { owner: ownerId }, orderBy: { updatedAt: "desc" } }),

        create: (contract: Omit<Contract, "id" | "createdAt" | "updatedAt">) =>
            prisma.contract.create({ data: contract as Prisma.ContractUncheckedCreateInput }),

        update: (id: string, updates: Partial<Omit<Contract, "id">>) =>
            prisma.contract
                .update({ where: { id }, data: updates as Prisma.ContractUncheckedUpdateInput })
                .catch(() => undefined),

        delete: async (id: string): Promise<boolean> => {
            await prisma.contract.delete({ where: { id } }).catch(() => null);
            return true;
        },
    },

    contractVersions: {
        findById: (id: string) => prisma.contractVersion.findUnique({ where: { id } }),

        findByContractId: (contractId: string) =>
            prisma.contractVersion.findMany({ where: { contractId }, orderBy: { createdAt: "asc" } }),

        create: (version: Omit<ContractVersion, "id" | "createdAt">) =>
            prisma.contractVersion.create({ data: version as Prisma.ContractVersionUncheckedCreateInput }),
    },

    conversations: {
        findById: (id: string) => prisma.conversation.findUnique({ where: { id } }),

        findByUserId: (userId: string) =>
            prisma.conversation.findMany({ where: { userId }, orderBy: { updatedAt: "desc" } }),

        findByCompanyId: (companyId: string) =>
            prisma.conversation.findMany({ where: { companyId }, orderBy: { updatedAt: "desc" } }),

        create: (conversation: Omit<Conversation, "id" | "createdAt" | "updatedAt">) =>
            prisma.conversation.create({ data: conversation as Prisma.ConversationUncheckedCreateInput }),

        update: (id: string, updates: Partial<Omit<Conversation, "id">>) =>
            prisma.conversation
                .update({ where: { id }, data: updates as Prisma.ConversationUncheckedUpdateInput })
                .catch(() => undefined),

        delete: async (id: string): Promise<boolean> => {
            await prisma.conversation.delete({ where: { id } }).catch(() => null);
            return true;
        },

        addMessage: async (id: string, message: Record<string, unknown>) => {
            const conversation = await prisma.conversation.findUnique({ where: { id } });
            if (!conversation) return undefined;
            const messages = Array.isArray(conversation.messages) ? conversation.messages : [];
            return prisma.conversation.update({
                where: { id },
                data: { messages: [...messages, message] as Prisma.InputJsonValue },
            });
        },
    },

    chatDocuments: {
        findById: (id: string) => prisma.chatDocument.findUnique({ where: { id } }),

        create: (doc: Prisma.ChatDocumentUncheckedCreateInput) =>
            prisma.chatDocument.create({ data: doc }),

        delete: async (id: string): Promise<boolean> => {
            await prisma.chatDocument.delete({ where: { id } }).catch(() => null);
            return true;
        },

        deleteByConversationId: async (conversationId: string): Promise<number> => {
            const result = await prisma.chatDocument.deleteMany({ where: { conversationId } });
            return result.count;
        },
    },

    compliance: {
        findById: (id: string) => prisma.complianceTask.findUnique({ where: { id } }),

        findByCompanyId: (companyId: string) =>
            prisma.complianceTask.findMany({ where: { companyId }, orderBy: { deadline: "asc" } }),

        findUpcoming: (companyId: string, days: number = 30) => {
            const now = new Date();
            const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
            return prisma.complianceTask.findMany({
                where: { companyId, deadline: { gte: now, lte: futureDate } },
                orderBy: { deadline: "asc" },
            });
        },

        create: (task: Omit<ComplianceTask, "id" | "createdAt">) =>
            prisma.complianceTask.create({ data: task as Prisma.ComplianceTaskUncheckedCreateInput }),

        update: (id: string, updates: Partial<Omit<ComplianceTask, "id">>) =>
            prisma.complianceTask
                .update({ where: { id }, data: updates as Prisma.ComplianceTaskUncheckedUpdateInput })
                .catch(() => undefined),

        delete: async (id: string): Promise<boolean> => {
            await prisma.complianceTask.delete({ where: { id } }).catch(() => null);
            return true;
        },
    },

    teamMembers: {
        findById: (id: string) => prisma.teamMember.findUnique({ where: { id } }),

        findByCompanyId: (companyId: string) =>
            prisma.teamMember.findMany({ where: { companyId }, orderBy: { invitedAt: "asc" } }),

        findByUserId: (userId: string) => prisma.teamMember.findMany({ where: { userId } }),

        findByToken: (inviteToken: string) => prisma.teamMember.findUnique({ where: { inviteToken } }),

        findByCompanyAndEmail: (companyId: string, email: string) =>
            prisma.teamMember.findUnique({ where: { companyId_email: { companyId, email } } }),

        create: (member: Prisma.TeamMemberUncheckedCreateInput) =>
            prisma.teamMember.create({ data: member }),

        update: (id: string, updates: Partial<Omit<TeamMember, "id">>) =>
            prisma.teamMember
                .update({ where: { id }, data: updates as Prisma.TeamMemberUncheckedUpdateInput })
                .catch(() => undefined),

        delete: async (id: string): Promise<boolean> => {
            await prisma.teamMember.delete({ where: { id } }).catch(() => null);
            return true;
        },
    },

    vaultDocuments: {
        findById: (id: string) => prisma.vaultDocument.findUnique({ where: { id } }),

        findByCompanyId: (companyId: string) =>
            prisma.vaultDocument.findMany({ where: { companyId }, orderBy: { uploadedAt: "desc" } }),

        create: (doc: Prisma.VaultDocumentUncheckedCreateInput) =>
            prisma.vaultDocument.create({ data: doc }),

        update: (id: string, updates: Prisma.VaultDocumentUncheckedUpdateInput) =>
            prisma.vaultDocument.update({ where: { id }, data: updates }).catch(() => undefined),

        delete: async (id: string): Promise<boolean> => {
            await prisma.vaultDocument.delete({ where: { id } }).catch(() => null);
            return true;
        },
    },

    esignEnvelopes: {
        findById: (id: string) =>
            prisma.esignEnvelope.findUnique({
                where: { id },
                include: { signers: { orderBy: { order: "asc" } }, auditEvents: { orderBy: { time: "asc" } } },
            }),

        findByCompanyId: (companyId: string) =>
            prisma.esignEnvelope.findMany({
                where: { companyId },
                include: { signers: { orderBy: { order: "asc" } }, auditEvents: { orderBy: { time: "asc" } } },
                orderBy: { createdAt: "desc" },
            }),

        findByVerificationId: (verificationId: string) =>
            prisma.esignEnvelope.findUnique({
                where: { verificationId },
                include: { signers: { orderBy: { order: "asc" } }, auditEvents: { orderBy: { time: "asc" } } },
            }),

        findBySignerToken: (token: string) =>
            prisma.esignSigner.findUnique({
                where: { token },
                include: { envelope: { include: { signers: { orderBy: { order: "asc" } }, auditEvents: true } } },
            }),

        create: (
            envelope: Prisma.EsignEnvelopeUncheckedCreateWithoutSignersInput,
            signers: Array<Omit<Prisma.EsignSignerUncheckedCreateWithoutEnvelopeInput, never>>
        ) =>
            prisma.esignEnvelope.create({
                data: {
                    ...envelope,
                    signers: { create: signers },
                    auditEvents: {
                        create: [{ action: "created", actor: envelope.createdBy }],
                    },
                },
                include: { signers: { orderBy: { order: "asc" } }, auditEvents: true },
            }),

        update: (id: string, updates: Prisma.EsignEnvelopeUncheckedUpdateInput) =>
            prisma.esignEnvelope.update({ where: { id }, data: updates }).catch(() => undefined),

        delete: async (id: string): Promise<boolean> => {
            await prisma.esignEnvelope.delete({ where: { id } }).catch(() => null);
            return true;
        },

        updateSigner: (signerId: string, updates: Prisma.EsignSignerUncheckedUpdateInput) =>
            prisma.esignSigner.update({ where: { id: signerId }, data: updates }).catch(() => undefined),

        addAuditEvent: (envelopeId: string, event: Omit<Prisma.EsignAuditEventUncheckedCreateInput, "envelopeId">) =>
            prisma.esignAuditEvent.create({ data: { ...event, envelopeId } }),
    },

    policies: {
        findById: (id: string) => prisma.generatedPolicy.findUnique({ where: { id } }),

        findByCompanyId: (companyId: string) =>
            prisma.generatedPolicy.findMany({ where: { companyId }, orderBy: { createdAt: "desc" } }),

        create: (policy: Prisma.GeneratedPolicyUncheckedCreateInput) =>
            prisma.generatedPolicy.create({ data: policy }),

        delete: async (id: string): Promise<boolean> => {
            await prisma.generatedPolicy.delete({ where: { id } }).catch(() => null);
            return true;
        },
    },

    reviewReports: {
        findById: (id: string) => prisma.reviewReport.findUnique({ where: { id } }),

        findByCompanyId: (companyId: string) =>
            prisma.reviewReport.findMany({ where: { companyId }, orderBy: { createdAt: "desc" } }),

        findByContractId: (contractId: string) =>
            prisma.reviewReport.findMany({ where: { contractId }, orderBy: { createdAt: "desc" } }),

        create: (report: Prisma.ReviewReportUncheckedCreateInput) =>
            prisma.reviewReport.create({ data: report }),

        delete: async (id: string): Promise<boolean> => {
            await prisma.reviewReport.delete({ where: { id } }).catch(() => null);
            return true;
        },
    },

    notifications: {
        findByCompanyId: (companyId: string, userId?: string) =>
            prisma.notification.findMany({
                where: { companyId, ...(userId ? { userId } : {}) },
                orderBy: { createdAt: "desc" },
            }),

        create: (notification: Prisma.NotificationUncheckedCreateInput) =>
            prisma.notification.create({ data: notification }),

        markRead: (id: string) =>
            prisma.notification.update({ where: { id }, data: { read: true } }).catch(() => undefined),

        markAllRead: async (companyId: string, userId: string): Promise<number> => {
            const result = await prisma.notification.updateMany({
                where: { companyId, userId, read: false },
                data: { read: true },
            });
            return result.count;
        },
    },
};

export default db;
