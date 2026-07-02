"use client";

import React, { useState } from "react";
import {
    Plus, X, GripVertical, ChevronDown, ChevronRight, Settings, Trash2,
    Edit3, Check, ArrowRight, Clock, Shield, Zap, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { TeamRole, ApprovalWorkflow as ApprovalWorkflowType, ApprovalStep } from "@/lib/permissions";

interface ApprovalWorkflowProps {
    workflows: ApprovalWorkflowType[];
    onCreate: (workflow: Omit<ApprovalWorkflowType, "id" | "createdAt" | "updatedAt">) => void;
    onUpdate: (id: string, workflow: Partial<ApprovalWorkflowType>) => void;
    onDelete: (id: string) => void;
}

const ROLE_OPTIONS: { role: TeamRole; label: string; color: string }[] = [
    { role: "admin", label: "Admin", color: "bg-red-500/10 text-red-600 border-red-500/20" },
    { role: "legal", label: "Legal", color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
    { role: "finance", label: "Finance", color: "bg-green-500/10 text-green-600 border-green-500/20" },
    { role: "operations", label: "Operations", color: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
];

export function ApprovalWorkflowEditor({ workflows, onCreate, onUpdate, onDelete }: ApprovalWorkflowProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [expandedWorkflow, setExpandedWorkflow] = useState<string | null>(null);

    return (
        <div className="approval-workflow space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-semibold flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        Approval Workflows
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        Define how contracts are approved based on type, value, or risk level
                    </p>
                </div>
                <Button onClick={() => setShowCreateModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Workflow
                </Button>
            </div>

            {workflows.length === 0 ? (
                <Card className="p-8 text-center">
                    <Zap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h4 className="font-semibold mb-2">No Approval Workflows</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                        Set up automatic approval routing based on contract characteristics
                    </p>
                    <Button onClick={() => setShowCreateModal(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Workflow
                    </Button>
                </Card>
            ) : (
                <Accordion
                    value={expandedWorkflow ? [expandedWorkflow] : []}
                    onValueChange={(value) =>
                        setExpandedWorkflow(value.length > 0 ? String(value[0]) : null)
                    }
                    className="space-y-2"
                >
                    {workflows.map((workflow) => (
                        <AccordionItem key={workflow.id} value={workflow.id} className="border rounded-lg">
                            <AccordionTrigger className="px-4 hover:no-underline">
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2">
                                        {workflow.isActive ? (
                                            <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                                                Active
                                            </Badge>
                                        ) : (
                                            <Badge variant="outline">Inactive</Badge>
                                        )}
                                        <span className="font-medium">{workflow.name}</span>
                                    </div>
                                    <Badge variant="outline" className="ml-2">
                                        {workflow.type === "sequential" ? "Sequential" : "Parallel"}
                                    </Badge>
                                    <Badge variant="outline" className="ml-2">
                                        {workflow.approvers.length} approver{workflow.approvers.length !== 1 ? "s" : ""}
                                    </Badge>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="px-4 pb-4 space-y-4">
                                    {/* Workflow Details */}
                                    <div className="grid grid-cols-3 gap-4 text-sm">
                                        <div>
                                            <span className="text-muted-foreground">Trigger:</span>
                                            <p className="font-medium capitalize">{workflow.trigger.replace("_", " ")}</p>
                                            {workflow.triggerValue && (
                                                <p className="text-xs text-muted-foreground">{workflow.triggerValue}</p>
                                            )}
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Approval Type:</span>
                                            <p className="font-medium capitalize">{workflow.type}</p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Status:</span>
                                            <p className="font-medium">{workflow.isActive ? "Active" : "Inactive"}</p>
                                        </div>
                                    </div>

                                    {/* Approvers */}
                                    <div>
                                        <h4 className="text-sm font-medium mb-2">Approvers (in order)</h4>
                                        <div className="space-y-2">
                                            {workflow.approvers.map((step, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                                                >
                                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-medium">
                                                        {index + 1}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <Badge
                                                                variant="outline"
                                                                className={ROLE_OPTIONS.find((r) => r.role === step.approverRole)?.color}
                                                            >
                                                                {step.approverRole}
                                                            </Badge>
                                                            {step.isRequired && (
                                                                <Badge variant="outline" className="text-xs">
                                                                    Required
                                                                </Badge>
                                                            )}
                                                            {!step.isRequired && (
                                                                <Badge variant="outline" className="text-xs bg-muted">
                                                                    Optional
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        {step.approverId && (
                                                            <p className="text-xs text-muted-foreground mt-1">
                                                                Assigned to specific user
                                                            </p>
                                                        )}
                                                    </div>
                                                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex justify-end gap-2 pt-2 border-t">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onUpdate(workflow.id, { isActive: !workflow.isActive })}
                                        >
                                            {workflow.isActive ? "Deactivate" : "Activate"}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onDelete(workflow.id)}
                                            className="text-destructive hover:text-destructive"
                                        >
                                            <Trash2 className="h-4 w-4 mr-1" />
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            )}

            {/* Indian Context Notice */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                        <p className="font-medium text-blue-900">Indian Compliance Note</p>
                        <p className="text-blue-700 mt-1">
                            For contracts above ₹50 lakhs, board resolution may be required.
                            For GCC (Global Capability Centre) agreements, additional legal review may be needed.
                            Configure workflows based on your company&apos;s internal policies and MCA requirements.
                        </p>
                    </div>
                </div>
            </div>

            {/* Create Workflow Modal */}
            <CreateWorkflowModal
                open={showCreateModal}
                onOpenChange={setShowCreateModal}
                onCreate={(workflow) => {
                    onCreate(workflow);
                    setShowCreateModal(false);
                }}
            />
        </div>
    );
}

// Create Workflow Modal
interface CreateWorkflowModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreate: (workflow: Omit<ApprovalWorkflowType, "id" | "createdAt" | "updatedAt">) => void;
}

function CreateWorkflowModal({ open, onOpenChange, onCreate }: CreateWorkflowModalProps) {
    const [name, setName] = useState("");
    const [trigger, setTrigger] = useState<"contract_value" | "contract_type" | "risk_level" | "manual">("contract_value");
    const [triggerValue, setTriggerValue] = useState("");
    const [approvalType, setApprovalType] = useState<"sequential" | "parallel">("sequential");
    const [approvers, setApprovers] = useState<ApprovalStep[]>([
        { order: 1, approverRole: "legal", isRequired: true },
    ]);

    const addApprover = () => {
        setApprovers([
            ...approvers,
            { order: approvers.length + 1, approverRole: "finance", isRequired: true },
        ]);
    };

    const removeApprover = (index: number) => {
        setApprovers(approvers.filter((_, i) => i !== index).map((a, i) => ({ ...a, order: i + 1 })));
    };

    const updateApprover = (index: number, updates: Partial<ApprovalStep>) => {
        setApprovers(approvers.map((a, i) => (i === index ? { ...a, ...updates } : a)));
    };

    const handleCreate = () => {
        if (!name || approvers.length === 0) return;

        onCreate({
            name,
            type: approvalType,
            trigger,
            triggerValue: triggerValue || undefined,
            approvers,
            isActive: true,
            companyId: "company_1",
        });

        // Reset
        setName("");
        setTrigger("contract_value");
        setTriggerValue("");
        setApprovers([{ order: 1, approverRole: "legal", isRequired: true }]);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        Create Approval Workflow
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Workflow Name */}
                    <div>
                        <label className="text-sm font-medium">Workflow Name</label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., High Value Contract Approval"
                            className="mt-1"
                        />
                    </div>

                    {/* Trigger Type */}
                    <div>
                        <label className="text-sm font-medium">Trigger When</label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            {[
                                { value: "contract_value", label: "Contract Value", icon: "₹" },
                                { value: "contract_type", label: "Contract Type", icon: "📄" },
                                { value: "risk_level", label: "Risk Level", icon: "⚠️" },
                                { value: "manual", label: "Always Require", icon: "✓" },
                            ].map((option) => (
                                <label
                                    key={option.value}
                                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${trigger === option.value ? "bg-primary/10 border-primary" : "hover:bg-muted"
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="trigger"
                                        value={option.value}
                                        checked={trigger === option.value}
                                        onChange={() => setTrigger(option.value as typeof trigger)}
                                    />
                                    <span className="text-lg">{option.icon}</span>
                                    <span className="text-sm font-medium">{option.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Trigger Value (if applicable) */}
                    {trigger !== "manual" && (
                        <div>
                            <label className="text-sm font-medium">
                                {trigger === "contract_value"
                                    ? "Value Threshold (₹)"
                                    : trigger === "contract_type"
                                        ? "Contract Types (comma separated)"
                                        : "Risk Level"}
                            </label>
                            {trigger === "contract_value" ? (
                                <Input
                                    type="number"
                                    value={triggerValue}
                                    onChange={(e) => setTriggerValue(e.target.value)}
                                    placeholder="500000"
                                    className="mt-1"
                                />
                            ) : trigger === "contract_type" ? (
                                <Input
                                    value={triggerValue}
                                    onChange={(e) => setTriggerValue(e.target.value)}
                                    placeholder="msa, partnership, saas"
                                    className="mt-1"
                                />
                            ) : (
                                <select
                                    value={triggerValue}
                                    onChange={(e) => setTriggerValue(e.target.value)}
                                    className="w-full mt-1 p-2 border rounded-lg"
                                >
                                    <option value="">Select risk level</option>
                                    <option value="low">Low Risk</option>
                                    <option value="medium">Medium Risk</option>
                                    <option value="high">High Risk</option>
                                </select>
                            )}
                        </div>
                    )}

                    {/* Approval Type */}
                    <div>
                        <label className="text-sm font-medium">Approval Type</label>
                        <div className="flex gap-4 mt-2">
                            <label className={`flex-1 flex items-center gap-2 p-3 rounded-lg border cursor-pointer ${approvalType === "sequential" ? "bg-primary/10 border-primary" : "hover:bg-muted"
                                }`}>
                                <input
                                    type="radio"
                                    name="approvalType"
                                    value="sequential"
                                    checked={approvalType === "sequential"}
                                    onChange={() => setApprovalType("sequential")}
                                />
                                <div>
                                    <p className="font-medium">Sequential</p>
                                    <p className="text-xs text-muted-foreground">One approver at a time</p>
                                </div>
                            </label>
                            <label className={`flex-1 flex items-center gap-2 p-3 rounded-lg border cursor-pointer ${approvalType === "parallel" ? "bg-primary/10 border-primary" : "hover:bg-muted"
                                }`}>
                                <input
                                    type="radio"
                                    name="approvalType"
                                    value="parallel"
                                    checked={approvalType === "parallel"}
                                    onChange={() => setApprovalType("parallel")}
                                />
                                <div>
                                    <p className="font-medium">Parallel</p>
                                    <p className="text-xs text-muted-foreground">All approvers at once</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Approvers */}
                    <div>
                        <label className="text-sm font-medium flex items-center justify-between">
                            <span>Approvers</span>
                            <Button variant="outline" size="sm" onClick={addApprover}>
                                <Plus className="h-3 w-3 mr-1" />
                                Add
                            </Button>
                        </label>
                        <div className="space-y-2 mt-2">
                            {approvers.map((approver, index) => (
                                <div key={index} className="flex items-center gap-2 p-3 border rounded-lg">
                                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                                    <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                                        {approver.order}
                                    </span>
                                    <select
                                        value={approver.approverRole}
                                        onChange={(e) => updateApprover(index, { approverRole: e.target.value as TeamRole })}
                                        className="flex-1 p-2 border rounded text-sm"
                                    >
                                        {ROLE_OPTIONS.map((role) => (
                                            <option key={role.role} value={role.role}>
                                                {role.label}
                                            </option>
                                        ))}
                                    </select>
                                    <label className="flex items-center gap-1 text-sm">
                                        <Checkbox
                                            checked={approver.isRequired}
                                            onCheckedChange={(checked) => updateApprover(index, { isRequired: checked as boolean })}
                                        />
                                        Required
                                    </label>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeApprover(index)}
                                        disabled={approvers.length === 1}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleCreate} disabled={!name || approvers.length === 0}>
                        <Check className="h-4 w-4 mr-2" />
                        Create Workflow
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
