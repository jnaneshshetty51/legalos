"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CompanyProvider, useCompany } from "@/components/providers/CompanyProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
    Building2,
    Landmark,
    Users,
    MapPin,
    Building,
    Settings,
    Briefcase,
    UserCheck,
    Scale,
    Shield,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    Plus,
    X,
    Upload,
    FileText,
    Loader2,
    Check,
    AlertCircle,
    Trash2,
    Edit,
    Sparkles,
} from "lucide-react";
import {
    WIZARD_STEPS,
    INDIAN_STATES,
    INDUSTRIES,
    COMPANY_TYPE_LABELS,
    ROC_OFFICES,
    COMPLIANCE_TYPES,
    validateIndianId,
    Director,
    Branch,
    Employee,
    LegalContact,
    IndianCompanyType,
    CompanyStatus,
    EmploymentType,
    EmploymentStatus,
    LegalContactType,
    AreaOfPractice,
    ComplianceType,
    NotificationFrequency,
    ReminderDays,
    NotificationChannel,
    DocumentUpload,
    DocumentType,
    CompliancePreferences,
} from "@/lib/company-data";

// Step Icons mapping (using available icons)
const stepIcons: Record<number, React.ReactNode> = {
    1: <Building2 className="size-5" />,
    2: <Landmark className="size-5" />,
    3: <Users className="size-5" />,
    4: <MapPin className="size-5" />,
    5: <Building className="size-5" />,
    6: <Settings className="size-5" />,
    7: <Briefcase className="size-5" />,
    8: <UserCheck className="size-5" />,
    9: <Scale className="size-5" />,
    10: <Shield className="size-5" />,
    11: <CheckCircle className="size-5" />,
};

// Wizard step component
function WizardStep({
    step,
    title,
    description,
    children,
    onNext,
    onPrev,
    isFirst,
    isLast,
    isLoading,
    nextLabel = "Next",
}: {
    step: number;
    title: string;
    description: string;
    children: React.ReactNode;
    onNext?: () => void;
    onPrev?: () => void;
    isFirst?: boolean;
    isLast?: boolean;
    isLoading?: boolean;
    nextLabel?: string;
}) {
    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-2xl mx-auto px-6 py-8">
                    <div className="mb-8">
                        <Badge variant="secondary" className="mb-3">
                            Step {step} of 11
                        </Badge>
                        <h2 className="text-2xl font-heading font-semibold">{title}</h2>
                        <p className="text-muted-foreground mt-1">{description}</p>
                    </div>
                    {children}
                </div>
            </div>
            <div className="border-t bg-background/80 backdrop-blur-sm">
                <div className="max-w-2xl mx-auto px-6 py-4 flex justify-between items-center">
                    <Button
                        variant="outline"
                        onClick={onPrev}
                        disabled={isFirst || isLoading}
                    >
                        <ChevronLeft className="size-4 mr-1" />
                        Back
                    </Button>
                    <Button onClick={onNext} disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="size-4 mr-2 animate-spin" />
                                Saving...
                            </>
                        ) : isLast ? (
                            <>
                                Complete Setup
                                <Check className="size-4 ml-1" />
                            </>
                        ) : (
                            <>
                                {nextLabel}
                                <ChevronRight className="size-4 ml-1" />
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}

// Form field component
function FormField({
    label,
    required,
    error,
    children,
}: {
    label: string;
    required?: boolean;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <Label>
                {label}
                {required && <span className="text-destructive ml-0.5">*</span>}
            </Label>
            {children}
            {error && (
                <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="size-3" />
                    {error}
                </p>
            )}
        </div>
    );
}

// Progress sidebar
function ProgressSidebar({ currentStep }: { currentStep: number }) {
    return (
        <div className="w-72 border-r bg-muted/30 p-6">
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                    <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
                        <Building2 className="size-4 text-primary-foreground" />
                    </div>
                    <span className="font-heading font-semibold">LegalOS</span>
                </div>
                <p className="text-sm text-muted-foreground">Company Setup</p>
            </div>

            <Progress value={(currentStep / 11) * 100} className="mb-6" />

            <nav className="space-y-1">
                {WIZARD_STEPS.map((wizardStep) => {
                    const isActive = wizardStep.id === currentStep;
                    const isCompleted = wizardStep.id < currentStep;

                    return (
                        <div
                            key={wizardStep.id}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive
                                ? "bg-primary/10 text-primary font-medium"
                                : isCompleted
                                    ? "text-foreground"
                                    : "text-muted-foreground"
                                }`}
                        >
                            <div
                                className={`size-6 rounded-full flex items-center justify-center ${isActive
                                    ? "bg-primary text-primary-foreground"
                                    : isCompleted
                                        ? "bg-primary/20 text-primary"
                                        : "bg-muted text-muted-foreground"
                                    }`}
                            >
                                {isCompleted ? (
                                    <Check className="size-3" />
                                ) : (
                                    <span className="text-xs">{wizardStep.id}</span>
                                )}
                            </div>
                            <span className="truncate">{wizardStep.title}</span>
                        </div>
                    );
                })}
            </nav>
        </div>
    );
}

// Step 1: Company Profile
function CompanyProfileStep({ onNext }: { onNext: () => void }) {
    const { company, updateCompanyProfile } = useCompany();
    const [formData, setFormData] = useState({
        legalName: company.legalName || "",
        brandName: company.brandName || "",
        companyType: company.companyType || "private_limited",
        dateOfIncorporation: company.dateOfIncorporation || "",
        companyStatus: company.companyStatus || "active",
        website: company.website || "",
        email: company.email || "",
        phone: company.phone || "",
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.legalName.trim()) newErrors.legalName = "Legal name is required";
        if (!formData.email.trim()) newErrors.email = "Email is required";
        else if (!validateIndianId("email", formData.email)) newErrors.email = "Invalid email format";
        if (!formData.phone.trim()) newErrors.phone = "Phone is required";
        else if (!validateIndianId("mobile", formData.phone)) newErrors.phone = "Invalid mobile number";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validate()) {
            updateCompanyProfile(formData);
            onNext();
        }
    };

    return (
        <WizardStep
            step={1}
            title="Company Profile"
            description="Basic information about your company"
            onNext={handleSubmit}
            isFirst
        >
            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <FormField label="Legal Name" required error={errors.legalName}>
                        <Input
                            placeholder="Ex: TechVision Solutions Pvt Ltd"
                            value={formData.legalName}
                            onChange={(e) => handleChange("legalName", e.target.value)}
                        />
                    </FormField>
                    <FormField label="Brand Name" error={errors.brandName}>
                        <Input
                            placeholder="Ex: TechVision"
                            value={formData.brandName}
                            onChange={(e) => handleChange("brandName", e.target.value)}
                        />
                    </FormField>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormField label="Company Type" required>
                        <Select
                            value={formData.companyType}
                            onValueChange={(value) => handleChange("companyType", value || "")}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(COMPANY_TYPE_LABELS).map(([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </FormField>
                    <FormField label="Date of Incorporation">
                        <Input
                            type="date"
                            value={formData.dateOfIncorporation}
                            onChange={(e) => handleChange("dateOfIncorporation", e.target.value)}
                        />
                    </FormField>
                </div>

                <FormField label="Company Status">
                    <Select
                        value={formData.companyStatus}
                        onValueChange={(value) => handleChange("companyStatus", value || "")}
                    >
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="under_creation">Under Creation</SelectItem>
                            <SelectItem value="strike_off">Strike Off</SelectItem>
                            <SelectItem value="liquidated">Liquidated</SelectItem>
                            <SelectItem value="dissolved">Dissolved</SelectItem>
                        </SelectContent>
                    </Select>
                </FormField>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                    <FormField label="Website" error={errors.website}>
                        <Input
                            placeholder="https://example.com"
                            value={formData.website}
                            onChange={(e) => handleChange("website", e.target.value)}
                        />
                    </FormField>
                    <FormField label="Email" required error={errors.email}>
                        <Input
                            type="email"
                            placeholder="company@example.com"
                            value={formData.email}
                            onChange={(e) => handleChange("email", e.target.value)}
                        />
                    </FormField>
                </div>

                <FormField label="Phone" required error={errors.phone}>
                    <Input
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                    />
                </FormField>
            </div>
        </WizardStep>
    );
}

// Step 2: Government Information
function GovernmentInfoStep({ onNext, onPrev }: { onNext: () => void; onPrev: () => void }) {
    const { company, updateGovernmentInfo } = useCompany();
    const [formData, setFormData] = useState({
        cin: company.cin || "",
        gstin: company.gstin || "",
        pan: company.pan || "",
        tan: company.tan || "",
        msmeRegistration: company.msmeRegistration || "",
        startupIndiaRecognition: company.startupIndiaRecognition || "",
        iec: company.iec || "",
        fssai: company.fssai || "",
        shopsEstablishment: company.shopsEstablishment || "",
        professionalTax: company.professionalTax || "",
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [uploadedDocs, setUploadedDocs] = useState<DocumentUpload[]>(company.documents || []);

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (formData.cin && !validateIndianId("cin", formData.cin)) {
            newErrors.cin = "Invalid CIN format (21 characters required)";
        }
        if (formData.gstin && !validateIndianId("gstin", formData.gstin)) {
            newErrors.gstin = "Invalid GSTIN format (15 digits required)";
        }
        if (formData.pan && !validateIndianId("pan", formData.pan)) {
            newErrors.pan = "Invalid PAN format (10 characters required)";
        }
        if (formData.tan && !validateIndianId("tan", formData.tan)) {
            newErrors.tan = "Invalid TAN format (e.g., DELN12345N)";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validate()) {
            updateGovernmentInfo({ ...formData, documents: uploadedDocs });
            onNext();
        }
    };

    const handleDocUpload = (type: DocumentType, fileName: string) => {
        const newDoc: DocumentUpload = {
            id: `doc-${Date.now()}`,
            type,
            fileName,
            fileSize: `${Math.floor(Math.random() * 500 + 100)} KB`,
            uploadedAt: new Date(),
            ocrStatus: "pending",
            verified: false,
        };
        setUploadedDocs((prev) => [...prev, newDoc]);

        setTimeout(() => {
            setUploadedDocs((prev) =>
                prev.map((d) =>
                    d.id === newDoc.id ? { ...d, ocrStatus: "processing" } : d
                )
            );
            setTimeout(() => {
                setUploadedDocs((prev) =>
                    prev.map((d) =>
                        d.id === newDoc.id
                            ? {
                                ...d,
                                ocrStatus: "completed",
                                ocrExtractedData: {
                                    gstin: "27AAAAA0000A1Z5",
                                    legalName: "TECHVISION SOLUTIONS LLP",
                                },
                            }
                            : d
                    )
                );
            }, 1500);
        }, 1000);
    };

    return (
        <WizardStep
            step={2}
            title="Government Information"
            description="CIN, GSTIN, PAN, and other registrations"
            onNext={handleSubmit}
            onPrev={onPrev}
        >
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Registration Numbers</CardTitle>
                        <CardDescription>Enter your company registration numbers</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField label="CIN (Company Identification Number)" error={errors.cin}>
                                <Input
                                    placeholder="21-character MCA number"
                                    value={formData.cin}
                                    onChange={(e) => handleChange("cin", e.target.value.toUpperCase())}
                                    className="font-mono"
                                />
                            </FormField>
                            <FormField label="GSTIN" error={errors.gstin}>
                                <Input
                                    placeholder="15-digit GST number"
                                    value={formData.gstin}
                                    onChange={(e) => handleChange("gstin", e.target.value.toUpperCase())}
                                    className="font-mono"
                                />
                            </FormField>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <FormField label="PAN" error={errors.pan}>
                                <Input
                                    placeholder="AAAPL1234C"
                                    value={formData.pan}
                                    onChange={(e) => handleChange("pan", e.target.value.toUpperCase())}
                                    className="font-mono"
                                />
                            </FormField>
                            <FormField label="TAN" error={errors.tan}>
                                <Input
                                    placeholder="DELN12345N"
                                    value={formData.tan}
                                    onChange={(e) => handleChange("tan", e.target.value.toUpperCase())}
                                    className="font-mono"
                                />
                            </FormField>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Additional Registrations</CardTitle>
                        <CardDescription>MSME, Startup India, IEC, FSSAI, etc.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField label="MSME Registration">
                                <Input
                                    placeholder="UDYAM-XXXXXXXXXXXXXX"
                                    value={formData.msmeRegistration}
                                    onChange={(e) => handleChange("msmeRegistration", e.target.value)}
                                />
                            </FormField>
                            <FormField label="Startup India Recognition">
                                <Input
                                    placeholder="DIPPXXXXX"
                                    value={formData.startupIndiaRecognition}
                                    onChange={(e) => handleChange("startupIndiaRecognition", e.target.value)}
                                />
                            </FormField>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <FormField label="IEC (Import Export Code)">
                                <Input
                                    placeholder="10-digit IEC"
                                    value={formData.iec}
                                    onChange={(e) => handleChange("iec", e.target.value)}
                                />
                            </FormField>
                            <FormField label="FSSAI License">
                                <Input
                                    placeholder="XXXXXXXXXXXXX"
                                    value={formData.fssai}
                                    onChange={(e) => handleChange("fssai", e.target.value)}
                                />
                            </FormField>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <FormField label="Shops & Establishment">
                                <Input
                                    placeholder="Registration number"
                                    value={formData.shopsEstablishment}
                                    onChange={(e) => handleChange("shopsEstablishment", e.target.value)}
                                />
                            </FormField>
                            <FormField label="Professional Tax">
                                <Input
                                    placeholder="Registration number"
                                    value={formData.professionalTax}
                                    onChange={(e) => handleChange("professionalTax", e.target.value)}
                                />
                            </FormField>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Document Upload</CardTitle>
                        <CardDescription>Upload documents for OCR verification</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { type: "certificate_of_incorporation" as DocumentType, label: "Certificate of Incorporation" },
                                { type: "gst_registration" as DocumentType, label: "GST Registration" },
                                { type: "pan_card" as DocumentType, label: "PAN Card" },
                                { type: "tan_letter" as DocumentType, label: "TAN Letter" },
                                { type: "msme_certificate" as DocumentType, label: "MSME Certificate" },
                            ].map((doc) => (
                                <div
                                    key={doc.type}
                                    className="flex items-center justify-between p-3 rounded-lg border bg-muted/50"
                                >
                                    <div className="flex items-center gap-2">
                                        <FileText className="size-4 text-muted-foreground" />
                                        <span className="text-sm">{doc.label}</span>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleDocUpload(doc.type, `${doc.label}.pdf`)}
                                    >
                                        <Upload className="size-3 mr-1" />
                                        Upload
                                    </Button>
                                </div>
                            ))}
                        </div>

                        {uploadedDocs.length > 0 && (
                            <div className="mt-4 space-y-2">
                                {uploadedDocs.map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="flex items-center justify-between p-3 rounded-lg border"
                                    >
                                        <div className="flex items-center gap-3">
                                            <FileText className="size-4" />
                                            <div>
                                                <p className="text-sm font-medium">{doc.fileName}</p>
                                                <p className="text-xs text-muted-foreground">{doc.fileSize}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {doc.ocrStatus === "pending" && (
                                                <Badge variant="outline">Pending</Badge>
                                            )}
                                            {doc.ocrStatus === "processing" && (
                                                <Badge variant="secondary">
                                                    <Loader2 className="size-3 mr-1 animate-spin" />
                                                    Processing
                                                </Badge>
                                            )}
                                            {doc.ocrStatus === "completed" && (
                                                <Badge variant="default" className="bg-green-600">
                                                    <Check className="size-3 mr-1" />
                                                    Extracted
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </WizardStep>
    );
}

// Step 3: Directors
function DirectorsStep({ onNext, onPrev }: { onNext: () => void; onPrev: () => void }) {
    const { company, addDirector, updateDirector, removeDirector } = useCompany();
    const [directors, setDirectors] = useState<Director[]>(company.directors || []);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        fullName: "",
        din: "",
        designation: "Director",
        email: "",
        phone: "",
        appointmentDate: "",
        pan: "",
        dscStatus: "pending" as "valid" | "expired" | "pending" | "not_applicable",
        isAuthorizedSignatory: false,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (field: string, value: string | boolean) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const resetForm = () => {
        setFormData({
            fullName: "",
            din: "",
            designation: "Director",
            email: "",
            phone: "",
            appointmentDate: "",
            pan: "",
            dscStatus: "pending",
            isAuthorizedSignatory: false,
        });
        setShowForm(false);
        setEditingId(null);
        setErrors({});
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.fullName.trim()) newErrors.fullName = "Name is required";
        if (!formData.din.trim()) newErrors.din = "DIN is required";
        else if (!validateIndianId("din", formData.din)) newErrors.din = "DIN must be 8 digits";
        if (!formData.email.trim()) newErrors.email = "Email is required";
        else if (!validateIndianId("email", formData.email)) newErrors.email = "Invalid email";
        if (!formData.phone.trim()) newErrors.phone = "Phone is required";
        else if (!validateIndianId("mobile", formData.phone)) newErrors.phone = "Invalid mobile";
        if (formData.pan && !validateIndianId("pan", formData.pan)) {
            newErrors.pan = "Invalid PAN format";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) return;

        if (editingId) {
            updateDirector(editingId, formData);
            setDirectors((prev) =>
                prev.map((d) => (d.id === editingId ? { ...d, ...formData } : d))
            );
        } else {
            const newDirector: Director = {
                ...formData,
                id: `dir-${Date.now()}`,
            };
            addDirector(formData);
            setDirectors((prev) => [...prev, newDirector]);
        }
        resetForm();
    };

    const handleEdit = (director: Director) => {
        setFormData(director);
        setEditingId(director.id);
        setShowForm(true);
    };

    const handleDelete = (id: string) => {
        removeDirector(id);
        setDirectors((prev) => prev.filter((d) => d.id !== id));
    };

    const handleSubmit = () => {
        onNext();
    };

    return (
        <WizardStep
            step={3}
            title="Directors"
            description="Board of Directors information"
            onNext={handleSubmit}
            onPrev={onPrev}
        >
            <div className="space-y-6">
                {directors.length > 0 && (
                    <div className="space-y-3">
                        {directors.map((director) => (
                            <Card key={director.id}>
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3">
                                            <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                <span className="text-sm font-medium text-primary">
                                                    {director.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="font-medium">{director.fullName}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {director.designation} | DIN: {director.din}
                                                </p>
                                                <div className="flex gap-2 mt-1">
                                                    {director.isAuthorizedSignatory && (
                                                        <Badge variant="default" className="text-xs">Authorized Signatory</Badge>
                                                    )}
                                                    <Badge
                                                        variant={
                                                            director.dscStatus === "valid"
                                                                ? "default"
                                                                : director.dscStatus === "expired"
                                                                    ? "destructive"
                                                                    : "secondary"
                                                        }
                                                        className="text-xs"
                                                    >
                                                        DSC: {director.dscStatus}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="icon-sm" variant="ghost" onClick={() => handleEdit(director)}>
                                                <Edit className="size-3" />
                                            </Button>
                                            <Button size="icon-sm" variant="ghost" onClick={() => handleDelete(director.id)}>
                                                <Trash2 className="size-3 text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {showForm ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {editingId ? "Edit Director" : "Add Director"}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Full Name" required error={errors.fullName}>
                                    <Input
                                        placeholder="Enter full name"
                                        value={formData.fullName}
                                        onChange={(e) => handleChange("fullName", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="DIN" required error={errors.din}>
                                    <Input
                                        placeholder="8-digit DIN"
                                        value={formData.din}
                                        onChange={(e) => handleChange("din", e.target.value)}
                                        className="font-mono"
                                    />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Designation">
                                    <Select
                                        value={formData.designation}
                                        onValueChange={(value) => handleChange("designation", value || "Director")}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Director">Director</SelectItem>
                                            <SelectItem value="Managing Director">Managing Director</SelectItem>
                                            <SelectItem value="Whole-time Director">Whole-time Director</SelectItem>
                                            <SelectItem value="Independent Director">Independent Director</SelectItem>
                                            <SelectItem value="CEO">CEO</SelectItem>
                                            <SelectItem value="CFO">CFO</SelectItem>
                                            <SelectItem value="CS">Company Secretary</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormField>
                                <FormField label="DSC Status">
                                    <Select
                                        value={formData.dscStatus}
                                        onValueChange={(value) => handleChange("dscStatus", value as "valid" | "expired" | "pending" | "not_applicable")}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="valid">Valid</SelectItem>
                                            <SelectItem value="expired">Expired</SelectItem>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="not_applicable">Not Applicable</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Email" required error={errors.email}>
                                    <Input
                                        type="email"
                                        placeholder="email@example.com"
                                        value={formData.email}
                                        onChange={(e) => handleChange("email", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="Phone" required error={errors.phone}>
                                    <Input
                                        placeholder="10-digit mobile"
                                        value={formData.phone}
                                        onChange={(e) => handleChange("phone", e.target.value)}
                                    />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Appointment Date">
                                    <Input
                                        type="date"
                                        value={formData.appointmentDate}
                                        onChange={(e) => handleChange("appointmentDate", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="PAN" error={errors.pan}>
                                    <Input
                                        placeholder="AAAPL1234C"
                                        value={formData.pan}
                                        onChange={(e) => handleChange("pan", e.target.value.toUpperCase())}
                                        className="font-mono"
                                    />
                                </FormField>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="isAuthorizedSignatory"
                                    checked={formData.isAuthorizedSignatory}
                                    onCheckedChange={(checked) => handleChange("isAuthorizedSignatory", !!checked)}
                                />
                                <Label htmlFor="isAuthorizedSignatory" className="text-sm font-normal">
                                    Authorized Signatory (can sign documents on behalf of company)
                                </Label>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <Button variant="outline" onClick={resetForm}>
                                    Cancel
                                </Button>
                                <Button onClick={handleSave}>
                                    {editingId ? "Update" : "Add"} Director
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => setShowForm(true)}
                    >
                        <Plus className="size-4 mr-2" />
                        Add Director
                    </Button>
                )}
            </div>
        </WizardStep>
    );
}

// Step 4: Registered Office
function RegisteredOfficeStep({ onNext, onPrev }: { onNext: () => void; onPrev: () => void }) {
    const { company, updateRegisteredOffice } = useCompany();
    const [formData, setFormData] = useState({
        address: company.registeredOffice?.address || "",
        city: company.registeredOffice?.city || "",
        state: company.registeredOffice?.state || "",
        pincode: company.registeredOffice?.pincode || "",
        jurisdiction: company.registeredOffice?.jurisdiction || "",
        rocOffice: company.registeredOffice?.rocOffice || "",
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => {
            const newData = { ...prev, [field]: value };
            if (field === "state") {
                newData.jurisdiction = value;
                newData.rocOffice = "";
            }
            return newData;
        });
        setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.address.trim()) newErrors.address = "Address is required";
        if (!formData.city.trim()) newErrors.city = "City is required";
        if (!formData.state) newErrors.state = "State is required";
        if (!formData.pincode.trim()) newErrors.pincode = "Pincode is required";
        else if (!validateIndianId("pincode", formData.pincode)) {
            newErrors.pincode = "Invalid pincode (6 digits required)";
        }
        if (!formData.rocOffice) newErrors.rocOffice = "ROC Office is required";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validate()) {
            updateRegisteredOffice(formData);
            onNext();
        }
    };

    const rocOptions = ROC_OFFICES[formData.state] || ROC_OFFICES["Other"] || [];

    return (
        <WizardStep
            step={4}
            title="Registered Office"
            description="Principal place of business"
            onNext={handleSubmit}
            onPrev={onPrev}
        >
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Address Details</CardTitle>
                        <CardDescription>
                            This is your company&apos;s registered office address as per MCA records
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField label="Street Address" required error={errors.address}>
                            <Input
                                placeholder="Flat/Office No., Building Name, Street"
                                value={formData.address}
                                onChange={(e) => handleChange("address", e.target.value)}
                            />
                        </FormField>

                        <div className="grid grid-cols-2 gap-4">
                            <FormField label="City" required error={errors.city}>
                                <Input
                                    placeholder="City"
                                    value={formData.city}
                                    onChange={(e) => handleChange("city", e.target.value)}
                                />
                            </FormField>
                            <FormField label="State" required error={errors.state}>
                                <Select value={formData.state} onValueChange={(v) => handleChange("state", v || "")}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select state" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {INDIAN_STATES.map((state) => (
                                            <SelectItem key={state.code} value={state.name}>
                                                {state.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <FormField label="Pincode" required error={errors.pincode}>
                                <Input
                                    placeholder="6-digit pincode"
                                    value={formData.pincode}
                                    onChange={(e) => handleChange("pincode", e.target.value)}
                                    className="font-mono"
                                />
                            </FormField>
                            <FormField label="ROC Office" required error={errors.rocOffice}>
                                <Select
                                    value={formData.rocOffice}
                                    onValueChange={(v) => handleChange("rocOffice", v || "")}
                                    disabled={!formData.state}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select ROC" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {rocOptions.map((roc) => (
                                            <SelectItem key={roc} value={roc}>
                                                {roc}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                            <Sparkles className="size-5 text-primary mt-0.5" />
                            <div>
                                <p className="font-medium text-sm">AI Context Update</p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Your registered office jurisdiction determines which ROC filings are applicable
                                    and the jurisdiction for legal notices and contracts.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </WizardStep>
    );
}

// Step 5: Branches
function BranchesStep({ onNext, onPrev }: { onNext: () => void; onPrev: () => void }) {
    const { company, addBranch, updateBranch, removeBranch } = useCompany();
    const [branches, setBranches] = useState<Branch[]>(company.branches || []);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        gstin: "",
        managerName: "",
        managerPhone: "",
        isRegisteredOffice: false,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (field: string, value: string | boolean) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const resetForm = () => {
        setFormData({
            name: "",
            address: "",
            city: "",
            state: "",
            pincode: "",
            gstin: "",
            managerName: "",
            managerPhone: "",
            isRegisteredOffice: false,
        });
        setShowForm(false);
        setEditingId(null);
        setErrors({});
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.name.trim()) newErrors.name = "Branch name is required";
        if (!formData.address.trim()) newErrors.address = "Address is required";
        if (!formData.city.trim()) newErrors.city = "City is required";
        if (!formData.state) newErrors.state = "State is required";
        if (!formData.pincode.trim()) newErrors.pincode = "Pincode is required";
        else if (!validateIndianId("pincode", formData.pincode)) {
            newErrors.pincode = "Invalid pincode";
        }
        if (formData.gstin && !validateIndianId("gstin", formData.gstin)) {
            newErrors.gstin = "Invalid GSTIN format";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) return;

        if (editingId) {
            updateBranch(editingId, formData);
            setBranches((prev) =>
                prev.map((b) => (b.id === editingId ? { ...b, ...formData } : b))
            );
        } else {
            const newBranch: Branch = {
                ...formData,
                id: `branch-${Date.now()}`,
            };
            addBranch(formData);
            setBranches((prev) => [...prev, newBranch]);
        }
        resetForm();
    };

    const handleEdit = (branch: Branch) => {
        setFormData({
            name: branch.name,
            address: branch.address,
            city: branch.city,
            state: branch.state,
            pincode: branch.pincode,
            gstin: branch.gstin || "",
            managerName: branch.managerName || "",
            managerPhone: branch.managerPhone || "",
            isRegisteredOffice: branch.isRegisteredOffice,
        });
        setEditingId(branch.id);
        setShowForm(true);
    };

    const handleDelete = (id: string) => {
        removeBranch(id);
        setBranches((prev) => prev.filter((b) => b.id !== id));
    };

    const handleSubmit = () => {
        onNext();
    };

    return (
        <WizardStep
            step={5}
            title="Branches"
            description="Additional offices and locations"
            onNext={handleSubmit}
            onPrev={onPrev}
        >
            <div className="space-y-6">
                {branches.length > 0 && (
                    <div className="space-y-3">
                        {branches.map((branch) => (
                            <Card key={branch.id}>
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium">{branch.name}</p>
                                                {branch.isRegisteredOffice && (
                                                    <Badge variant="secondary" className="text-xs">Registered</Badge>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                {branch.address}, {branch.city}, {branch.state} - {branch.pincode}
                                            </p>
                                            {branch.gstin && (
                                                <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                                                    GSTIN: {branch.gstin}
                                                </p>
                                            )}
                                            {branch.managerName && (
                                                <p className="text-xs text-muted-foreground mt-0.5">
                                                    Manager: {branch.managerName}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="icon-sm" variant="ghost" onClick={() => handleEdit(branch)}>
                                                <Edit className="size-3" />
                                            </Button>
                                            <Button size="icon-sm" variant="ghost" onClick={() => handleDelete(branch.id)}>
                                                <Trash2 className="size-3 text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {showForm ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {editingId ? "Edit Branch" : "Add Branch"}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <FormField label="Branch Name" required error={errors.name}>
                                <Input
                                    placeholder="e.g., Mumbai Office"
                                    value={formData.name}
                                    onChange={(e) => handleChange("name", e.target.value)}
                                />
                            </FormField>
                            <FormField label="Address" required error={errors.address}>
                                <Input
                                    placeholder="Full address"
                                    value={formData.address}
                                    onChange={(e) => handleChange("address", e.target.value)}
                                />
                            </FormField>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="City" required error={errors.city}>
                                    <Input
                                        placeholder="City"
                                        value={formData.city}
                                        onChange={(e) => handleChange("city", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="State" required error={errors.state}>
                                    <Select value={formData.state} onValueChange={(v) => handleChange("state", v || "")}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select state" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {INDIAN_STATES.map((s) => (
                                                <SelectItem key={s.code} value={s.name}>
                                                    {s.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Pincode" required error={errors.pincode}>
                                    <Input
                                        placeholder="6-digit pincode"
                                        value={formData.pincode}
                                        onChange={(e) => handleChange("pincode", e.target.value)}
                                        className="font-mono"
                                    />
                                </FormField>
                                <FormField label="GSTIN" error={errors.gstin}>
                                    <Input
                                        placeholder="15-digit GSTIN"
                                        value={formData.gstin}
                                        onChange={(e) => handleChange("gstin", e.target.value.toUpperCase())}
                                        className="font-mono"
                                    />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Manager Name">
                                    <Input
                                        placeholder="Branch manager name"
                                        value={formData.managerName}
                                        onChange={(e) => handleChange("managerName", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="Manager Phone">
                                    <Input
                                        placeholder="10-digit mobile"
                                        value={formData.managerPhone}
                                        onChange={(e) => handleChange("managerPhone", e.target.value)}
                                    />
                                </FormField>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="isRegisteredOffice"
                                    checked={formData.isRegisteredOffice}
                                    onCheckedChange={(checked) => handleChange("isRegisteredOffice", !!checked)}
                                />
                                <Label htmlFor="isRegisteredOffice" className="text-sm font-normal">
                                    This is also the registered office
                                </Label>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <Button variant="outline" onClick={resetForm}>
                                    Cancel
                                </Button>
                                <Button onClick={handleSave}>
                                    {editingId ? "Update" : "Add"} Branch
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Button variant="outline" className="w-full" onClick={() => setShowForm(true)}>
                        <Plus className="size-4 mr-2" />
                        Add Branch
                    </Button>
                )}

                {branches.length === 0 && !showForm && (
                    <Card className="bg-muted/50">
                        <CardContent className="p-6 text-center">
                            <Building className="size-8 mx-auto text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">
                                No branches added yet. Add your branch offices or skip this step.
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </WizardStep>
    );
}

// Step 6: Company Type Configuration
function CompanyTypeConfigStep({ onNext, onPrev }: { onNext: () => void; onPrev: () => void }) {
    const { company, updateCompanyProfile, updateCompanyTypeConfig } = useCompany();
    const [formData, setFormData] = useState({
        companyType: company.companyType || "private_limited",
        capitalAuthorized: company.companyTypeConfig?.capitalAuthorized || "",
        capitalPaidUp: company.companyTypeConfig?.capitalPaidUp || "",
        shareholders: company.companyTypeConfig?.shareholders?.toString() || "",
    });

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = () => {
        updateCompanyProfile({ companyType: formData.companyType as IndianCompanyType });
        updateCompanyTypeConfig({
            capitalAuthorized: formData.capitalAuthorized,
            capitalPaidUp: formData.capitalPaidUp,
            shareholders: formData.shareholders ? parseInt(formData.shareholders) : undefined,
        });
        onNext();
    };

    return (
        <WizardStep
            step={6}
            title="Company Type"
            description="Legal entity configuration"
            onNext={handleSubmit}
            onPrev={onPrev}
        >
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Entity Type</CardTitle>
                        <CardDescription>
                            Select your company&apos;s legal entity type
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Select
                            value={formData.companyType}
                            onValueChange={(v) => handleChange("companyType", v || "")}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(COMPANY_TYPE_LABELS).map(([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </CardContent>
                </Card>

                {["private_limited", "public_limited", "llp"].includes(formData.companyType) && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Capital Information</CardTitle>
                            <CardDescription>
                                Share capital details (as per MCA records)
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Authorized Capital (₹)">
                                    <Input
                                        placeholder="e.g., 10000000"
                                        value={formData.capitalAuthorized}
                                        onChange={(e) => handleChange("capitalAuthorized", e.target.value)}
                                        className="font-mono"
                                    />
                                </FormField>
                                <FormField label="Paid-up Capital (₹)">
                                    <Input
                                        placeholder="e.g., 5000000"
                                        value={formData.capitalPaidUp}
                                        onChange={(e) => handleChange("capitalPaidUp", e.target.value)}
                                        className="font-mono"
                                    />
                                </FormField>
                            </div>
                            <FormField label="Number of Shareholders">
                                <Input
                                    type="number"
                                    placeholder="e.g., 10"
                                    value={formData.shareholders}
                                    onChange={(e) => handleChange("shareholders", e.target.value)}
                                />
                            </FormField>
                        </CardContent>
                    </Card>
                )}

                <Card className="bg-muted/50">
                    <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                            <Building2 className="size-5 text-primary mt-0.5" />
                            <div>
                                <p className="font-medium text-sm">
                                    {COMPANY_TYPE_LABELS[formData.companyType as IndianCompanyType]}
                                </p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    {formData.companyType === "private_limited" &&
                                        "A private limited company has a minimum of 2 and maximum of 50 shareholders. Shares cannot be publicly traded."}
                                    {formData.companyType === "public_limited" &&
                                        "A public limited company can have unlimited shareholders and can list shares on stock exchanges."}
                                    {formData.companyType === "llp" &&
                                        "A Limited Liability Partnership combines partnership flexibility with corporate liability protection."}
                                    {formData.companyType === "opc" &&
                                        "One Person Company allows a single promoter to own and manage the business with limited liability."}
                                    {formData.companyType === "partnership" &&
                                        "A business structure where two or more people manage and operate a business."}
                                    {formData.companyType === "sole_proprietorship" &&
                                        "Simplest business structure owned and managed by a single individual."}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </WizardStep>
    );
}

// Step 7: Industry Selection
function IndustryStep({ onNext, onPrev }: { onNext: () => void; onPrev: () => void }) {
    const { company, updateIndustry } = useCompany();
    const [selectedIndustry, setSelectedIndustry] = useState(company.industry || "");

    const handleSubmit = () => {
        updateIndustry(selectedIndustry);
        onNext();
    };

    return (
        <WizardStep
            step={7}
            title="Industry"
            description="Sector classification"
            onNext={handleSubmit}
            onPrev={onPrev}
            nextLabel={selectedIndustry ? "Next" : "Skip"}
        >
            <div className="space-y-6">
                <p className="text-sm text-muted-foreground">
                    Select your primary industry for regulatory compliance and contract template recommendations.
                </p>

                <div className="grid grid-cols-2 gap-3">
                    {INDUSTRIES.map((industry) => (
                        <div
                            key={industry}
                            className={`p-4 rounded-lg border cursor-pointer transition-all ${selectedIndustry === industry
                                ? "border-primary bg-primary/5 ring-1 ring-primary"
                                : "hover:border-primary/50"
                                }`}
                            onClick={() => setSelectedIndustry(industry)}
                        >
                            <p className="text-sm font-medium">{industry}</p>
                        </div>
                    ))}
                </div>

                {selectedIndustry && (
                    <Card className="bg-primary/5 border-primary/20">
                        <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                                <Sparkles className="size-5 text-primary mt-0.5" />
                                <div>
                                    <p className="font-medium text-sm">AI Recommendation</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Based on the {selectedIndustry} sector, LegalOS will recommend relevant
                                        compliance checklists, contract clauses, and policy templates.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </WizardStep>
    );
}

// Step 8: Employees
function EmployeesStep({ onNext, onPrev }: { onNext: () => void; onPrev: () => void }) {
    const { company, addEmployee, updateEmployee, removeEmployee } = useCompany();
    const [employees, setEmployees] = useState<Employee[]>(company.employees || []);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        fullName: "",
        designation: "",
        department: "",
        email: "",
        phone: "",
        joiningDate: "",
        employmentType: "full_time" as EmploymentType,
        status: "active" as EmploymentStatus,
        employeeCode: "",
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const resetForm = () => {
        setFormData({
            fullName: "",
            designation: "",
            department: "",
            email: "",
            phone: "",
            joiningDate: "",
            employmentType: "full_time",
            status: "active",
            employeeCode: "",
        });
        setShowForm(false);
        setEditingId(null);
        setErrors({});
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.fullName.trim()) newErrors.fullName = "Name is required";
        if (!formData.designation.trim()) newErrors.designation = "Designation is required";
        if (!formData.email.trim()) newErrors.email = "Email is required";
        else if (!validateIndianId("email", formData.email)) newErrors.email = "Invalid email";
        if (!formData.phone.trim()) newErrors.phone = "Phone is required";
        else if (!validateIndianId("mobile", formData.phone)) newErrors.phone = "Invalid mobile";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) return;

        if (editingId) {
            updateEmployee(editingId, formData);
            setEmployees((prev) =>
                prev.map((e) => (e.id === editingId ? { ...e, ...formData } : e))
            );
        } else {
            const newEmployee: Employee = {
                ...formData,
                id: `emp-${Date.now()}`,
            };
            addEmployee(formData);
            setEmployees((prev) => [...prev, newEmployee]);
        }
        resetForm();
    };

    const handleEdit = (employee: Employee) => {
        setFormData({
            fullName: employee.fullName,
            designation: employee.designation,
            department: employee.department || "",
            email: employee.email,
            phone: employee.phone,
            joiningDate: employee.joiningDate,
            employmentType: employee.employmentType,
            status: employee.status,
            employeeCode: employee.employeeCode || "",
        });
        setEditingId(employee.id);
        setShowForm(true);
    };

    const handleDelete = (id: string) => {
        removeEmployee(id);
        setEmployees((prev) => prev.filter((e) => e.id !== id));
    };

    const handleSubmit = () => {
        onNext();
    };

    return (
        <WizardStep
            step={8}
            title="Employees"
            description="Team member details"
            onNext={handleSubmit}
            onPrev={onPrev}
        >
            <div className="space-y-6">
                {employees.length > 0 && (
                    <div className="space-y-3">
                        {employees.map((employee) => (
                            <Card key={employee.id}>
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3">
                                            <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                <span className="text-sm font-medium text-primary">
                                                    {employee.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="font-medium">{employee.fullName}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {employee.designation} | {employee.department}
                                                </p>
                                                <div className="flex gap-2 mt-1">
                                                    <Badge variant="secondary" className="text-xs">
                                                        {employee.employmentType.replace("_", " ")}
                                                    </Badge>
                                                    <Badge
                                                        variant={employee.status === "active" ? "default" : "secondary"}
                                                        className="text-xs"
                                                    >
                                                        {employee.status}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="icon-sm" variant="ghost" onClick={() => handleEdit(employee)}>
                                                <Edit className="size-3" />
                                            </Button>
                                            <Button size="icon-sm" variant="ghost" onClick={() => handleDelete(employee.id)}>
                                                <Trash2 className="size-3 text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {showForm ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {editingId ? "Edit Employee" : "Add Employee"}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Full Name" required error={errors.fullName}>
                                    <Input
                                        placeholder="Enter full name"
                                        value={formData.fullName}
                                        onChange={(e) => handleChange("fullName", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="Employee Code">
                                    <Input
                                        placeholder="EMP001"
                                        value={formData.employeeCode}
                                        onChange={(e) => handleChange("employeeCode", e.target.value)}
                                    />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Designation" required error={errors.designation}>
                                    <Input
                                        placeholder="e.g., Software Engineer"
                                        value={formData.designation}
                                        onChange={(e) => handleChange("designation", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="Department">
                                    <Input
                                        placeholder="e.g., Engineering"
                                        value={formData.department}
                                        onChange={(e) => handleChange("department", e.target.value)}
                                    />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Email" required error={errors.email}>
                                    <Input
                                        type="email"
                                        placeholder="email@example.com"
                                        value={formData.email}
                                        onChange={(e) => handleChange("email", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="Phone" required error={errors.phone}>
                                    <Input
                                        placeholder="10-digit mobile"
                                        value={formData.phone}
                                        onChange={(e) => handleChange("phone", e.target.value)}
                                    />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <FormField label="Joining Date">
                                    <Input
                                        type="date"
                                        value={formData.joiningDate}
                                        onChange={(e) => handleChange("joiningDate", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="Employment Type">
                                    <Select
                                        value={formData.employmentType}
                                        onValueChange={(v) => handleChange("employmentType", v || "full_time")}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="full_time">Full Time</SelectItem>
                                            <SelectItem value="part_time">Part Time</SelectItem>
                                            <SelectItem value="contract">Contract</SelectItem>
                                            <SelectItem value="intern">Intern</SelectItem>
                                            <SelectItem value="consultant">Consultant</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormField>
                                <FormField label="Status">
                                    <Select
                                        value={formData.status}
                                        onValueChange={(v) => handleChange("status", v || "active")}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="on_leave">On Leave</SelectItem>
                                            <SelectItem value="probation">Probation</SelectItem>
                                            <SelectItem value="resigned">Resigned</SelectItem>
                                            <SelectItem value="terminated">Terminated</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormField>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <Button variant="outline" onClick={resetForm}>
                                    Cancel
                                </Button>
                                <Button onClick={handleSave}>
                                    {editingId ? "Update" : "Add"} Employee
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Button variant="outline" className="w-full" onClick={() => setShowForm(true)}>
                        <Plus className="size-4 mr-2" />
                        Add Employee
                    </Button>
                )}

                {employees.length === 0 && !showForm && (
                    <Card className="bg-muted/50">
                        <CardContent className="p-6 text-center">
                            <UserCheck className="size-8 mx-auto text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">
                                No employees added yet. Add key team members for employment contract generation.
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </WizardStep>
    );
}

// Step 9: Legal Contacts
function LegalContactsStep({ onNext, onPrev }: { onNext: () => void; onPrev: () => void }) {
    const { company, addLegalContact, updateLegalContact, removeLegalContact } = useCompany();
    const [contacts, setContacts] = useState<LegalContact[]>(company.legalContacts || []);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        contactType: "lawyer" as LegalContactType,
        organizationName: "",
        contactName: "",
        email: "",
        phone: "",
        areaOfPractice: "corporate_law" as AreaOfPractice,
        address: "",
        isPrimary: false,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (field: string, value: string | boolean) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const resetForm = () => {
        setFormData({
            contactType: "lawyer",
            organizationName: "",
            contactName: "",
            email: "",
            phone: "",
            areaOfPractice: "corporate_law",
            address: "",
            isPrimary: false,
        });
        setShowForm(false);
        setEditingId(null);
        setErrors({});
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.contactName.trim()) newErrors.contactName = "Name is required";
        if (!formData.email.trim()) newErrors.email = "Email is required";
        else if (!validateIndianId("email", formData.email)) newErrors.email = "Invalid email";
        if (!formData.phone.trim()) newErrors.phone = "Phone is required";
        else if (!validateIndianId("mobile", formData.phone)) newErrors.phone = "Invalid mobile";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) return;

        if (editingId) {
            updateLegalContact(editingId, formData);
            setContacts((prev) =>
                prev.map((c) => (c.id === editingId ? { ...c, ...formData } : c))
            );
        } else {
            const newContact: LegalContact = {
                ...formData,
                id: `contact-${Date.now()}`,
            };
            addLegalContact(formData);
            setContacts((prev) => [...prev, newContact]);
        }
        resetForm();
    };

    const handleEdit = (contact: LegalContact) => {
        setFormData({
            contactType: contact.contactType,
            organizationName: contact.organizationName,
            contactName: contact.contactName,
            email: contact.email,
            phone: contact.phone,
            areaOfPractice: contact.areaOfPractice,
            address: contact.address || "",
            isPrimary: contact.isPrimary,
        });
        setEditingId(contact.id);
        setShowForm(true);
    };

    const handleDelete = (id: string) => {
        removeLegalContact(id);
        setContacts((prev) => prev.filter((c) => c.id !== id));
    };

    const handleSubmit = () => {
        onNext();
    };

    const contactTypeLabels: Record<LegalContactType, string> = {
        lawyer: "Lawyer",
        ca: "Chartered Accountant",
        cs: "Company Secretary",
        compliance_consultant: "Compliance Consultant",
        law_firm: "Law Firm",
        tax_advisor: "Tax Advisor",
    };

    const areaLabels: Record<AreaOfPractice, string> = {
        corporate_law: "Corporate Law",
        ip_law: "Intellectual Property",
        tax_law: "Tax Law",
        labour_law: "Labour Law",
        real_estate: "Real Estate",
        criminal_law: "Criminal Law",
        civil_litigation: "Civil Litigation",
        arbitration: "Arbitration",
        securities_law: "Securities Law",
        bankruptcy_law: "Bankruptcy Law",
        family_law: "Family Law",
        other: "Other",
    };

    return (
        <WizardStep
            step={9}
            title="Legal Contacts"
            description="Advisors and consultants"
            onNext={handleSubmit}
            onPrev={onPrev}
        >
            <div className="space-y-6">
                {contacts.length > 0 && (
                    <div className="space-y-3">
                        {contacts.map((contact) => (
                            <Card key={contact.id}>
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3">
                                            <div className="size-10 rounded-full bg-violet/10 flex items-center justify-center">
                                                <Scale className="size-4 text-violet" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-medium">{contact.contactName}</p>
                                                    {contact.isPrimary && (
                                                        <Badge variant="default" className="text-xs">Primary</Badge>
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    {contact.organizationName}
                                                </p>
                                                <div className="flex gap-2 mt-1">
                                                    <Badge variant="secondary" className="text-xs">
                                                        {contactTypeLabels[contact.contactType]}
                                                    </Badge>
                                                    <Badge variant="outline" className="text-xs">
                                                        {areaLabels[contact.areaOfPractice]}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="icon-sm" variant="ghost" onClick={() => handleEdit(contact)}>
                                                <Edit className="size-3" />
                                            </Button>
                                            <Button size="icon-sm" variant="ghost" onClick={() => handleDelete(contact.id)}>
                                                <Trash2 className="size-3 text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {showForm ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {editingId ? "Edit Contact" : "Add Legal Contact"}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Contact Type">
                                    <Select
                                        value={formData.contactType}
                                        onValueChange={(v) => handleChange("contactType", v as LegalContactType)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="lawyer">Lawyer</SelectItem>
                                            <SelectItem value="ca">Chartered Accountant</SelectItem>
                                            <SelectItem value="cs">Company Secretary</SelectItem>
                                            <SelectItem value="compliance_consultant">Compliance Consultant</SelectItem>
                                            <SelectItem value="law_firm">Law Firm</SelectItem>
                                            <SelectItem value="tax_advisor">Tax Advisor</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormField>
                                <FormField label="Area of Practice">
                                    <Select
                                        value={formData.areaOfPractice}
                                        onValueChange={(v) => handleChange("areaOfPractice", v as AreaOfPractice)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(areaLabels).map(([value, label]) => (
                                                <SelectItem key={value} value={value}>
                                                    {label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                            </div>
                            <FormField label="Organization Name">
                                <Input
                                    placeholder="Firm or company name"
                                    value={formData.organizationName}
                                    onChange={(e) => handleChange("organizationName", e.target.value)}
                                />
                            </FormField>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Contact Name" required error={errors.contactName}>
                                    <Input
                                        placeholder="Full name"
                                        value={formData.contactName}
                                        onChange={(e) => handleChange("contactName", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="Email" required error={errors.email}>
                                    <Input
                                        type="email"
                                        placeholder="email@example.com"
                                        value={formData.email}
                                        onChange={(e) => handleChange("email", e.target.value)}
                                    />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Phone" required error={errors.phone}>
                                    <Input
                                        placeholder="10-digit mobile"
                                        value={formData.phone}
                                        onChange={(e) => handleChange("phone", e.target.value)}
                                    />
                                </FormField>
                                <FormField label="Address">
                                    <Input
                                        placeholder="Office address"
                                        value={formData.address}
                                        onChange={(e) => handleChange("address", e.target.value)}
                                    />
                                </FormField>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="isPrimary"
                                    checked={formData.isPrimary}
                                    onCheckedChange={(checked) => handleChange("isPrimary", !!checked)}
                                />
                                <Label htmlFor="isPrimary" className="text-sm font-normal">
                                    Primary contact for legal matters
                                </Label>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <Button variant="outline" onClick={resetForm}>
                                    Cancel
                                </Button>
                                <Button onClick={handleSave}>
                                    {editingId ? "Update" : "Add"} Contact
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Button variant="outline" className="w-full" onClick={() => setShowForm(true)}>
                        <Plus className="size-4 mr-2" />
                        Add Legal Contact
                    </Button>
                )}

                {contacts.length === 0 && !showForm && (
                    <Card className="bg-muted/50">
                        <CardContent className="p-6 text-center">
                            <Scale className="size-8 mx-auto text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">
                                No legal contacts added yet. Add your advisors for quick access.
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </WizardStep>
    );
}

// Step 10: Compliance Preferences
function CompliancePreferencesStep({ onNext, onPrev }: { onNext: () => void; onPrev: () => void }) {
    const { company, updateCompliancePreferences } = useCompany();
    const [formData, setFormData] = useState<CompliancePreferences>(
        company.compliancePreferences || {
            frequency: "weekly",
            reminderDays: [7, 15],
            complianceTypes: ["gst", "tds", "roc"],
            notificationChannels: ["email", "in_app"],
            responsiblePersons: [],
        }
    );

    const handleFrequencyChange = (frequency: NotificationFrequency) => {
        setFormData((prev) => ({ ...prev, frequency }));
    };

    const handleReminderDaysChange = (day: ReminderDays) => {
        setFormData((prev) => ({
            ...prev,
            reminderDays: prev.reminderDays.includes(day)
                ? prev.reminderDays.filter((d) => d !== day)
                : [...prev.reminderDays, day],
        }));
    };

    const handleComplianceTypeChange = (type: ComplianceType) => {
        setFormData((prev) => ({
            ...prev,
            complianceTypes: prev.complianceTypes.includes(type)
                ? prev.complianceTypes.filter((t) => t !== type)
                : [...prev.complianceTypes, type],
        }));
    };

    const handleChannelChange = (channel: NotificationChannel) => {
        setFormData((prev) => ({
            ...prev,
            notificationChannels: prev.notificationChannels.includes(channel)
                ? prev.notificationChannels.filter((c) => c !== channel)
                : [...prev.notificationChannels, channel],
        }));
    };

    const handleSubmit = () => {
        updateCompliancePreferences(formData);
        onNext();
    };

    return (
        <WizardStep
            step={10}
            title="Compliance Preferences"
            description="Reminder and notification settings"
            onNext={handleSubmit}
            onPrev={onPrev}
        >
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Reminder Frequency</CardTitle>
                        <CardDescription>
                            How often should compliance reminders be sent?
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-2">
                            {(["daily", "weekly", "monthly"] as NotificationFrequency[]).map((freq) => (
                                <Button
                                    key={freq}
                                    variant={formData.frequency === freq ? "default" : "outline"}
                                    onClick={() => handleFrequencyChange(freq)}
                                    className="capitalize"
                                >
                                    {freq}
                                </Button>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Reminder Timing</CardTitle>
                        <CardDescription>
                            How many days before a deadline should reminders be sent?
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {([30, 15, 7, 3, 1] as ReminderDays[]).map((day) => (
                                <Button
                                    key={day}
                                    variant={formData.reminderDays.includes(day) ? "default" : "outline"}
                                    onClick={() => handleReminderDaysChange(day)}
                                >
                                    {day} day{day > 1 ? "s" : ""}
                                </Button>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Compliance Types</CardTitle>
                        <CardDescription>
                            Select the compliance types to track
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-2">
                            {COMPLIANCE_TYPES.map((compliance) => (
                                <div
                                    key={compliance.value}
                                    className="flex items-center gap-2"
                                >
                                    <Checkbox
                                        id={compliance.value}
                                        checked={formData.complianceTypes.includes(compliance.value)}
                                        onCheckedChange={() => handleComplianceTypeChange(compliance.value)}
                                    />
                                    <Label
                                        htmlFor={compliance.value}
                                        className="text-sm font-normal cursor-pointer"
                                    >
                                        {compliance.label}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Notification Channels</CardTitle>
                        <CardDescription>
                            Where should compliance reminders be sent?
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {[
                                { value: "email" as NotificationChannel, label: "Email" },
                                { value: "in_app" as NotificationChannel, label: "In-App" },
                                { value: "sms" as NotificationChannel, label: "SMS" },
                                { value: "whatsapp" as NotificationChannel, label: "WhatsApp" },
                            ].map((channel) => (
                                <Button
                                    key={channel.value}
                                    variant={formData.notificationChannels.includes(channel.value) ? "default" : "outline"}
                                    onClick={() => handleChannelChange(channel.value)}
                                >
                                    {channel.label}
                                </Button>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </WizardStep>
    );
}

// Step 11: Review & Complete
function ReviewStep({ onPrev, onComplete, isLoading, error }: { onPrev: () => void; onComplete: () => void; isLoading: boolean; error: string | null }) {
    const { company } = useCompany();

    const completionPercentage = Math.round(
        ((company.legalName ? 1 : 0) +
            (company.gstin ? 1 : 0) +
            (company.registeredOffice?.address ? 1 : 0) +
            ((company.directors?.length || 0) > 0 ? 1 : 0) +
            (company.industry ? 1 : 0)) /
        5 *
        100
    );

    return (
        <WizardStep
            step={11}
            title="Review & Complete"
            description="Confirm your company information"
            onNext={onComplete}
            onPrev={onPrev}
            isLast
            isLoading={isLoading}
        >
            <div className="space-y-6">
                {error && (
                    <Card className="bg-destructive/5 border-destructive/20">
                        <CardContent className="p-4 flex items-start gap-3">
                            <AlertCircle className="size-5 text-destructive mt-0.5" />
                            <p className="text-sm text-destructive">{error}</p>
                        </CardContent>
                    </Card>
                )}
                <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center">
                                <Building2 className="size-8 text-primary" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold">
                                    {company.legalName || "Company Name Not Set"}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {company.brandName && `Brand: ${company.brandName} • `}
                                    {company.companyType && COMPANY_TYPE_LABELS[company.companyType]}
                                    {company.industry && ` • ${company.industry}`}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold text-primary">{completionPercentage}%</p>
                                <p className="text-xs text-muted-foreground">Complete</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Government IDs</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-1">
                            {company.cin && (
                                <p className="text-sm font-mono">CIN: {company.cin}</p>
                            )}
                            {company.gstin && (
                                <p className="text-sm font-mono">GSTIN: {company.gstin}</p>
                            )}
                            {company.pan && (
                                <p className="text-sm font-mono">PAN: {company.pan}</p>
                            )}
                            {!company.cin && !company.gstin && !company.pan && (
                                <p className="text-sm text-muted-foreground">No IDs added</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Registered Office</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {company.registeredOffice?.address ? (
                                <p className="text-sm">
                                    {company.registeredOffice.address},{" "}
                                    {company.registeredOffice.city},{" "}
                                    {company.registeredOffice.state}
                                </p>
                            ) : (
                                <p className="text-sm text-muted-foreground">Not set</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Directors</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {company.directors && company.directors.length > 0 ? (
                                <p className="text-sm">{company.directors.length} director(s) added</p>
                            ) : (
                                <p className="text-sm text-muted-foreground">No directors added</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Employees</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {company.employees && company.employees.length > 0 ? (
                                <p className="text-sm">{company.employees.length} employee(s) added</p>
                            ) : (
                                <p className="text-sm text-muted-foreground">No employees added</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                            <CheckCircle className="size-5 text-green-600 mt-0.5" />
                            <div>
                                <p className="font-medium text-sm text-green-800">Ready to Go!</p>
                                <p className="text-xs text-green-700 mt-0.5">
                                    Your company data will be used by AI to automatically fill contracts,
                                    compliance documents, and legal notices. You can update this
                                    information anytime from Settings.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </WizardStep>
    );
}

// Success Screen
function SuccessScreen() {
    const router = useRouter();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10">
            <Card className="max-w-md w-full mx-4">
                <CardContent className="pt-6 pb-8 text-center">
                    <div className="size-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="size-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-heading font-semibold mb-2">
                        Setup Complete!
                    </h2>
                    <p className="text-muted-foreground mb-6">
                        Your company has been configured successfully. You can now start using LegalOS
                        to manage contracts, compliance, and legal documents.
                    </p>

                    <div className="space-y-3 mb-6">
                        <h3 className="font-medium text-sm">Recommended Next Steps</h3>
                        <div className="grid grid-cols-2 gap-2">
                            <Button variant="outline" className="h-auto py-3 flex-col gap-1" onClick={() => router.push("/contracts/new")}>
                                <FileText className="size-4" />
                                <span className="text-xs">Create Contract</span>
                            </Button>
                            <Button variant="outline" className="h-auto py-3 flex-col gap-1" onClick={() => router.push("/compliance")}>
                                <Shield className="size-4" />
                                <span className="text-xs">View Compliance</span>
                            </Button>
                            <Button variant="outline" className="h-auto py-3 flex-col gap-1" onClick={() => router.push("/vault")}>
                                <Upload className="size-4" />
                                <span className="text-xs">Upload Documents</span>
                            </Button>
                            <Button variant="outline" className="h-auto py-3 flex-col gap-1" onClick={() => router.push("/chat")}>
                                <Sparkles className="size-4" />
                                <span className="text-xs">AI Assistant</span>
                            </Button>
                        </div>
                    </div>

                    <Button className="w-full" onClick={() => router.push("/dashboard")}>
                        Go to Dashboard
                        <ChevronRight className="size-4 ml-1" />
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}

// Main Create Company Wizard
function CreateCompanyWizard() {
    const { currentStep, setCurrentStep, nextStep, prevStep, isComplete, isLoading, error, completeSetup, company } = useCompany();

    const handleNext = () => {
        if (currentStep < 11) {
            nextStep();
        }
    };

    const handlePrev = () => {
        if (currentStep > 1) {
            prevStep();
        }
    };

    const handleComplete = async () => {
        await completeSetup();
    };

    if (isComplete) {
        return <SuccessScreen />;
    }

    return (
        <div className="min-h-screen flex bg-background">
            <ProgressSidebar currentStep={currentStep} />
            <div className="flex-1">
                {currentStep === 1 && <CompanyProfileStep onNext={handleNext} />}
                {currentStep === 2 && <GovernmentInfoStep onNext={handleNext} onPrev={handlePrev} />}
                {currentStep === 3 && <DirectorsStep onNext={handleNext} onPrev={handlePrev} />}
                {currentStep === 4 && <RegisteredOfficeStep onNext={handleNext} onPrev={handlePrev} />}
                {currentStep === 5 && <BranchesStep onNext={handleNext} onPrev={handlePrev} />}
                {currentStep === 6 && <CompanyTypeConfigStep onNext={handleNext} onPrev={handlePrev} />}
                {currentStep === 7 && <IndustryStep onNext={handleNext} onPrev={handlePrev} />}
                {currentStep === 8 && <EmployeesStep onNext={handleNext} onPrev={handlePrev} />}
                {currentStep === 9 && <LegalContactsStep onNext={handleNext} onPrev={handlePrev} />}
                {currentStep === 10 && <CompliancePreferencesStep onNext={handleNext} onPrev={handlePrev} />}
                {currentStep === 11 && <ReviewStep onPrev={handlePrev} onComplete={handleComplete} isLoading={isLoading} error={error} />}
            </div>
        </div>
    );
}

// Page component
export default function CreateCompanyPage() {
    return (
        <CompanyProvider>
            <CreateCompanyWizard />
        </CompanyProvider>
    );
}
