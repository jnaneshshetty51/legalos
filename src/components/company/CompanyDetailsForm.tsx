"use client";

import React, { useState, useCallback, useEffect } from "react";
import {
    Building2,
    ChevronLeft,
    ChevronRight,
    Check,
    Loader2,
    AlertCircle,
    Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, CompanyIdentifierInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
    INDIAN_STATES,
    INDUSTRIES,
    COMPANY_TYPE_LABELS,
    IndianCompanyType,
} from "@/lib/company-data";
import {
    validateCIN,
    validateGSTIN,
    validatePAN,
    validateTAN,
    INDIAN_STATE_CODES,
} from "@/lib/validations";
import { useValidation } from "@/hooks/useValidation";

// ============================================================================
// Types
// ============================================================================

export interface CompanyDetailsFormData {
    // Basic Information
    name: string;
    companyType: IndianCompanyType | "";
    cin: string;
    gstin: string;
    pan: string;
    tan: string;
    registrationDate: string;
    financialYearStart: "april" | "january" | "july" | "october";

    // Business Details
    industrySector: string;
    companySize: "1-10" | "11-50" | "51-200" | "201-500" | "500+";
    annualRevenue: "<₹1Cr" | "₹1-10Cr" | "₹10-50Cr" | "₹50-100Cr" | ">₹100Cr";
    businessDescription: string;

    // Registered Office
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    pincode: string;
    country: string;

    // Contact Information
    primaryEmail: string;
    primaryPhone: string;
    website: string;
}

export interface CompanyDetailsFormProps {
    /** Initial data for editing existing company */
    initialData?: Partial<CompanyDetailsFormData>;
    /** Company ID for update mode */
    companyId?: string;
    /** Callback when form is submitted successfully */
    onSuccess?: (data: CompanyDetailsFormData, companyId?: string) => void;
    /** Callback when form submission fails */
    onError?: (error: string) => void;
    /** Whether to show stepper navigation */
    showStepper?: boolean;
    /** Initial step to start from */
    initialStep?: number;
    /** Callback when step changes */
    onStepChange?: (step: number) => void;
}

type FormStep = 1 | 2 | 3 | 4;

interface StepConfig {
    id: FormStep;
    title: string;
    description: string;
}

// ============================================================================
// Constants
// ============================================================================

const STEPS: StepConfig[] = [
    { id: 1, title: "Basic Information", description: "Company name, type, and registration numbers" },
    { id: 2, title: "Business Details", description: "Industry, size, and revenue information" },
    { id: 3, title: "Registered Office", description: "Principal place of business address" },
    { id: 4, title: "Contact Information", description: "Primary email, phone, and website" },
];

const FINANCIAL_YEAR_OPTIONS = [
    { value: "april", label: "April (Default for India)" },
    { value: "january", label: "January" },
    { value: "july", label: "July" },
    { value: "october", label: "October" },
] as const;

const COMPANY_SIZE_OPTIONS = [
    { value: "1-10", label: "1-10 employees" },
    { value: "11-50", label: "11-50 employees" },
    { value: "51-200", label: "51-200 employees" },
    { value: "201-500", label: "201-500 employees" },
    { value: "500+", label: "500+ employees" },
] as const;

const REVENUE_OPTIONS = [
    { value: "<₹1Cr", label: "Less than ₹1 Crore" },
    { value: "₹1-10Cr", label: "₹1 - 10 Crore" },
    { value: "₹10-50Cr", label: "₹10 - 50 Crore" },
    { value: "₹50-100Cr", label: "₹50 - 100 Crore" },
    { value: ">₹100Cr", label: "More than ₹100 Crore" },
] as const;

const EMPTY_FORM_DATA: CompanyDetailsFormData = {
    name: "",
    companyType: "",
    cin: "",
    gstin: "",
    pan: "",
    tan: "",
    registrationDate: "",
    financialYearStart: "april",
    industrySector: "",
    companySize: "1-10",
    annualRevenue: "<₹1Cr",
    businessDescription: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    primaryEmail: "",
    primaryPhone: "",
    website: "",
};

// ============================================================================
// Validation Helpers
// ============================================================================

function validateEmail(email: string): { isValid: boolean; error?: string } {
    if (!email) return { isValid: false, error: "Email is required" };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { isValid: false, error: "Invalid email format" };
    }
    return { isValid: true };
}

function validatePhone(phone: string): { isValid: boolean; error?: string } {
    if (!phone) return { isValid: false, error: "Phone number is required" };
    // Remove +91 prefix for validation if present
    const cleanPhone = phone.replace(/^\+91\s*/, "").replace(/\s/g, "");
    const phoneRegex = /^[6-9][0-9]{9}$/;
    if (!phoneRegex.test(cleanPhone)) {
        return { isValid: false, error: "Invalid phone number (10 digits required)" };
    }
    return { isValid: true };
}

function validatePincode(pincode: string): { isValid: boolean; error?: string } {
    if (!pincode) return { isValid: false, error: "PIN code is required" };
    const pincodeRegex = /^[1-9][0-9]{5}$/;
    if (!pincodeRegex.test(pincode)) {
        return { isValid: false, error: "Invalid PIN code (6 digits required)" };
    }
    return { isValid: true };
}

function validateWebsite(website: string): { isValid: boolean; error?: string } {
    if (!website) return { isValid: true }; // Optional field
    try {
        const url = website.startsWith("http") ? website : `https://${website}`;
        new URL(url);
        return { isValid: true };
    } catch {
        return { isValid: false, error: "Invalid website URL" };
    }
}

// ============================================================================
// Sub-Components
// ============================================================================

interface FormFieldProps {
    label: string;
    required?: boolean;
    error?: string;
    hint?: string;
    children: React.ReactNode;
}

function FormField({ label, required, error, hint, children }: FormFieldProps) {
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
            {hint && !error && (
                <p className="text-xs text-muted-foreground">{hint}</p>
            )}
        </div>
    );
}

interface WizardStepProps {
    step: number;
    title: string;
    description: string;
    children: React.ReactNode;
    onNext?: () => void;
    onPrev?: () => void;
    onSave?: () => void;
    isFirst?: boolean;
    isLast?: boolean;
    isLoading?: boolean;
    nextLabel?: string;
    hideNavigation?: boolean;
}

function WizardStep({
    step,
    title,
    description,
    children,
    onNext,
    onPrev,
    onSave,
    isFirst,
    isLast,
    isLoading,
    nextLabel = "Next",
    hideNavigation,
}: WizardStepProps) {
    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-2xl mx-auto px-6 py-8">
                    <div className="mb-8">
                        <Badge variant="secondary" className="mb-3">
                            Step {step} of {STEPS.length}
                        </Badge>
                        <h2 className="text-2xl font-heading font-semibold">{title}</h2>
                        <p className="text-muted-foreground mt-1">{description}</p>
                    </div>
                    {children}
                </div>
            </div>
            {!hideNavigation && (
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
                        <div className="flex gap-2">
                            {onSave && (
                                <Button
                                    variant="outline"
                                    onClick={onSave}
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="size-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Progress"
                                    )}
                                </Button>
                            )}
                            <Button onClick={onNext} disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="size-4 mr-2 animate-spin" />
                                        Saving...
                                    </>
                                ) : isLast ? (
                                    <>
                                        Complete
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
            )}
        </div>
    );
}

interface ProgressSidebarProps {
    currentStep: FormStep;
    onStepClick?: (step: FormStep) => void;
    completedSteps?: FormStep[];
}

function ProgressSidebar({ currentStep, onStepClick, completedSteps = [] }: ProgressSidebarProps) {
    return (
        <div className="w-72 border-r bg-muted/30 p-6">
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                    <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
                        <Building2 className="size-4 text-primary-foreground" />
                    </div>
                    <span className="font-heading font-semibold">LegalOS</span>
                </div>
                <p className="text-sm text-muted-foreground">Company Details</p>
            </div>

            <Progress value={(currentStep / STEPS.length) * 100} className="mb-6" />

            <nav className="space-y-1">
                {STEPS.map((step) => {
                    const isActive = step.id === currentStep;
                    const isCompleted = completedSteps.includes(step.id);

                    return (
                        <div
                            key={step.id}
                            onClick={() => onStepClick?.(step.id)}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${isActive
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
                                    <span className="text-xs">{step.id}</span>
                                )}
                            </div>
                            <span className="truncate">{step.title}</span>
                        </div>
                    );
                })}
            </nav>
        </div>
    );
}

// ============================================================================
// Step Components
// ============================================================================

interface BasicInfoStepProps {
    data: CompanyDetailsFormData;
    onChange: (field: keyof CompanyDetailsFormData, value: string) => void;
    errors: Record<string, string>;
}

function BasicInfoStep({ data, onChange, errors }: BasicInfoStepProps) {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Company Identity</CardTitle>
                    <CardDescription>Basic information about your company</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <FormField label="Company Name" required error={errors.name}>
                        <Input
                            placeholder="Ex: TechVision Solutions Pvt Ltd"
                            value={data.name}
                            onChange={(e) => onChange("name", e.target.value)}
                        />
                    </FormField>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="Company Type" required error={errors.companyType}>
                            <Select
                                value={data.companyType}
                                onValueChange={(value) => onChange("companyType", value || "")}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select company type" />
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

                        <FormField label="Registration Date" error={errors.registrationDate}>
                            <Input
                                type="date"
                                value={data.registrationDate}
                                onChange={(e) => onChange("registrationDate", e.target.value)}
                            />
                        </FormField>
                    </div>

                    <FormField label="Financial Year Start" error={errors.financialYearStart}>
                        <Select
                            value={data.financialYearStart}
                            onValueChange={(value) => onChange("financialYearStart", value || "april")}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {FINANCIAL_YEAR_OPTIONS.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </FormField>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Registration Numbers</CardTitle>
                    <CardDescription>
                        CIN, GSTIN, PAN, and TAN as registered with government authorities
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="CIN (Company Identification Number)" error={errors.cin}>
                            <CompanyIdentifierInput
                                identifierType="cin"
                                placeholder="L01100KA2010PTC096543"
                                value={data.cin}
                                onChange={(value) => onChange("cin", value)}
                                onValidationChange={(result) => {
                                    if (result.isValid || data.cin.length === 21) {
                                        // Clear error when valid or empty
                                    }
                                }}
                            />
                        </FormField>

                        <FormField label="GSTIN" error={errors.gstin}>
                            <CompanyIdentifierInput
                                identifierType="gstin"
                                placeholder="29AABCU9603R1ZM"
                                value={data.gstin}
                                onChange={(value) => onChange("gstin", value)}
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="PAN" error={errors.pan}>
                            <CompanyIdentifierInput
                                identifierType="pan"
                                placeholder="AABCU9603R"
                                value={data.pan}
                                onChange={(value) => onChange("pan", value)}
                            />
                        </FormField>

                        <FormField label="TAN (Tax Deduction Account Number)" error={errors.tan} hint="Optional - Required for TDS deductions">
                            <CompanyIdentifierInput
                                identifierType="tan"
                                placeholder="BLRP12345"
                                value={data.tan}
                                onChange={(value) => onChange("tan", value)}
                            />
                        </FormField>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

interface BusinessDetailsStepProps {
    data: CompanyDetailsFormData;
    onChange: (field: keyof CompanyDetailsFormData, value: string) => void;
    errors: Record<string, string>;
}

function BusinessDetailsStep({ data, onChange, errors }: BusinessDetailsStepProps) {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Business Classification</CardTitle>
                    <CardDescription>
                        Help us understand your business for better compliance recommendations
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <FormField label="Industry Sector" error={errors.industrySector}>
                        <Select
                            value={data.industrySector}
                            onValueChange={(value) => onChange("industrySector", value || "")}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select your industry" />
                            </SelectTrigger>
                            <SelectContent>
                                {INDUSTRIES.map((industry) => (
                                    <SelectItem key={industry} value={industry}>
                                        {industry}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </FormField>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="Company Size" error={errors.companySize}>
                            <Select
                                value={data.companySize}
                                onValueChange={(value) => onChange("companySize", value || "1-10")}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {COMPANY_SIZE_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>

                        <FormField label="Annual Revenue Estimate" error={errors.annualRevenue}>
                            <Select
                                value={data.annualRevenue}
                                onValueChange={(value) => onChange("annualRevenue", value || "<₹1Cr")}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {REVENUE_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>
                    </div>
                </CardContent>
            </Card>

            <FormField
                label="Business Description"
                error={errors.businessDescription}
                hint="Brief description of your business activities"
            >
                <Textarea
                    placeholder="Describe your company's main business activities, products, or services..."
                    value={data.businessDescription}
                    onChange={(e) => onChange("businessDescription", e.target.value)}
                    className="min-h-[120px]"
                />
            </FormField>

            <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                        <Sparkles className="size-5 text-primary mt-0.5" />
                        <div>
                            <p className="font-medium text-sm">AI Insight</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Based on your industry and company size, LegalOS will recommend relevant
                                compliance checklists, contract templates, and policy documents specific
                                to the {data.industrySector || "selected sector"}.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

interface RegisteredOfficeStepProps {
    data: CompanyDetailsFormData;
    onChange: (field: keyof CompanyDetailsFormData, value: string) => void;
    errors: Record<string, string>;
}

function RegisteredOfficeStep({ data, onChange, errors }: RegisteredOfficeStepProps) {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Address Details</CardTitle>
                    <CardDescription>
                        Your company's registered office address as per MCA records
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <FormField label="Address Line 1" required error={errors.addressLine1}>
                        <Input
                            placeholder="Flat/Office No., Building Name, Street"
                            value={data.addressLine1}
                            onChange={(e) => onChange("addressLine1", e.target.value)}
                        />
                    </FormField>

                    <FormField label="Address Line 2" error={errors.addressLine2} hint="Optional">
                        <Input
                            placeholder="Area, Landmark (if any)"
                            value={data.addressLine2}
                            onChange={(e) => onChange("addressLine2", e.target.value)}
                        />
                    </FormField>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="City" required error={errors.city}>
                            <Input
                                placeholder="City"
                                value={data.city}
                                onChange={(e) => onChange("city", e.target.value)}
                            />
                        </FormField>

                        <FormField label="State" required error={errors.state}>
                            <Select
                                value={data.state}
                                onValueChange={(value) => onChange("state", value || "")}
                            >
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
                        <FormField label="PIN Code" required error={errors.pincode}>
                            <Input
                                placeholder="6-digit PIN code"
                                value={data.pincode}
                                onChange={(e) => onChange("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                                className="font-mono"
                                maxLength={6}
                            />
                        </FormField>

                        <FormField label="Country" error={errors.country}>
                            <Input
                                value={data.country}
                                disabled
                                className="bg-muted/50"
                            />
                        </FormField>
                    </div>
                </CardContent>
            </Card>

            {data.gstin && data.state && (
                <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                            <Sparkles className="size-5 text-primary mt-0.5" />
                            <div>
                                <p className="font-medium text-sm">GSTIN State Match</p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    {(() => {
                                        const gstinStateCode = data.gstin.substring(0, 2);
                                        const gstinState = INDIAN_STATE_CODES[gstinStateCode];
                                        return gstinState === data.state
                                            ? `Your GSTIN state code (${gstinStateCode}) matches ${data.state}.`
                                            : `Note: Your GSTIN state code (${gstinStateCode} - ${gstinState}) differs from selected state (${data.state}). This may require separate GST registration.`;
                                    })()}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

interface ContactInfoStepProps {
    data: CompanyDetailsFormData;
    onChange: (field: keyof CompanyDetailsFormData, value: string) => void;
    errors: Record<string, string>;
}

function ContactInfoStep({ data, onChange, errors }: ContactInfoStepProps) {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Primary Contact</CardTitle>
                    <CardDescription>
                        Main contact information for your company
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <FormField label="Primary Email" required error={errors.primaryEmail}>
                        <Input
                            type="email"
                            placeholder="company@example.com"
                            value={data.primaryEmail}
                            onChange={(e) => onChange("primaryEmail", e.target.value)}
                        />
                    </FormField>

                    <FormField label="Primary Phone" required error={errors.primaryPhone} hint="Will be prefixed with +91 automatically">
                        <div className="flex gap-2">
                            <div className="flex items-center justify-center h-8 px-3 rounded-lg border bg-muted/50 text-sm text-muted-foreground font-mono">
                                +91
                            </div>
                            <Input
                                type="tel"
                                placeholder="9876543210"
                                value={data.primaryPhone.replace(/^\+91\s*/, "")}
                                onChange={(e) => {
                                    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
                                    onChange("primaryPhone", cleaned);
                                }}
                                className="font-mono flex-1"
                                maxLength={10}
                            />
                        </div>
                    </FormField>

                    <FormField label="Website" error={errors.website} hint="Optional - Include http:// or https://">
                        <Input
                            type="url"
                            placeholder="https://www.example.com"
                            value={data.website}
                            onChange={(e) => onChange("website", e.target.value)}
                        />
                    </FormField>
                </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                        <Sparkles className="size-5 text-primary mt-0.5" />
                        <div>
                            <p className="font-medium text-sm">Contact Verification</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                This contact information will be used for compliance notifications,
                                contract updates, and important company communications from LegalOS.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

// ============================================================================
// Main Component
// ============================================================================

export function CompanyDetailsForm({
    initialData,
    companyId,
    onSuccess,
    onError,
    showStepper = true,
    initialStep = 1,
    onStepChange,
}: CompanyDetailsFormProps) {
    const [currentStep, setCurrentStep] = useState<FormStep>(initialStep as FormStep);
    const [completedSteps, setCompletedSteps] = useState<FormStep[]>([]);
    const [formData, setFormData] = useState<CompanyDetailsFormData>({
        ...EMPTY_FORM_DATA,
        ...initialData,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Update form data handler
    const handleChange = useCallback((field: keyof CompanyDetailsFormData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: "" }));
    }, []);

    // Validate step
    const validateStep = useCallback((step: FormStep): boolean => {
        const newErrors: Record<string, string> = {};

        switch (step) {
            case 1: // Basic Information
                if (!formData.name.trim()) newErrors.name = "Company name is required";
                if (!formData.companyType) newErrors.companyType = "Company type is required";
                // CIN validation
                if (formData.cin) {
                    const cinResult = validateCIN(formData.cin);
                    if (!cinResult.isValid) newErrors.cin = cinResult.error || "Invalid CIN";
                }
                // GSTIN validation
                if (formData.gstin) {
                    const gstinResult = validateGSTIN(formData.gstin);
                    if (!gstinResult.isValid) newErrors.gstin = gstinResult.error || "Invalid GSTIN";
                }
                // PAN validation
                if (formData.pan) {
                    const panResult = validatePAN(formData.pan);
                    if (!panResult.isValid) newErrors.pan = panResult.error || "Invalid PAN";
                }
                // TAN validation
                if (formData.tan) {
                    const tanResult = validateTAN(formData.tan);
                    if (!tanResult.isValid) newErrors.tan = tanResult.error || "Invalid TAN";
                }
                break;

            case 2: // Business Details
                // Industry is optional but recommended
                break;

            case 3: // Registered Office
                if (!formData.addressLine1.trim()) newErrors.addressLine1 = "Address is required";
                if (!formData.city.trim()) newErrors.city = "City is required";
                if (!formData.state) newErrors.state = "State is required";
                if (!formData.pincode) {
                    newErrors.pincode = "PIN code is required";
                } else {
                    const pincodeResult = validatePincode(formData.pincode);
                    if (!pincodeResult.isValid) newErrors.pincode = pincodeResult.error || "Invalid PIN code";
                }
                break;

            case 4: // Contact Information
                const emailResult = validateEmail(formData.primaryEmail);
                if (!emailResult.isValid) newErrors.primaryEmail = emailResult.error || "Invalid email";

                const phoneResult = validatePhone(formData.primaryPhone);
                if (!phoneResult.isValid) newErrors.primaryPhone = phoneResult.error || "Invalid phone";

                if (formData.website) {
                    const websiteResult = validateWebsite(formData.website);
                    if (!websiteResult.isValid) newErrors.website = websiteResult.error || "Invalid website";
                }
                break;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [formData]);

    // Navigation handlers
    const handleNext = useCallback(() => {
        if (validateStep(currentStep)) {
            setCompletedSteps((prev) =>
                prev.includes(currentStep) ? prev : [...prev, currentStep]
            );
            if (currentStep < STEPS.length) {
                const nextStep = (currentStep + 1) as FormStep;
                setCurrentStep(nextStep);
                onStepChange?.(nextStep);
            }
        }
    }, [currentStep, validateStep, onStepChange]);

    const handlePrev = useCallback(() => {
        if (currentStep > 1) {
            const prevStep = (currentStep - 1) as FormStep;
            setCurrentStep(prevStep);
            onStepChange?.(prevStep);
        }
    }, [currentStep, onStepChange]);

    const handleStepClick = useCallback((step: FormStep) => {
        // Only allow clicking on completed steps or the current step
        if (completedSteps.includes(step) || step === currentStep) {
            setCurrentStep(step);
            onStepChange?.(step);
        }
    }, [completedSteps, currentStep, onStepChange]);

    // Save progress (partial save)
    const handleSaveProgress = useCallback(async () => {
        setIsSaving(true);
        try {
            const endpoint = companyId
                ? `/api/companies/${companyId}`
                : "/api/companies";
            const method = companyId ? "PUT" : "POST";

            const response = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    companyType: formData.companyType || "private_limited",
                    cin: formData.cin,
                    gstin: formData.gstin,
                    pan: formData.pan,
                    tan: formData.tan,
                    state: formData.state,
                    address: formData.addressLine1,
                    city: formData.city,
                    pincode: formData.pincode,
                    industry: formData.industrySector,
                    size: formData.companySize,
                    foundedDate: formData.registrationDate,
                }),
            });

            const result = await response.json();

            if (result.success) {
                setCompletedSteps((prev) =>
                    prev.includes(currentStep) ? prev : [...prev, currentStep]
                );
                if (!companyId && result.data?.id) {
                    // If this was a new company creation, notify parent
                    onSuccess?.(formData, result.data.id);
                }
            } else {
                onError?.(result.error || "Failed to save progress");
            }
        } catch (error) {
            console.error("Save progress error:", error);
            onError?.("Network error. Please try again.");
        } finally {
            setIsSaving(false);
        }
    }, [formData, companyId, currentStep, onSuccess, onError]);

    // Submit form
    const handleSubmit = useCallback(async () => {
        // Validate final step
        if (!validateStep(currentStep)) {
            return;
        }

        setIsLoading(true);
        try {
            const endpoint = companyId
                ? `/api/companies/${companyId}`
                : "/api/companies";
            const method = companyId ? "PUT" : "POST";

            const response = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    companyType: formData.companyType || "private_limited",
                    cin: formData.cin,
                    gstin: formData.gstin,
                    pan: formData.pan,
                    tan: formData.tan,
                    state: formData.state,
                    address: formData.addressLine1,
                    city: formData.city,
                    pincode: formData.pincode,
                    industry: formData.industrySector,
                    size: formData.companySize,
                    foundedDate: formData.registrationDate,
                }),
            });

            const result = await response.json();

            if (result.success) {
                setCompletedSteps((prev) =>
                    prev.includes(currentStep) ? prev : [...prev, currentStep]
                );
                onSuccess?.(formData, companyId || result.data?.id);
            } else {
                onError?.(result.error || "Failed to save company details");
            }
        } catch (error) {
            console.error("Submit error:", error);
            onError?.("Network error. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }, [formData, companyId, currentStep, validateStep, onSuccess, onError]);

    // Render current step content
    const renderStepContent = () => {
        const stepConfig = STEPS.find((s) => s.id === currentStep);
        if (!stepConfig) return null;

        const commonProps = {
            data: formData,
            onChange: handleChange,
            errors,
        };

        return (
            <WizardStep
                step={currentStep}
                title={stepConfig.title}
                description={stepConfig.description}
                onNext={currentStep === STEPS.length ? handleSubmit : handleNext}
                onPrev={handlePrev}
                onSave={handleSaveProgress}
                isFirst={currentStep === 1}
                isLast={currentStep === STEPS.length}
                isLoading={isLoading || isSaving}
            >
                {currentStep === 1 && <BasicInfoStep {...commonProps} />}
                {currentStep === 2 && <BusinessDetailsStep {...commonProps} />}
                {currentStep === 3 && <RegisteredOfficeStep {...commonProps} />}
                {currentStep === 4 && <ContactInfoStep {...commonProps} />}
            </WizardStep>
        );
    };

    return (
        <div className="flex h-full">
            {showStepper && (
                <ProgressSidebar
                    currentStep={currentStep}
                    onStepClick={handleStepClick}
                    completedSteps={completedSteps}
                />
            )}
            <div className="flex-1">
                {renderStepContent()}
            </div>
        </div>
    );
}

// ============================================================================
// Export
// ============================================================================

export default CompanyDetailsForm;
