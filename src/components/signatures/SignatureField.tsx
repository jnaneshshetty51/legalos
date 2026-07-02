"use client";

import React from "react";
import { X, GripVertical, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface Signer {
    id: string;
    name: string;
    email: string;
    role: string;
    order: number;
    required: boolean;
}

interface SignatureFieldItem {
    id: string;
    type: "signature" | "initials" | "date" | "name" | "title" | "company" | "text";
    signerId: string;
    page: number;
    x: number;
    y: number;
    required: boolean;
}

interface SignatureFieldProps {
    field: SignatureFieldItem;
    signers: Signer[];
    onUpdate: (updates: Partial<SignatureFieldItem>) => void;
    onRemove: () => void;
}

const FIELD_COLORS: Record<SignatureFieldItem["type"], string> = {
    signature: "bg-purple-500/20 border-purple-500",
    initials: "bg-blue-500/20 border-blue-500",
    date: "bg-green-500/20 border-green-500",
    name: "bg-orange-500/20 border-orange-500",
    title: "bg-pink-500/20 border-pink-500",
    company: "bg-cyan-500/20 border-cyan-500",
    text: "bg-gray-500/20 border-gray-500",
};

const FIELD_LABELS: Record<SignatureFieldItem["type"], string> = {
    signature: "Signature",
    initials: "Initials",
    date: "Date",
    name: "Full Name",
    title: "Title",
    company: "Company",
    text: "Text",
};

export function SignatureField({ field, signers, onUpdate, onRemove }: SignatureFieldProps) {
    const assignedSigner = signers.find((s) => s.id === field.signerId);

    return (
        <div
            className={`absolute flex items-center gap-2 px-3 py-2 rounded-lg border-2 ${FIELD_COLORS[field.type]} cursor-move`}
            style={{
                left: field.x,
                top: field.y,
                minWidth: 150,
            }}
        >
            <GripVertical className="h-4 w-4 text-muted-foreground cursor-move flex-shrink-0" />

            <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{FIELD_LABELS[field.type]}</p>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {assignedSigner?.name || "Assign signer"}
                            </button>
                        }
                    />
                    <DropdownMenuContent>
                        {signers.map((signer) => (
                            <DropdownMenuItem
                                key={signer.id}
                                onClick={() => onUpdate({ signerId: signer.id })}
                                className={signer.id === field.signerId ? "bg-muted" : ""}
                            >
                                <div className="flex flex-col">
                                    <span>{signer.name || "Unnamed"}</span>
                                    <span className="text-xs text-muted-foreground">{signer.email}</span>
                                </div>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove();
                }}
                className="flex-shrink-0 hover:bg-muted rounded p-0.5"
            >
                <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
            </button>
        </div>
    );
}
