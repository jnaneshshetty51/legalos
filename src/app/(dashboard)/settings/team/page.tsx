"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
    Users, UserPlus, MoreHorizontal, Mail, Shield, Settings, Workflow,
    Clock, X, Check, ChevronRight, AlertCircle, Edit2, Trash2, Table
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
    MOCK_TEAM,
    ROLE_LABELS,
    TeamMember,
    TeamRole,
    PendingInvitation
} from "@/lib/mock-data";
import { getInitials } from "@/lib/mock-data";
import { InviteModal } from "@/components/team/InviteModal";
import { PermissionMatrix } from "@/components/team/PermissionMatrix";
import { ApprovalWorkflowEditor } from "@/components/team/ApprovalWorkflow";
import { ApprovalWorkflow as ApprovalWorkflowType } from "@/lib/permissions";

export default function TeamSettingsPage() {
    const [team, setTeam] = useState<TeamMember[]>(MOCK_TEAM);
    const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
    const [companyId, setCompanyId] = useState<string | null>(null);
    const [loadingCompany, setLoadingCompany] = useState(true);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
    const [editForm, setEditForm] = useState({
        name: "",
        email: "",
        role: "viewer" as TeamRole,
        designation: "",
    });

    // Mock approval workflows
    const [workflows, setWorkflows] = useState<ApprovalWorkflowType[]>([
        {
            id: "wf_1",
            name: "High Value Contracts",
            type: "sequential",
            trigger: "contract_value",
            triggerValue: "500000",
            approvers: [
                { order: 1, approverRole: "legal", isRequired: true },
                { order: 2, approverRole: "finance", isRequired: true },
                { order: 3, approverRole: "admin", isRequired: true },
            ],
            isActive: true,
            companyId: "company_1",
            createdAt: new Date(),
            updatedAt: new Date(),
        },
        {
            id: "wf_2",
            name: "Standard Contracts",
            type: "parallel",
            trigger: "contract_type",
            triggerValue: "nda,msa",
            approvers: [
                { order: 1, approverRole: "legal", isRequired: true },
            ],
            isActive: true,
            companyId: "company_1",
            createdAt: new Date(),
            updatedAt: new Date(),
        },
        {
            id: "wf_3",
            name: "High Risk Contracts",
            type: "sequential",
            trigger: "risk_level",
            triggerValue: "high",
            approvers: [
                { order: 1, approverRole: "legal", isRequired: true },
                { order: 2, approverRole: "admin", isRequired: true },
            ],
            isActive: false,
            companyId: "company_1",
            createdAt: new Date(),
            updatedAt: new Date(),
        },
    ]);

    const fetchInvites = useCallback(async (cid: string) => {
        const res = await fetch(`/api/team/invite?companyId=${cid}`, { credentials: "include" });
        const data = await res.json();
        if (data.success) {
            setPendingInvitations(
                data.data.map((inv: { id: string; email: string; role: TeamRole; invitedAt: string; expiresAt: string }) => ({
                    id: inv.id,
                    email: inv.email,
                    role: inv.role,
                    invitedAt: new Date(inv.invitedAt),
                    expiresAt: new Date(inv.expiresAt),
                }))
            );
        }
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch("/api/companies", { credentials: "include" });
                const data = await res.json();
                const firstCompany = data?.data?.data?.[0];
                if (firstCompany) {
                    setCompanyId(firstCompany.id);
                    await fetchInvites(firstCompany.id);
                }
            } finally {
                setLoadingCompany(false);
            }
        })();
    }, [fetchInvites]);

    const handleInvite = async (emails: string[], role: TeamRole, message?: string) => {
        if (!companyId) {
            throw new Error("Create a company before inviting teammates");
        }

        const res = await fetch("/api/team/invite", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ companyId, emails, role, message }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.error || "Failed to send invitations");
        }

        await fetchInvites(companyId);
    };

    const handleEditMember = (member: TeamMember) => {
        setSelectedMember(member);
        setEditForm({
            name: member.name,
            email: member.email,
            role: member.role,
            designation: member.designation || "",
        });
        setShowEditModal(true);
    };

    const handleSaveEdit = () => {
        if (!selectedMember) return;

        setTeam(team.map(m =>
            m.id === selectedMember.id
                ? { ...m, name: editForm.name, role: editForm.role, designation: editForm.designation }
                : m
        ));
        setShowEditModal(false);
        setSelectedMember(null);
    };

    const handleRemoveMember = (member: TeamMember) => {
        setSelectedMember(member);
        setShowRemoveConfirm(true);
    };

    const confirmRemoveMember = () => {
        if (!selectedMember) return;
        setTeam(team.filter(m => m.id !== selectedMember.id));
        setShowRemoveConfirm(false);
        setSelectedMember(null);
    };

    const handleResendInvite = async (invitation: PendingInvitation) => {
        try {
            const res = await fetch(`/api/team/invite/${invitation.id}`, {
                method: "PATCH",
                credentials: "include",
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to resend invitation");
            }
            toast.success(`Invitation resent to ${invitation.email}`);
            if (companyId) await fetchInvites(companyId);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to resend invitation");
        }
    };

    const handleCancelInvite = async (invitationId: string) => {
        try {
            const res = await fetch(`/api/team/invite/${invitationId}`, {
                method: "DELETE",
                credentials: "include",
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to cancel invitation");
            }
            setPendingInvitations(pendingInvitations.filter(i => i.id !== invitationId));
            toast.success("Invitation cancelled");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to cancel invitation");
        }
    };

    const handleCreateWorkflow = (workflow: Omit<ApprovalWorkflowType, "id" | "createdAt" | "updatedAt">) => {
        const newWorkflow: ApprovalWorkflowType = {
            ...workflow,
            id: `wf_${Date.now()}`,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        setWorkflows([...workflows, newWorkflow]);
    };

    const handleUpdateWorkflow = (id: string, updates: Partial<ApprovalWorkflowType>) => {
        setWorkflows(workflows.map(w => w.id === id ? { ...w, ...updates, updatedAt: new Date() } : w));
    };

    const handleDeleteWorkflow = (id: string) => {
        setWorkflows(workflows.filter(w => w.id !== id));
    };

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).format(date);
    };

    // Captured once per mount rather than re-read on every render, so this stays
    // a pure function of component state (avoids SSR/client hydration drift).
    const now = useMemo(() => Date.now(), []);

    const getDaysUntilExpiry = (date: Date) => {
        const days = Math.ceil((date.getTime() - now) / (1000 * 60 * 60 * 24));
        return days;
    };

    return (
        <div className="p-6 space-y-6">
            {/* Page Header */}
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-xl font-semibold text-foreground">Team Settings</h1>
                        <p className="text-sm text-muted-foreground">Manage team members, roles, and approval workflows</p>
                    </div>
                </div>
                <Button size="sm" onClick={() => setShowInviteModal(true)} disabled={loadingCompany || !companyId}>
                    <UserPlus className="w-4 h-4 mr-1.5" />
                    Invite Member
                </Button>
            </div>

            {!loadingCompany && !companyId && (
                <div className="flex items-center gap-2 p-3 rounded-lg border border-amber-500/20 bg-amber-500/5 text-sm text-amber-700">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Set up your company before inviting teammates.</span>
                </div>
            )}

            {/* Tabs */}
            <Tabs defaultValue="members" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="members" className="gap-2">
                        <Users className="h-4 w-4" />
                        Team Members
                    </TabsTrigger>
                    <TabsTrigger value="permissions" className="gap-2">
                        <Shield className="h-4 w-4" />
                        Permissions
                    </TabsTrigger>
                    <TabsTrigger value="workflows" className="gap-2">
                        <Workflow className="h-4 w-4" />
                        Approval Workflows
                    </TabsTrigger>
                </TabsList>

                {/* Team Members Tab */}
                <TabsContent value="members" className="space-y-6">
                    {/* Team Members List */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Users className="w-4 h-4 text-muted-foreground" />
                                    Team Members ({team.length})
                                </CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {team.map((member) => (
                                    <div
                                        key={member.id}
                                        className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/40 transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Avatar size="default">
                                                {member.avatar && <AvatarImage src={member.avatar} alt={member.name} />}
                                                <AvatarFallback>
                                                    {getInitials(member.name)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-medium text-foreground">{member.name}</p>
                                                    {member.role === "admin" && (
                                                        <Badge variant="default" className="text-xs">Admin</Badge>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {member.email}
                                                    {member.designation && ` · ${member.designation}`}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant="secondary"
                                                className={cn("text-xs", ROLE_LABELS[member.role].bgColor, ROLE_LABELS[member.role].color)}
                                            >
                                                {ROLE_LABELS[member.role].label}
                                            </Badge>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    onClick={() => handleEditMember(member)}
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    onClick={() => handleRemoveMember(member)}
                                                >
                                                    <Trash2 className="w-4 h-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pending Invitations */}
                    {pendingInvitations.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-muted-foreground" />
                                    Pending Invitations ({pendingInvitations.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {pendingInvitations.map((invitation) => (
                                        <div
                                            key={invitation.id}
                                            className="flex items-center justify-between p-3 rounded-lg border border-dashed border-border bg-muted/30"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                                                    <Mail className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-foreground">{invitation.email}</p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <Badge
                                                            variant="secondary"
                                                            className={cn("text-xs", ROLE_LABELS[invitation.role].bgColor, ROLE_LABELS[invitation.role].color)}
                                                        >
                                                            {ROLE_LABELS[invitation.role].label}
                                                        </Badge>
                                                        <span className="text-xs text-muted-foreground">
                                                            Invited {formatDate(invitation.invitedAt)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                    <Clock className="w-3 h-3" />
                                                    <span>
                                                        Expires in {getDaysUntilExpiry(invitation.expiresAt)} days
                                                    </span>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleResendInvite(invitation)}
                                                >
                                                    Resend
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    onClick={() => handleCancelInvite(invitation.id)}
                                                >
                                                    <X className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>

                {/* Permissions Tab */}
                <TabsContent value="permissions">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Table className="w-4 h-4 text-muted-foreground" />
                                Role Permission Matrix
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <PermissionMatrix showHeader={false} />
                        </CardContent>
                    </Card>

                    {/* Role Descriptions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Shield className="w-4 h-4 text-muted-foreground" />
                                Role Descriptions
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div className="p-4 rounded-lg border border-border">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge variant="secondary" className="bg-red-500/10 text-red-600">Admin</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Full access to all features including team management, billing, and company settings.
                                    </p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge variant="secondary" className="bg-blue-500/10 text-blue-600">Legal</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Manage contracts, review documents, and handle compliance tasks.
                                    </p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge variant="secondary" className="bg-green-500/10 text-green-600">Finance</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Access financial documents, billing, and payment-related features.
                                    </p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge variant="secondary" className="bg-orange-500/10 text-orange-600">Operations</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Manage day-to-day operations, documents, and workflow settings.
                                    </p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge variant="secondary" className="bg-gray-500/10 text-gray-600">Viewer</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Read-only access to contracts and documents. Cannot make changes.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Approval Workflows Tab */}
                <TabsContent value="workflows">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Workflow className="w-4 h-4 text-muted-foreground" />
                                Approval Workflows
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ApprovalWorkflowEditor
                                workflows={workflows}
                                onCreate={handleCreateWorkflow}
                                onUpdate={handleUpdateWorkflow}
                                onDelete={handleDeleteWorkflow}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Invite Modal */}
            <InviteModal
                open={showInviteModal}
                onOpenChange={setShowInviteModal}
                onInvite={handleInvite}
            />

            {/* Edit Member Modal */}
            <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Team Member</DialogTitle>
                        <DialogDescription>
                            Update member information and permissions.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Name</label>
                            <Input
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Email</label>
                            <Input
                                type="email"
                                value={editForm.email}
                                disabled
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Designation</label>
                            <Input
                                placeholder="e.g., Senior Engineer"
                                value={editForm.designation}
                                onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Role</label>
                            <Select
                                value={editForm.role}
                                onValueChange={(value) => setEditForm({ ...editForm, role: value as TeamRole })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="legal">Legal</SelectItem>
                                    <SelectItem value="finance">Finance</SelectItem>
                                    <SelectItem value="operations">Operations</SelectItem>
                                    <SelectItem value="viewer">Viewer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowEditModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSaveEdit}>
                            <Check className="w-4 h-4 mr-1.5" />
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Remove Member Confirmation */}
            <Dialog open={showRemoveConfirm} onOpenChange={setShowRemoveConfirm}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Remove Team Member</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to remove {selectedMember?.name} from the team? They will lose access to all company data.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                        <div className="flex items-center gap-2 text-destructive">
                            <AlertCircle className="w-4 h-4" />
                            <p className="text-sm font-medium">This action cannot be undone</p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowRemoveConfirm(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmRemoveMember}>
                            <Trash2 className="w-4 h-4 mr-1.5" />
                            Remove Member
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
