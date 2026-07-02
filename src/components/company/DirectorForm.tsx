"use client";

import React, { useState, useCallback } from "react";
import {
    User,
    AlertCircle,
    Loader2,
    Check,
    X,
    ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    validateDIN,
    validatePAN,
    validateAadhaar,
} from "@/lib/validations";
import { INDIAN_STATES } from "@/lib/company-data";

// ============================================================================
// Types
// ============================================================================

export interface DirectorFormData {
    // Director Information
    fullName: string;
    din: string;
    pan: string;
    email: string;
    phone: string;
    designation: DirectorDesignation;
    appointmentDate: string;

    // KYC Information
    dateOfBirth: string;
    aadhaarNumber: string;
    passportNumber: string;
    permanentAddress: string;
    city: string;
    state: string;
    pincode: string;

    // Ownership/Shares
    shareholdingPercentage: string;
    category: ShareholdingCategory;
}

export type DirectorDesignation =
    | "managing_director"
    | "whole_time_director"
    | "independent_director"
    | "nominee_director"
    | "additional_director";

export type ShareholdingCategory = "promoter" | "institutional" | "individual";

export interface DirectorFormProps {
    /** Initial data for editing existing director */
    initialData?: Partial<DirectorFormData>;
    /** Director ID for update mode */
    directorId?: string;
    /** Company ID for API calls */
    companyId: string;
    /** Callback when form is submitted successfully */
    onSuccess?: (data: DirectorFormData, directorId?: string) => void;
    /** Callback when form submission fails */
    onError?: (error: string) => void;
    /** Callback when cancelled */
    onCancel?: () => void;
    /** Whether to show in dialog/modal mode */
    isDialog?: boolean;
}

interface KYCStatus {
    isComplete: boolean;
    missingFields: string[];
}

// Helper to convert Partial<DirectorFormData> to DirectorFormData
function toFullFormData(partial: Partial<DirectorFormData>): DirectorFormData {
    return {
        ...EMPTY_FORM_DATA,
        ...partial,
    };
}

// ============================================================================
// Constants
// ============================================================================

const DESIGNATION_OPTIONS: { value: DirectorDesignation; label: string }[] = [
    { value: "managing_director", label: "Managing Director" },
    { value: "whole_time_director", label: "Whole-time Director" },
    { value: "independent_director", label: "Independent Director" },
    { value: "nominee_director", label: "Nominee Director" },
    { value: "additional_director", label: "Additional Director" },
];

const CATEGORY_OPTIONS: { value: ShareholdingCategory; label: string }[] = [
    { value: "promoter", label: "Promoter" },
    { value: "institutional", label: "Institutional" },
    { value: "individual", label: "Individual" },
];

const EMPTY_FORM_DATA: DirectorFormData = {
    fullName: "",
    din: "",
    pan: "",
    email: "",
    phone: "",
    designation: "additional_director",
    appointmentDate: "",
    dateOfBirth: "",
    aadhaarNumber: "",
    passportNumber: "",
    permanentAddress: "",
    city: "",
    state: "",
    pincode: "",
    shareholdingPercentage: "",
    category: "individual",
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

function validateShareholding(percentage: string): { isValid: boolean; error?: string } {
    if (!percentage) return { isValid: true }; // Optional field
    const value = parseFloat(percentage);
    if (isNaN(value) || value < 0 || value > 100) {
        return { isValid: false, error: "Shareholding must be between 0 and 100" };
    }
    return { isValid: true };
}

function checkKYCStatus(data: DirectorFormData): KYCStatus {
    const missingFields: string[] = [];

    if (!data.dateOfBirth) missingFields.push("Date of Birth");
    if (!data.pan) missingFields.push("PAN");
    if (!data.aadhaarNumber) missingFields.push("Aadhaar Number");
    if (!data.permanentAddress) missingFields.push("Permanent Address");

    return {
        isComplete: missingFields.length === 0,
        missingFields,
    };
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

// ============================================================================
// Main Component
// ============================================================================

export function DirectorForm({
    initialData,
    directorId,
    companyId,
    onSuccess,
    onError,
    onCancel,
    isDialog = false,
}: DirectorFormProps) {
    const [formData, setFormData] = useState<DirectorFormData>({
        ...EMPTY_FORM_DATA,
        ...initialData,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [kycStatus, setKycStatus] = useState<KYCStatus>(checkKYCStatus(toFullFormData(initialData || {})));

    // Update form data handler
    const handleChange = useCallback((
        field: keyof DirectorFormData,
        value: string
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: "" }));

        // Update KYC status when relevant fields change
        if (["dateOfBirth", "pan", "aadhaarNumber", "permanentAddress"].includes(field)) {
            setKycStatus(checkKYCStatus({ ...formData, [field]: value }));
        }
    }, [formData]);

    // Handle Select value changes (which can be string | null)
    const handleSelectChange = useCallback((
        field: keyof DirectorFormData,
        value: string | null
    ) => {
        handleChange(field, value || "");
    }, [handleChange]);

    // Validate form
    const validateForm = useCallback((): boolean => {
        const newErrors: Record<string, string> = {};

        // Required fields
        if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
        if (!formData.email.trim()) newErrors.email = "Email is required";

        // DIN validation
        if (formData.din) {
            const dinResult = validateDIN(formData.din);
            if (!dinResult.isValid) newErrors.din = dinResult.error || "Invalid DIN";
        } else {
            newErrors.din = "DIN is required";
        }

        // PAN validation
        if (formData.pan) {
            const panResult = validatePAN(formData.pan);
            if (!panResult.isValid) newErrors.pan = panResult.error || "Invalid PAN";
        }

        // Email validation
        const emailResult = validateEmail(formData.email);
        if (!emailResult.isValid) newErrors.email = emailResult.error || "Invalid email";

        // Phone validation
        const phoneResult = validatePhone(formData.phone);
        if (!phoneResult.isValid) newErrors.phone = phoneResult.error || "Invalid phone";

        // Aadhaar validation (optional but if provided, must be valid)
        if (formData.aadhaarNumber) {
            const aadhaarResult = validateAadhaar(formData.aadhaarNumber);
            if (!aadhaarResult.isValid) newErrors.aadhaarNumber = aadhaarResult.error || "Invalid Aadhaar";
        }

        // Address validation
        if (!formData.permanentAddress.trim()) {
            newErrors.permanentAddress = "Permanent address is required";
        }
        if (!formData.city.trim()) newErrors.city = "City is required";
        if (!formData.state) newErrors.state = "State is required";

        // Pincode validation
        if (formData.pincode) {
            const pincodeResult = validatePincode(formData.pincode);
            if (!pincodeResult.isValid) newErrors.pincode = pincodeResult.error || "Invalid PIN code";
        } else {
            newErrors.pincode = "PIN code is required";
        }

        // Shareholding validation
        const shareholdingResult = validateShareholding(formData.shareholdingPercentage);
        if (!shareholdingResult.isValid) {
            newErrors.shareholdingPercentage = shareholdingResult.error || "Invalid shareholding";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [formData]);

    // Submit form
    const handleSubmit = useCallback(async () => {
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        try {
            const endpoint = directorId
                ? `/api/companies/${companyId}/directors/${directorId}`
                : `/api/companies/${companyId}/directors`;

            const method = directorId ? "PUT" : "POST";

            const response = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    fullName: formData.fullName,
                    din: formData.din,
                    pan: formData.pan,
                    email: formData.email,
                    phone: formData.phone.replace(/^\+91\s*/, ""), // Store without prefix
                    designation: formData.designation,
                    appointmentDate: formData.appointmentDate,
                    dateOfBirth: formData.dateOfBirth,
                    aadhaarNumber: formData.aadhaarNumber,
                    passportNumber: formData.passportNumber,
                    permanentAddress: formData.permanentAddress,
                    city: formData.city,
                    state: formData.state,
                    pincode: formData.pincode,
                    shareholdingPercentage: formData.shareholdingPercentage ? parseFloat(formData.shareholdingPercentage) : null,
                    category: formData.category,
                }),
            });

            const result = await response.json();

            if (result.success) {
                onSuccess?.(formData, directorId || result.data?.id);
            } else {
                onError?.(result.error || "Failed to save director");
            }
        } catch (error) {
            console.error("Submit error:", error);
            onError?.("Network error. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }, [formData, companyId, directorId, validateForm, onSuccess, onError]);

    // Render form content
    const renderFormContent = () => (
        <div className="space-y-6">
            {/* KYC Status Banner */}
            {!kycStatus.isComplete && (
                <Card className="bg-amber-50 border-amber-200">
                    <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="size-5 text-amber-600 mt-0.5" />
                            <div>
                                <p className="font-medium text-sm text-amber-800">KYC Incomplete</p>
                                <p className="text-xs text-amber-700 mt-0.5">
                                    Missing: {kycStatus.missingFields.join(", ")}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {kycStatus.isComplete && (
                <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                            <ShieldCheck className="size-5 text-green-600 mt-0.5" />
                            <div>
                                <p className="font-medium text-sm text-green-800">KYC Complete</p>
                                <p className="text-xs text-green-700 mt-0.5">
                                    All required KYC documents verified
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Director Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Director Information</CardTitle>
                    <CardDescription>Basic details about the director</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <FormField label="Full Name" required error={errors.fullName}>
                        <Input
                            placeholder="Enter director's full name"
                            value={formData.fullName}
                            onChange={(e) => handleChange("fullName", e.target.value)}
                        />
                    </FormField>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="DIN (Director Identification Number)" required error={errors.din} hint="8-digit number assigned by MCA">
                            <Input
                                placeholder="12345678"
                                value={formData.din}
                                onChange={(e) => handleChange("din", e.target.value.replace(/\D/g, "").slice(0, 8))}
                                className="font-mono"
                                maxLength={8}
                            />
                        </FormField>

                        <FormField label="PAN" error={errors.pan} hint="10-character alphanumeric">
                            <Input
                                placeholder="AABCU9603R"
                                value={formData.pan}
                                onChange={(e) => handleChange("pan", e.target.value.toUpperCase().slice(0, 10))}
                                className="font-mono uppercase"
                                maxLength={10}
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="Email" required error={errors.email}>
                            <Input
                                type="email"
                                placeholder="director@company.com"
                                value={formData.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                            />
                        </FormField>

                        <FormField label="Phone" required error={errors.phone} hint="+91 prefix will be added">
                            <div className="flex gap-2">
                                <div className="flex items-center justify-center h-8 px-3 rounded-lg border bg-muted/50 text-sm text-muted-foreground font-mono">
                                    +91
                                </div>
                                <Input
                                    type="tel"
                                    placeholder="9876543210"
                                    value={formData.phone.replace(/^\+91\s*/, "")}
                                    onChange={(e) => {
                                        const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
                                        handleChange("phone", cleaned);
                                    }}
                                    className="font-mono flex-1"
                                    maxLength={10}
                                />
                            </div>
                        </FormField>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="Designation" error={errors.designation}>
                            <Select
                                value={formData.designation}
                                onValueChange={(value) => handleSelectChange("designation", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select designation" />
                                </SelectTrigger>
                                <SelectContent>
                                    {DESIGNATION_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>

                        <FormField label="Appointment Date" error={errors.appointmentDate}>
                            <Input
                                type="date"
                                value={formData.appointmentDate}
                                onChange={(e) => handleChange("appointmentDate", e.target.value)}
                            />
                        </FormField>
                    </div>
                </CardContent>
            </Card>

            {/* KYC Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">KYC Information</CardTitle>
                    <CardDescription>Identity and address verification details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <FormField label="Date of Birth" error={errors.dateOfBirth}>
                        <Input
                            type="date"
                            value={formData.dateOfBirth}
                            onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                        />
                    </FormField>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="Aadhaar Number" error={errors.aadhaarNumber} hint="Optional - 12 digits">
                            <Input
                                placeholder="123456789012"
                                value={formData.aadhaarNumber}
                                onChange={(e) => handleChange("aadhaarNumber", e.target.value.replace(/\D/g, "").slice(0, 12))}
                                className="font-mono"
                                maxLength={12}
                            />
                        </FormField>

                        <FormField label="Passport Number" error={errors.passportNumber} hint="Optional">
                            <Input
                                placeholder="J1234567"
                                value={formData.passportNumber}
                                onChange={(e) => handleChange("passportNumber", e.target.value.toUpperCase())}
                                className="font-mono uppercase"
                            />
                        </FormField>
                    </div>

                    <Separator className="my-4" />

                    <FormField label="Permanent Address" required error={errors.permanentAddress}>
                        <Textarea
                            placeholder="Full permanent address as per KYC documents"
                            value={formData.permanentAddress}
                            onChange={(e) => handleChange("permanentAddress", e.target.value)}
                            className="min-h-[80px]"
                        />
                    </FormField>

                    <div className="grid grid-cols-3 gap-4">
                        <FormField label="City" required error={errors.city}>
                            <Input
                                placeholder="City"
                                value={formData.city}
                                onChange={(e) => handleChange("city", e.target.value)}
                            />
                        </FormField>

                        <FormField label="State" required error={errors.state}>
                            <Select
                                value={formData.state}
                                onValueChange={(value) => handleSelectChange("state", value)}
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

                        <FormField label="PIN Code" required error={errors.pincode}>
                            <Input
                                placeholder="560001"
                                value={formData.pincode}
                                onChange={(e) => handleChange("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                                className="font-mono"
                                maxLength={6}
                            />
                        </FormField>
                    </div>
                </CardContent>
            </Card>

            {/* Ownership/Shares */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Ownership / Shares</CardTitle>
                    <CardDescription>Optional shareholding information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="Shareholding Percentage" error={errors.shareholdingPercentage} hint="0-100%">
                            <Input
                                type="number"
                                placeholder="10"
                                value={formData.shareholdingPercentage}
                                onChange={(e) => handleChange("shareholdingPercentage", e.target.value)}
                                min={0}
                                max={100}
                                step={0.01}
                            />
                        </FormField>

                        <FormField label="Category" error={errors.category}>
                            <Select
                                value={formData.category}
                                onValueChange={(value) => handleSelectChange("category", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {CATEGORY_OPTIONS.map((option) => (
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
        </div>
    );

    // Dialog mode content
    if (isDialog) {
        return (
            <div className="space-y-4">
                {renderFormContent()}
                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button variant="outline" onClick={onCancel} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="size-4 mr-2 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Check className="size-4 mr-1" />
                                {directorId ? "Update Director" : "Add Director"}
                            </>
                        )}
                    </Button>
                </div>
            </div>
        );
    }

    // Full page mode
    return (
        <div className="max-w-3xl mx-auto p-6">
            <div className="mb-6">
                <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <User className="size-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-heading font-semibold">
                            {directorId ? "Edit Director" : "Add New Director"}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {directorId ? "Update director information" : "Add a new director to the company"}
                        </p>
                    </div>
                </div>
            </div>

            {renderFormContent()}

            <div className="flex justify-end gap-2 pt-6 mt-6 border-t">
                <Button variant="outline" onClick={onCancel} disabled={isLoading}>
                    Cancel
                </Button>
                <Button onClick={handleSubmit} disabled={isLoading}>
                    {isLoading ? (
                        <>
                            <Loader2 className="size-4 mr-2 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Check className="size-4 mr-1" />
                            {directorId ? "Update Director" : "Add Director"}
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
}

// ============================================================================
// Export
// ============================================================================

export default DirectorForm;
