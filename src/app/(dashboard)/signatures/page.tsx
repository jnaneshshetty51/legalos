"use client";

import React, { useState } from "react";
import {
    PenTool, Clock, CheckCircle, AlertCircle, XCircle, Plus, Send,
    FileText, Users, Eye, MoreVertical, Bell, BellOff, Calendar,
    ChevronRight, Filter, Search, Download, RefreshCw, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { SignatureFlow } from "@/components/signatures/SignatureFlow";
import { SignerCard } from "@/components/signatures/SignerCard";

type SignatureStatus = "pending" | "signed" | "expired" | "declined" | "waiting_you";

interface SignatureRequest {
    id: string;
    contractName: string;
    status: SignatureStatus;
    signers: {
        id: string;
        name: string;
        email: string;
        role: string;
        signedAt?: Date;
        status: "pending" | "signed" | "declined" | "expired";
    }[];
    requestedAt: Date;
    expiresAt?: Date;
    message?: string;
}

const MOCK_SIGNATURES: SignatureRequest[] = [
    {
        id: "sig_1",
        contractName: "NDA - TechCorp India Pvt Ltd",
        status: "pending",
        signers: [
            { id: "s1", name: "Rajesh Kumar", email: "rajesh@techcorp.in", role: "Authorized Signatory", status: "signed", signedAt: new Date("2024-03-15") },
            { id: "s2", name: "Priya Sharma", email: "priya@legalcorp.com", role: "Legal Head", status: "pending" },
            { id: "s3", name: "Amit Patel", email: "amit@techcorp.in", role: "Director", status: "pending" },
        ],
        requestedAt: new Date("2024-03-10"),
        expiresAt: new Date("2024-04-10"),
        message: "Please review and sign the NDA at your earliest convenience.",
    },
    {
        id: "sig_2",
        contractName: "Service Agreement - CloudServe",
        status: "waiting_you",
        signers: [
            { id: "s4", name: "You", email: "you@company.com", role: "Admin", status: "pending" },
            { id: "s5", name: "Vikram Singh", email: "vikram@cloudserve.io", role: "CEO", status: "signed", signedAt: new Date("2024-03-14") },
        ],
        requestedAt: new Date("2024-03-12"),
        expiresAt: new Date("2024-04-12"),
        message: "Your signature is required to finalize this agreement.",
    },
    {
        id: "sig_3",
        contractName: "Employment Contract - Senior Developer",
        status: "pending",
        signers: [
            { id: "s6", name: "Sneha Gupta", email: "sneha.g@company.com", role: "HR Manager", status: "signed", signedAt: new Date("2024-03-08") },
            { id: "s7", name: "Rahul Verma", email: "rahul@company.com", role: "CEO", status: "signed", signedAt: new Date("2024-03-09") },
            { id: "s8", name: "New Hire", email: "newdev@email.com", role: "Employee", status: "pending" },
        ],
        requestedAt: new Date("2024-03-07"),
        expiresAt: new Date("2024-03-30"),
    },
    {
        id: "sig_4",
        contractName: "Vendor Agreement - Logistics Partner",
        status: "expired",
        signers: [
            { id: "s9", name: "Operations Head", email: "ops@company.com", role: "Operations", status: "signed", signedAt: new Date("2024-02-20") },
            { id: "s10", name: "Finance Director", email: "finance@company.com", role: "Finance", status: "expired" },
        ],
        requestedAt: new Date("2024-02-15"),
        expiresAt: new Date("2024-03-15"),
    },
    {
        id: "sig_5",
        contractName: "Consulting Agreement - Tax Advisory",
        status: "signed",
        signers: [
            { id: "s11", name: "CA Ramesh Patel", email: "ramesh@taxconsult.in", role: "Consultant", status: "signed", signedAt: new Date("2024-03-01") },
            { id: "s12", name: "Finance Head", email: "finance@company.com", role: "Finance", status: "signed", signedAt: new Date("2024-03-02") },
        ],
        requestedAt: new Date("2024-02-25"),
        message: "Please sign the consulting agreement for tax advisory services.",
    },
];

export default function SignaturesPage() {
    const [activeTab, setActiveTab] = useState<"pending" | "completed" | "all">("pending");
    const [searchQuery, setSearchQuery] = useState("");
    const [showSignatureFlow, setShowSignatureFlow] = useState(false);
    const [selectedSignature, setSelectedSignature] = useState<SignatureRequest | null>(null);
    const [showSignerDetails, setShowSignerDetails] = useState(false);

    const filteredSignatures = MOCK_SIGNATURES.filter((sig) => {
        if (activeTab === "pending") {
            return sig.status === "pending" || sig.status === "waiting_you";
        }
        if (activeTab === "completed") {
            return sig.status === "signed";
        }
        return true;
    }).filter((sig) =>
        sig.contractName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getStatusBadge = (status: SignatureStatus) => {
        switch (status) {
            case "pending":
                return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Awaiting Signatures</Badge>;
            case "waiting_you":
                return <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">Waiting for You</Badge>;
            case "signed":
                return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">Completed</Badge>;
            case "expired":
                return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">Expired</Badge>;
            case "declined":
                return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">Declined</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getSignerProgress = (signers: SignatureRequest["signers"]) => {
        const signed = signers.filter((s) => s.status === "signed").length;
        return `${signed}/${signers.length} signed`;
    };

    const handleSendReminder = (signatureId: string) => {
        console.log("Send reminder for:", signatureId);
    };

    const handleCancelRequest = (signatureId: string) => {
        console.log("Cancel request:", signatureId);
    };

    return (
        <div className="signatures-page p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">E-Signatures</h1>
                    <p className="text-muted-foreground">Manage document signatures and track status</p>
                </div>
                <Button onClick={() => setShowSignatureFlow(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Send for Signature
                </Button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-4 gap-4">
                <Card className="p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-yellow-500/10 rounded-lg">
                            <Clock className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">
                                {MOCK_SIGNATURES.filter((s) => s.status === "pending" || s.status === "waiting_you").length}
                            </p>
                            <p className="text-sm text-muted-foreground">Pending</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <PenTool className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">
                                {MOCK_SIGNATURES.filter((s) => s.status === "waiting_you").length}
                            </p>
                            <p className="text-sm text-muted-foreground">Waiting for You</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-500/10 rounded-lg">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">
                                {MOCK_SIGNATURES.filter((s) => s.status === "signed").length}
                            </p>
                            <p className="text-sm text-muted-foreground">Completed</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-500/10 rounded-lg">
                            <AlertCircle className="h-5 w-5 text-red-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">
                                {MOCK_SIGNATURES.filter((s) => s.status === "expired").length}
                            </p>
                            <p className="text-sm text-muted-foreground">Expired</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Tabs and Filters */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 border rounded-md p-1">
                    <Button
                        variant={activeTab === "pending" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setActiveTab("pending")}
                    >
                        Pending
                    </Button>
                    <Button
                        variant={activeTab === "completed" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setActiveTab("completed")}
                    >
                        Completed
                    </Button>
                    <Button
                        variant={activeTab === "all" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setActiveTab("all")}
                    >
                        All
                    </Button>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search contracts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 w-64"
                        />
                    </div>
                    <Button variant="outline" size="sm">
                        <Filter className="h-4 w-4 mr-2" />
                        Filter
                    </Button>
                </div>
            </div>

            {/* Signature List */}
            <div className="space-y-3">
                {filteredSignatures.length === 0 ? (
                    <Card className="p-8 text-center">
                        <PenTool className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-semibold mb-2">No signatures found</h3>
                        <p className="text-muted-foreground mb-4">
                            {activeTab === "pending"
                                ? "No pending signature requests"
                                : activeTab === "completed"
                                    ? "No completed signatures yet"
                                    : "No signature requests yet"}
                        </p>
                        <Button onClick={() => setShowSignatureFlow(true)}>
                            <Plus className="h-4 w-4 mr-2" />
                            Send for Signature
                        </Button>
                    </Card>
                ) : (
                    filteredSignatures.map((signature) => (
                        <Card key={signature.id} className="p-4 hover:bg-muted/50 transition-colors">
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-muted rounded-lg">
                                        <FileText className="h-5 w-5 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">{signature.contractName}</h3>
                                        <div className="flex items-center gap-3 mt-1">
                                            {getStatusBadge(signature.status)}
                                            <span className="text-sm text-muted-foreground">
                                                {getSignerProgress(signature.signers)}
                                            </span>
                                            {signature.expiresAt && signature.status !== "signed" && (
                                                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                                    <Calendar className="h-3 w-3" />
                                                    Expires {new Date(signature.expiresAt).toLocaleDateString("en-IN")}
                                                </span>
                                            )}
                                        </div>
                                        {signature.message && (
                                            <p className="text-sm text-muted-foreground mt-2 max-w-lg">
                                                &quot;{signature.message}&quot;
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setSelectedSignature(signature);
                                            setShowSignerDetails(true);
                                        }}
                                    >
                                        <Eye className="h-4 w-4 mr-1" />
                                        View
                                    </Button>
                                    {signature.status === "waiting_you" && (
                                        <Button size="sm">
                                            <PenTool className="h-4 w-4 mr-1" />
                                            Sign Now
                                        </Button>
                                    )}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger
                                            render={
                                                <Button variant="ghost" size="sm">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            }
                                        />
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => handleSendReminder(signature.id)}>
                                                <Bell className="h-4 w-4 mr-2" />
                                                Send Reminder
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleCancelRequest(signature.id)}>
                                                <XCircle className="h-4 w-4 mr-2" />
                                                Cancel Request
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Download className="h-4 w-4 mr-2" />
                                                Download PDF
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>

                            {/* Signers Preview */}
                            <div className="mt-4 flex items-center gap-2">
                                <Users className="h-4 w-4 text-muted-foreground" />
                                <div className="flex -space-x-2">
                                    {signature.signers.map((signer) => (
                                        <div
                                            key={signer.id}
                                            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-medium ${signer.status === "signed"
                                                    ? "bg-green-500 border-green-500 text-white"
                                                    : signer.status === "declined"
                                                        ? "bg-red-500 border-red-500 text-white"
                                                        : "bg-muted border-muted-foreground/20"
                                                }`}
                                            title={`${signer.name} - ${signer.status}`}
                                        >
                                            {signer.name.charAt(0)}
                                        </div>
                                    ))}
                                </div>
                                <span className="text-sm text-muted-foreground ml-2">
                                    {signature.signers.map((s) => s.name).join(", ")}
                                </span>
                                <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
                            </div>
                        </Card>
                    ))
                )}
            </div>

            {/* Signature Flow Modal */}
            <Dialog open={showSignatureFlow} onOpenChange={setShowSignatureFlow}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Send for Signature</DialogTitle>
                    </DialogHeader>
                    <SignatureFlow onComplete={() => setShowSignatureFlow(false)} />
                </DialogContent>
            </Dialog>

            {/* Signer Details Modal */}
            <Dialog open={showSignerDetails} onOpenChange={setShowSignerDetails}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Signature Request Details</DialogTitle>
                    </DialogHeader>
                    {selectedSignature && (
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-semibold text-lg">{selectedSignature.contractName}</h3>
                                <p className="text-muted-foreground text-sm mt-1">
                                    Requested on {new Date(selectedSignature.requestedAt).toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </p>
                            </div>

                            <div>
                                <h4 className="font-medium mb-3">Signers</h4>
                                <div className="space-y-3">
                                    {selectedSignature.signers.map((signer) => (
                                        <SignerCard
                                            key={signer.id}
                                            signer={signer}
                                            onSendReminder={() => handleSendReminder(selectedSignature.id)}
                                        />
                                    ))}
                                </div>
                            </div>

                            {selectedSignature.message && (
                                <div>
                                    <h4 className="font-medium mb-2">Message</h4>
                                    <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                                        {selectedSignature.message}
                                    </p>
                                </div>
                            )}

                            <div className="flex justify-between items-center pt-4 border-t">
                                <div className="text-sm text-muted-foreground">
                                    {selectedSignature.expiresAt && (
                                        <span>
                                            Expires: {new Date(selectedSignature.expiresAt).toLocaleDateString("en-IN")}
                                        </span>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    {selectedSignature.status === "pending" && (
                                        <>
                                            <Button variant="outline" onClick={() => handleSendReminder(selectedSignature.id)}>
                                                <Bell className="h-4 w-4 mr-2" />
                                                Remind All
                                            </Button>
                                            <Button variant="destructive" onClick={() => handleCancelRequest(selectedSignature.id)}>
                                                Cancel Request
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
