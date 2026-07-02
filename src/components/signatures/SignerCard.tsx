"use client";

import React from "react";
import {
    Check, X, Clock, Mail, Bell, MoreVertical, User, CheckCircle, XCircle, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Signer {
    id: string;
    name: string;
    email: string;
    role: string;
    status: "pending" | "signed" | "declined" | "expired";
    signedAt?: Date;
}

interface SignerCardProps {
    signer: Signer;
    onSendReminder?: () => void;
    showActions?: boolean;
}

export function SignerCard({ signer, onSendReminder, showActions = true }: SignerCardProps) {
    const getStatusIcon = () => {
        switch (signer.status) {
            case "signed":
                return <CheckCircle className="h-5 w-5 text-green-600" />;
            case "declined":
                return <XCircle className="h-5 w-5 text-red-600" />;
            case "expired":
                return <AlertCircle className="h-5 w-5 text-red-600" />;
            case "pending":
            default:
                return <Clock className="h-5 w-5 text-yellow-600" />;
        }
    };

    const getStatusBadge = () => {
        switch (signer.status) {
            case "signed":
                return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Signed</Badge>;
            case "declined":
                return <Badge className="bg-red-500/10 text-red-600 border-red-500/20">Declined</Badge>;
            case "expired":
                return <Badge className="bg-red-500/10 text-red-600 border-red-500/20">Expired</Badge>;
            case "pending":
            default:
                return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Pending</Badge>;
        }
    };

    return (
        <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    {signer.name ? (
                        <span className="text-sm font-medium">{signer.name.charAt(0).toUpperCase()}</span>
                    ) : (
                        <User className="h-5 w-5 text-muted-foreground" />
                    )}
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <p className="font-medium">{signer.name || "Unnamed Signer"}</p>
                        {getStatusBadge()}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-0.5">
                        <Mail className="h-3 w-3" />
                        <span>{signer.email}</span>
                        <span className="mx-1">•</span>
                        <span>{signer.role}</span>
                    </div>
                    {signer.signedAt && signer.status === "signed" && (
                        <p className="text-xs text-green-600 mt-1">
                            Signed on {new Date(signer.signedAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </p>
                    )}
                </div>
            </div>

            {showActions && signer.status === "pending" && (
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={onSendReminder}>
                        <Bell className="h-4 w-4 mr-1" />
                        Remind
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button variant="ghost" size="sm">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            }
                        />
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                                <Mail className="h-4 w-4 mr-2" />
                                Resend Email
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                                <X className="h-4 w-4 mr-2" />
                                Remove Signer
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )}

            {showActions && signer.status === "signed" && (
                <div className="flex items-center gap-2 text-green-600">
                    <Check className="h-4 w-4" />
                    <span className="text-sm font-medium">Completed</span>
                </div>
            )}
        </div>
    );
}
