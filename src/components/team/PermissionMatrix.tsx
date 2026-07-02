"use client";

import React from "react";
import { Check, X, Minus, Shield } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TeamRole, PERMISSION_MATRIX, getRolePermissions } from "@/lib/permissions";

interface PermissionMatrixProps {
    showHeader?: boolean;
    highlightedRole?: TeamRole;
}

export function PermissionMatrix({ showHeader = true, highlightedRole }: PermissionMatrixProps) {
    const roles: TeamRole[] = ["admin", "legal", "finance", "operations", "viewer"];

    const resourceGroups = [
        {
            title: "Contracts",
            resources: [
                { key: "contracts.create", label: "Create Contract" },
                { key: "contracts.read", label: "View Contracts" },
                { key: "contracts.update", label: "Edit Contract" },
                { key: "contracts.delete", label: "Delete Contract" },
                { key: "contracts.approve", label: "Approve Contract" },
            ],
        },
        {
            title: "Compliance",
            resources: [
                { key: "compliance.create", label: "Create Compliance Task" },
                { key: "compliance.read", label: "View Compliance" },
                { key: "compliance.update", label: "Update Compliance" },
                { key: "compliance.delete", label: "Delete Compliance" },
                { key: "compliance.approve", label: "Approve Compliance" },
            ],
        },
        {
            title: "Documents",
            resources: [
                { key: "documents.create", label: "Upload Documents" },
                { key: "documents.read", label: "View Documents" },
                { key: "documents.update", label: "Edit Documents" },
                { key: "documents.delete", label: "Delete Documents" },
            ],
        },
        {
            title: "Team",
            resources: [
                { key: "team.create", label: "Invite Members" },
                { key: "team.read", label: "View Team" },
                { key: "team.update", label: "Edit Member Roles" },
                { key: "team.delete", label: "Remove Members" },
            ],
        },
        {
            title: "Billing",
            resources: [
                { key: "billing.create", label: "Create Invoices" },
                { key: "billing.read", label: "View Billing" },
                { key: "billing.update", label: "Update Billing" },
                { key: "billing.delete", label: "Delete Billing" },
            ],
        },
        {
            title: "Settings",
            resources: [
                { key: "settings.read", label: "View Settings" },
                { key: "settings.update", label: "Update Settings" },
                { key: "settings.delete", label: "Delete Settings" },
            ],
        },
        {
            title: "Signatures",
            resources: [
                { key: "signatures.create", label: "Send for Signature" },
                { key: "signatures.read", label: "View Signatures" },
                { key: "signatures.update", label: "Modify Signature Requests" },
                { key: "signatures.delete", label: "Cancel Signature Requests" },
            ],
        },
        {
            title: "Reports",
            resources: [
                { key: "reports.create", label: "Create Reports" },
                { key: "reports.read", label: "View Reports" },
                { key: "reports.update", label: "Edit Reports" },
                { key: "reports.delete", label: "Delete Reports" },
            ],
        },
    ];

    // Get permission value for a resource and role
    const getPermission = (resourceKey: string, role: TeamRole): boolean | null => {
        const rolePerms = getRolePermissions(role);
        const [resource, action] = resourceKey.split(".");
        const perm = rolePerms.permissions.find((p) => p.resource === resource);
        if (!perm) return null;

        switch (action) {
            case "create": return perm.actions.create ?? null;
            case "read": return perm.actions.read ?? null;
            case "update": return perm.actions.update ?? null;
            case "delete": return perm.actions.delete ?? null;
            case "approve": return perm.actions.approve ?? null;
            default: return null;
        }
    };

    return (
        <div className="permission-matrix">
            {showHeader && (
                <div className="flex items-center gap-2 mb-4">
                    <Shield className="h-5 w-5" />
                    <h3 className="font-semibold">Permission Matrix</h3>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b">
                            <th className="text-left p-3 font-semibold bg-muted/50 sticky left-0 z-10 min-w-[200px]">
                                Permission
                            </th>
                            {roles.map((role) => (
                                <th
                                    key={role}
                                    className={`text-center p-3 font-semibold min-w-[100px] ${highlightedRole === role ? "bg-primary/10" : "bg-muted/50"
                                        }`}
                                >
                                    <div className="flex flex-col items-center gap-1">
                                        <span className="capitalize">{role}</span>
                                        {role === "admin" && (
                                            <Badge variant="outline" className="text-xs">
                                                Owner
                                            </Badge>
                                        )}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {resourceGroups.map((group) => (
                            <React.Fragment key={group.title}>
                                <tr className="bg-muted/30">
                                    <td colSpan={roles.length + 1} className="p-2 font-semibold text-sm">
                                        {group.title}
                                    </td>
                                </tr>
                                {group.resources.map((resource) => (
                                    <tr key={resource.key} className="border-b hover:bg-muted/50">
                                        <td className="p-3 pl-6 sticky left-0 bg-background">
                                            {resource.label}
                                        </td>
                                        {roles.map((role) => {
                                            const permission = getPermission(resource.key, role);
                                            return (
                                                <td
                                                    key={role}
                                                    className={`text-center p-3 ${highlightedRole === role ? "bg-primary/5" : ""
                                                        }`}
                                                >
                                                    {permission === true ? (
                                                        <Check className="h-5 w-5 text-green-600 mx-auto" />
                                                    ) : permission === false ? (
                                                        <Minus className="h-5 w-5 text-red-400 mx-auto opacity-50" />
                                                    ) : (
                                                        <X className="h-5 w-5 text-muted-foreground mx-auto opacity-30" />
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 mt-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-600" />
                    <span>Allowed</span>
                </div>
                <div className="flex items-center gap-2">
                    <Minus className="h-4 w-4 text-red-400 opacity-50" />
                    <span>Not Allowed</span>
                </div>
                <div className="flex items-center gap-2">
                    <X className="h-4 w-4 text-muted-foreground opacity-30" />
                    <span>Not Applicable</span>
                </div>
            </div>
        </div>
    );
}
