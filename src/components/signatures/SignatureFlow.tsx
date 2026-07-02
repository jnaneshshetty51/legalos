"use client";

import React, { useState } from "react";
import {
    FileText, Users, PenTool, MessageSquare, Settings, ChevronRight, ChevronLeft,
    Plus, X, GripVertical, Mail, User, Shield, Clock, Calendar, Bell,
    Type, Image, Check, AlertCircle, Send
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
import { SignatureField } from "./SignatureField";

type Step = "document" | "signers" | "fields" | "message" | "settings";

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

interface SignatureFlowProps {
    onComplete: () => void;
    contractId?: string;
}

export function SignatureFlow({ onComplete, contractId }: SignatureFlowProps) {
    const [currentStep, setCurrentStep] = useState<Step>("document");
    const [documentUrl, setDocumentUrl] = useState<string>("");
    const [signers, setSigners] = useState<Signer[]>([
        { id: "1", name: "", email: "", role: "Signatory", order: 1, required: true },
    ]);
    const [fields, setFields] = useState<SignatureFieldItem[]>([]);
    const [message, setMessage] = useState("");
    const [signingOrder, setSigningOrder] = useState<"sequential" | "parallel">("sequential");
    const [reminderDays, setReminderDays] = useState(3);
    const [expirationDays, setExpirationDays] = useState(30);
    const [enableReminders, setEnableReminders] = useState(true);

    const steps: { key: Step; label: string; icon: React.ReactNode }[] = [
        { key: "document", label: "Document", icon: <FileText className="h-4 w-4" /> },
        { key: "signers", label: "Signers", icon: <Users className="h-4 w-4" /> },
        { key: "fields", label: "Fields", icon: <PenTool className="h-4 w-4" /> },
        { key: "message", label: "Message", icon: <MessageSquare className="h-4 w-4" /> },
        { key: "settings", label: "Settings", icon: <Settings className="h-4 w-4" /> },
    ];

    const stepIndex = steps.findIndex((s) => s.key === currentStep);

    const addSigner = () => {
        const newSigner: Signer = {
            id: `signer_${Date.now()}`,
            name: "",
            email: "",
            role: "Signatory",
            order: signers.length + 1,
            required: true,
        };
        setSigners([...signers, newSigner]);
    };

    const removeSigner = (id: string) => {
        if (signers.length > 1) {
            setSigners(signers.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i + 1 })));
        }
    };

    const updateSigner = (id: string, updates: Partial<Signer>) => {
        setSigners(signers.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    };

    const moveSigner = (fromIndex: number, toIndex: number) => {
        const newSigners = [...signers];
        const [removed] = newSigners.splice(fromIndex, 1);
        newSigners.splice(toIndex, 0, removed);
        setSigners(newSigners.map((s, i) => ({ ...s, order: i + 1 })));
    };

    const addField = (type: SignatureFieldItem["type"]) => {
        const newField: SignatureFieldItem = {
            id: `field_${Date.now()}`,
            type,
            signerId: signers[0]?.id || "",
            page: 1,
            x: 100,
            y: 100 + fields.length * 30,
            required: true,
        };
        setFields([...fields, newField]);
    };

    const removeField = (id: string) => {
        setFields(fields.filter((f) => f.id !== id));
    };

    const updateField = (id: string, updates: Partial<SignatureFieldItem>) => {
        setFields(fields.map((f) => (f.id === id ? { ...f, ...updates } : f)));
    };

    const canProceed = () => {
        switch (currentStep) {
            case "document":
                return documentUrl || true; // Allow empty for demo
            case "signers":
                return signers.every((s) => s.email && s.name);
            case "fields":
                return fields.length > 0;
            case "message":
                return true;
            case "settings":
                return true;
            default:
                return false;
        }
    };

    const handleSend = () => {
        console.log("Sending signature request:", {
            documentUrl,
            signers,
            fields,
            message,
            signingOrder,
            reminderDays,
            expirationDays,
            enableReminders,
        });
        onComplete();
    };

    return (
        <div className="signature-flow">
            {/* Progress Steps */}
            <div className="flex items-center justify-between mb-8">
                {steps.map((step, index) => (
                    <React.Fragment key={step.key}>
                        <div className="flex flex-col items-center">
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center ${index <= stepIndex
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-muted-foreground"
                                    }`}
                            >
                                {step.icon}
                            </div>
                            <span className="text-xs mt-1 font-medium">{step.label}</span>
                        </div>
                        {index < steps.length - 1 && (
                            <div
                                className={`flex-1 h-0.5 mx-2 ${index < stepIndex ? "bg-primary" : "bg-muted"
                                    }`}
                            />
                        )}
                    </React.Fragment>
                ))}
            </div>

            {/* Step Content */}
            <div className="min-h-[400px]">
                {/* Document Step */}
                {currentStep === "document" && (
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold mb-2">Select Document</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                                Choose a contract or document to send for signature
                            </p>
                        </div>

                        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <p className="font-medium">Click to upload or drag and drop</p>
                            <p className="text-sm text-muted-foreground mt-1">
                                PDF, DOCX up to 25MB
                            </p>
                            <Button variant="outline" className="mt-4">
                                Browse Files
                            </Button>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground mb-2">Or select from recent documents:</p>
                            <div className="space-y-2">
                                {["NDA - TechCorp India", "Service Agreement - CloudServe", "Employment Contract Template"].map(
                                    (doc, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted cursor-pointer"
                                        >
                                            <FileText className="h-5 w-5 text-muted-foreground" />
                                            <span className="flex-1">{doc}</span>
                                            <Badge variant="outline">PDF</Badge>
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Signers Step */}
                {currentStep === "signers" && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-semibold">Add Signers</h3>
                                <p className="text-sm text-muted-foreground">
                                    Add people who need to sign this document
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant={signingOrder === "sequential" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setSigningOrder("sequential")}
                                >
                                    Sequential
                                </Button>
                                <Button
                                    variant={signingOrder === "parallel" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setSigningOrder("parallel")}
                                >
                                    Parallel
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {signers.map((signer, index) => (
                                <Card key={signer.id} className="p-4">
                                    <div className="flex items-start gap-4">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-sm font-medium text-muted-foreground">
                                                {signingOrder === "sequential" ? `Signer ${signer.order}` : "Signer"}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-6 w-6 p-0"
                                                    disabled={index === 0}
                                                    onClick={() => moveSigner(index, index - 1)}
                                                >
                                                    <ChevronLeft className="h-3 w-3" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-6 w-6 p-0"
                                                    disabled={index === signers.length - 1}
                                                    onClick={() => moveSigner(index, index + 1)}
                                                >
                                                    <ChevronRight className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="flex-1 grid grid-cols-3 gap-4">
                                            <div>
                                                <label className="text-sm text-muted-foreground">Name</label>
                                                <Input
                                                    value={signer.name}
                                                    onChange={(e) => updateSigner(signer.id, { name: e.target.value })}
                                                    placeholder="Enter name"
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-sm text-muted-foreground">Email</label>
                                                <Input
                                                    type="email"
                                                    value={signer.email}
                                                    onChange={(e) => updateSigner(signer.id, { email: e.target.value })}
                                                    placeholder="Enter email"
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-sm text-muted-foreground">Role / Title</label>
                                                <Input
                                                    value={signer.role}
                                                    onChange={(e) => updateSigner(signer.id, { role: e.target.value })}
                                                    placeholder="e.g., Authorized Signatory"
                                                    className="mt-1"
                                                />
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeSigner(signer.id)}
                                            disabled={signers.length === 1}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        <Button variant="outline" onClick={addSigner}>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Another Signer
                        </Button>
                    </div>
                )}

                {/* Fields Step */}
                {currentStep === "fields" && (
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold">Place Signature Fields</h3>
                            <p className="text-sm text-muted-foreground">
                                Drag and drop fields onto the document, then assign to signers
                            </p>
                        </div>

                        {/* Field Types */}
                        <div className="flex flex-wrap gap-2">
                            {[
                                { type: "signature" as const, icon: <PenTool className="h-4 w-4" />, label: "Signature" },
                                { type: "initials" as const, icon: <Type className="h-4 w-4" />, label: "Initials" },
                                { type: "date" as const, icon: <Calendar className="h-4 w-4" />, label: "Date" },
                                { type: "name" as const, icon: <User className="h-4 w-4" />, label: "Name" },
                                { type: "title" as const, icon: <Shield className="h-4 w-4" />, label: "Title" },
                                { type: "company" as const, icon: <FileText className="h-4 w-4" />, label: "Company" },
                                { type: "text" as const, icon: <Type className="h-4 w-4" />, label: "Text" },
                            ].map(({ type, icon, label }) => (
                                <Button
                                    key={type}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => addField(type)}
                                >
                                    {icon}
                                    <span className="ml-2">{label}</span>
                                </Button>
                            ))}
                        </div>

                        {/* Document Preview with Fields */}
                        <div className="relative border rounded-lg bg-muted/50 min-h-[400px]">
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center text-muted-foreground">
                                    <FileText className="h-16 w-16 mx-auto mb-2 opacity-50" />
                                    <p>Document Preview</p>
                                    <p className="text-sm">Click above to add fields</p>
                                </div>
                            </div>

                            {/* Placed Fields */}
                            {fields.map((field) => (
                                <SignatureField
                                    key={field.id}
                                    field={field}
                                    signers={signers}
                                    onUpdate={(updates) => updateField(field.id, updates)}
                                    onRemove={() => removeField(field.id)}
                                />
                            ))}
                        </div>

                        {fields.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center">
                                No fields placed yet. Click the buttons above to add signature fields.
                            </p>
                        )}
                    </div>
                )}

                {/* Message Step */}
                {currentStep === "message" && (
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold">Add a Message</h3>
                            <p className="text-sm text-muted-foreground">
                                Add a personal message to accompany the signature request
                            </p>
                        </div>

                        <div>
                            <label className="text-sm text-muted-foreground">Message (optional)</label>
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Please review and sign this document at your earliest convenience..."
                                className="w-full mt-1 p-3 rounded-lg border min-h-[150px] resize-y"
                            />
                        </div>

                        <div className="bg-muted/50 rounded-lg p-4">
                            <h4 className="font-medium mb-2">Recipients</h4>
                            <div className="space-y-2">
                                {signers.map((signer) => (
                                    <div key={signer.id} className="flex items-center gap-3 text-sm">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <span>{signer.email || "No email"}</span>
                                        <Badge variant="outline" className="ml-auto">
                                            {signer.role}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Settings Step */}
                {currentStep === "settings" && (
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold">Additional Settings</h3>
                            <p className="text-sm text-muted-foreground">
                                Configure reminders and expiration settings
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-3">
                                    <Bell className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <p className="font-medium">Enable Reminders</p>
                                        <p className="text-sm text-muted-foreground">
                                            Send automatic reminders to signers
                                        </p>
                                    </div>
                                </div>
                                <Checkbox
                                    checked={enableReminders}
                                    onCheckedChange={(checked) => setEnableReminders(checked as boolean)}
                                />
                            </div>

                            {enableReminders && (
                                <div className="pl-12 space-y-2">
                                    <label className="text-sm text-muted-foreground">Remind after</label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="number"
                                            value={reminderDays}
                                            onChange={(e) => setReminderDays(parseInt(e.target.value) || 3)}
                                            className="w-24"
                                            min={1}
                                            max={30}
                                        />
                                        <span className="text-sm text-muted-foreground">days of inactivity</span>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-3">
                                    <Clock className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <p className="font-medium">Expiration</p>
                                        <p className="text-sm text-muted-foreground">
                                            Request expires after this many days
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Input
                                        type="number"
                                        value={expirationDays}
                                        onChange={(e) => setExpirationDays(parseInt(e.target.value) || 30)}
                                        className="w-24"
                                        min={1}
                                        max={365}
                                    />
                                    <span className="text-sm text-muted-foreground">days</span>
                                </div>
                            </div>

                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                                    <div className="text-sm">
                                        <p className="font-medium text-blue-900">Digital Signature Notice</p>
                                        <p className="text-blue-700 mt-1">
                                            As per the Information Technology Act, 2000, electronic signatures
                                            have the same legal validity as handwritten signatures in India.
                                            For GST filings and MCA submissions, Class 2 or Class 3 DSC may be required.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-6 border-t mt-6">
                <Button
                    variant="outline"
                    onClick={() => {
                        const prevStep = steps[stepIndex - 1];
                        if (prevStep) setCurrentStep(prevStep.key);
                    }}
                    disabled={stepIndex === 0}
                >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                </Button>

                <div className="flex items-center gap-2">
                    {steps.map((_, index) => (
                        <div
                            key={index}
                            className={`w-2 h-2 rounded-full ${index <= stepIndex ? "bg-primary" : "bg-muted"
                                }`}
                        />
                    ))}
                </div>

                {currentStep === "settings" ? (
                    <Button onClick={handleSend}>
                        <Send className="h-4 w-4 mr-2" />
                        Send for Signature
                    </Button>
                ) : (
                    <Button
                        onClick={() => {
                            const nextStep = steps[stepIndex + 1];
                            if (nextStep) setCurrentStep(nextStep.key);
                        }}
                        disabled={!canProceed()}
                    >
                        Next
                        <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                )}
            </div>
        </div>
    );
}
