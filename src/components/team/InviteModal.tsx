"use client";

import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    Mail, X, Shield, Check, Info, AlertCircle, Sparkles, Loader2
} from "lucide-react";
import { TeamRole, ROLE_PERMISSIONS, RolePermissions } from "@/lib/permissions";
import { ROLE_LABELS } from "@/lib/mock-data";
import { toast } from "sonner";

interface InviteModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onInvite: (emails: string[], role: TeamRole, message?: string) => Promise<void>;
}

export function InviteModal({ open, onOpenChange, onInvite }: InviteModalProps) {
    const [emails, setEmails] = useState<string[]>([]);
    const [emailInput, setEmailInput] = useState("");
    const [emailError, setEmailError] = useState<string | null>(null);
    const [selectedRole, setSelectedRole] = useState<TeamRole>("viewer");
    const [personalMessage, setPersonalMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" || e.key === "," || e.key === " ") {
            e.preventDefault();
            addEmails(emailInput);
        } else if (e.key === "Backspace" && !emailInput && emails.length > 0) {
            setEmails(emails.slice(0, -1));
        }
    };

    const handleBlur = () => {
        if (emailInput) {
            addEmails(emailInput);
        }
    };

    const addEmails = (input: string) => {
        const rawEmails = input
            .split(/[\s,;]+/)
            .map(email => email.trim())
            .filter(email => email.length > 0);

        const validEmails: string[] = [];
        let hasInvalid = false;

        rawEmails.forEach(email => {
            if (validateEmail(email)) {
                if (!emails.includes(email) && !validEmails.includes(email)) {
                    validEmails.push(email);
                }
            } else {
                hasInvalid = true;
            }
        });

        if (validEmails.length > 0) {
            setEmails([...emails, ...validEmails]);
            setEmailInput("");
            setEmailError(null);
        }

        if (hasInvalid) {
            setEmailError("One or more email addresses were invalid");
        }
    };

    const removeEmail = (indexToRemove: number) => {
        setEmails(emails.filter((_, index) => index !== indexToRemove));
    };

    const handleSendInvitations = async () => {
        const finalEmails = [...emails];
        
        // If there's leftover text in the input, try to add it
        if (emailInput.trim()) {
            const raw = emailInput.trim();
            if (validateEmail(raw)) {
                if (!finalEmails.includes(raw)) {
                    finalEmails.push(raw);
                }
                setEmailInput("");
            } else {
                setEmailError("Please enter a valid email address or clear the input");
                return;
            }
        }

        if (finalEmails.length === 0) {
            setEmailError("Please add at least one email address");
            return;
        }

        setIsSubmitting(true);

        try {
            await onInvite(finalEmails, selectedRole, personalMessage);
            resetForm();
            onOpenChange(false);
            toast.success(`Successfully sent ${finalEmails.length} invitation${finalEmails.length > 1 ? "s" : ""}`);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to send invitations");
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setEmails([]);
        setEmailInput("");
        setEmailError(null);
        setSelectedRole("viewer");
        setPersonalMessage("");
    };

    const getResourceLabel = (resource: string) => {
        const labels: Record<string, string> = {
            contracts: "Contracts",
            compliance: "Compliance",
            documents: "Document Vault",
            team: "Team Management",
            billing: "Billing & Subscriptions",
            settings: "Company Settings",
            signatures: "E-Signatures",
            reports: "Reports & Audits",
        };
        return labels[resource] || resource;
    };

    const roleConfig = ROLE_PERMISSIONS[selectedRole];
    const roleLabelInfo = ROLE_LABELS[selectedRole];

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) {
                resetForm();
            }
            onOpenChange(isOpen);
        }}>
            <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-4xl p-0 overflow-hidden rounded-xl gap-0 border border-border bg-background">
                <DialogHeader className="p-6 border-b border-border bg-muted/20">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Mail className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-semibold flex items-center gap-2">
                                Invite Team Members
                                <Badge variant="secondary" className="bg-primary/5 text-primary border-primary/10 text-xs font-normal">
                                    RBAC Active
                                </Badge>
                            </DialogTitle>
                            <DialogDescription className="text-xs">
                                Invite colleagues to collaborate on LegalOS with granular role-based permissions.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-border">
                    {/* Left Column: Form Inputs */}
                    <div className="p-6 md:col-span-7 space-y-5">
                        {/* Emails Tag Input */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-medium text-foreground">Email Addresses</label>
                                <span className="text-[10px] text-muted-foreground">Press Enter, Comma, or Space to add</span>
                            </div>
                            <div className="min-h-[90px] w-full p-2.5 rounded-lg border border-input bg-background text-sm flex flex-wrap gap-1.5 items-start focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
                                {emails.map((email, idx) => (
                                    <Badge key={idx} variant="secondary" className="flex items-center gap-1 py-0.5 pl-2 pr-1 rounded-md text-xs bg-muted border border-border text-foreground hover:bg-muted/80">
                                        {email}
                                        <button
                                            type="button"
                                            onClick={() => removeEmail(idx)}
                                            className="rounded-sm hover:bg-muted-foreground/20 p-0.5 text-muted-foreground transition-colors"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </Badge>
                                ))}
                                <input
                                    type="text"
                                    placeholder={emails.length === 0 ? "colleague@company.com" : ""}
                                    value={emailInput}
                                    onChange={(e) => {
                                        setEmailInput(e.target.value);
                                        setEmailError(null);
                                    }}
                                    onKeyDown={handleKeyDown}
                                    onBlur={handleBlur}
                                    className="flex-1 min-w-[150px] outline-none border-none bg-transparent p-0.5 text-sm placeholder:text-muted-foreground"
                                    disabled={isSubmitting}
                                />
                            </div>
                            {emailError && (
                                <div className="flex items-center gap-1.5 text-xs text-destructive mt-1">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    <span>{emailError}</span>
                                </div>
                            )}
                        </div>

                        {/* Role Card Selector */}
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-foreground">Assign Workspace Role</label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {(Object.keys(ROLE_PERMISSIONS) as TeamRole[]).map((role) => {
                                    const isActive = selectedRole === role;
                                    const conf = ROLE_PERMISSIONS[role];
                                    const labelConf = ROLE_LABELS[role];
                                    return (
                                        <button
                                            key={role}
                                            type="button"
                                            onClick={() => setSelectedRole(role)}
                                            className={`p-3 rounded-lg border text-left flex flex-col justify-between h-20 transition-all ${
                                                isActive
                                                    ? "border-primary bg-primary/[0.02] ring-1 ring-primary"
                                                    : "border-border hover:bg-muted/30"
                                            }`}
                                            disabled={isSubmitting}
                                        >
                                            <div className="flex items-center justify-between w-full">
                                                <span className="text-xs font-semibold text-foreground">{conf.label}</span>
                                                {isActive && <Check className="w-3.5 h-3.5 text-primary" />}
                                            </div>
                                            <span className="text-[10px] text-muted-foreground line-clamp-2 leading-tight">
                                                {conf.description}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Optional Message */}
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-foreground">Personalized Message (Optional)</label>
                            <Textarea
                                placeholder="Write a short message to include in the invitation email..."
                                value={personalMessage}
                                onChange={(e) => setPersonalMessage(e.target.value)}
                                className="min-h-[80px] resize-none text-xs rounded-lg placeholder:text-muted-foreground"
                                disabled={isSubmitting}
                            />
                        </div>
                    </div>

                    {/* Right Column: Permission Matrix Preview */}
                    <div className="p-6 md:col-span-5 bg-muted/10 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-muted-foreground" />
                                <h3 className="text-xs font-semibold text-foreground">Live Permission Matrix</h3>
                            </div>

                            {/* Active Role Preview Badge & Description */}
                            <div className="p-3 rounded-lg bg-background border border-border space-y-1.5 shadow-sm">
                                <div className="flex items-center gap-1.5">
                                    <Badge
                                        variant="secondary"
                                        className={`text-[10px] px-2 py-0.5 rounded-full ${roleLabelInfo?.bgColor} ${roleLabelInfo?.color} border-none font-medium`}
                                    >
                                        {roleConfig?.label} Access
                                    </Badge>
                                    <span className="text-[10px] text-muted-foreground">Previewing access level</span>
                                </div>
                                <p className="text-[11px] text-muted-foreground leading-normal">
                                    {roleConfig?.description}
                                </p>
                            </div>

                            {/* Matrix list */}
                            <div className="rounded-lg border border-border bg-background divide-y divide-border overflow-hidden max-h-[220px] overflow-y-auto shadow-sm">
                                {roleConfig?.permissions.map((perm) => {
                                    const label = getResourceLabel(perm.resource);
                                    const canRead = perm.actions.read;
                                    // Summarize write privilege as create / update / delete
                                    const canWrite = perm.actions.create || perm.actions.update || perm.actions.delete;
                                    const canApprove = perm.actions.approve;

                                    return (
                                        <div key={perm.resource} className="p-2 flex items-center justify-between text-xs hover:bg-muted/10 transition-colors">
                                            <span className="font-medium text-foreground pl-1">{label}</span>
                                            <div className="flex items-center gap-2 pr-1">
                                                <Badge
                                                    variant="outline"
                                                    className={`text-[9px] px-1.5 py-0.2 rounded-md ${
                                                        canRead ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 font-medium" : "border-muted bg-muted/10 text-muted-foreground/60 decoration-line-through font-normal"
                                                    }`}
                                                >
                                                    Read
                                                </Badge>
                                                <Badge
                                                    variant="outline"
                                                    className={`text-[9px] px-1.5 py-0.2 rounded-md ${
                                                        canWrite ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 font-medium" : "border-muted bg-muted/10 text-muted-foreground/60 decoration-line-through font-normal"
                                                    }`}
                                                >
                                                    Write
                                                </Badge>
                                                <Badge
                                                    variant="outline"
                                                    className={`text-[9px] px-1.5 py-0.2 rounded-md ${
                                                        canApprove ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 font-medium" : "border-muted bg-muted/10 text-muted-foreground/60 decoration-line-through font-normal"
                                                    }`}
                                                >
                                                    Approve
                                                </Badge>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Security notice */}
                        <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/10 text-[10px] text-amber-600 leading-normal">
                            <Info className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                            <span>
                                Role assignments govern access to Indian MCA company data, GSTIN logs, and e-signatures. Admins can revoke access at any time.
                            </span>
                        </div>
                    </div>
                </div>

                <DialogFooter className="p-4 border-t border-border bg-muted/30">
                    <Button variant="outline" size="sm" onClick={() => {
                        resetForm();
                        onOpenChange(false);
                    }} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button onClick={handleSendInvitations} size="sm" className="bg-primary hover:bg-primary/95 text-primary-foreground min-w-[130px]" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                                Sending...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                                Send Invitation{emails.length > 1 ? "s" : ""}
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
