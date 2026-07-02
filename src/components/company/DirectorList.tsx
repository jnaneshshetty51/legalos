"use client";

import React, { useState, useCallback, useEffect } from "react";
import {
    User,
    Plus,
    Edit2,
    Trash2,
    AlertCircle,
    ShieldCheck,
    Loader2,
    UserCog,
    Building2,
    X,
    MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DirectorForm, DirectorFormData } from "./DirectorForm";

// ============================================================================
// Types
// ============================================================================

export interface Director {
    id: string;
    companyId: string;
    fullName: string;
    din: string;
    pan: string;
    email: string;
    phone: string;
    designation: string;
    appointmentDate: string;
    dateOfBirth?: string;
    aadhaarNumber?: string;
    passportNumber?: string;
    permanentAddress?: string;
    city?: string;
    state?: string;
    pincode?: string;
    shareholdingPercentage?: number;
    category?: string;
    kycStatus: KYCStatusType;
    createdAt: string;
    updatedAt: string;
}

export type KYCStatusType = "complete" | "pending" | "overdue";

export interface DirectorListProps {
    /** Company ID for API calls */
    companyId: string;
    /** Initial directors data (for display without fetching) */
    initialDirectors?: Director[];
    /** Callback when directors are updated */
    onDirectorsChange?: (directors: Director[]) => void;
    /** Callback when a director is selected for editing */
    onEditDirector?: (director: Director) => void;
}

// ============================================================================
// Helper Components
// ============================================================================

interface KYCStatusBadgeProps {
    status: KYCStatusType;
}

function KYCStatusBadge({ status }: KYCStatusBadgeProps) {
    switch (status) {
        case "complete":
            return (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1">
                    <ShieldCheck className="size-3" />
                    KYC Complete
                </Badge>
            );
        case "pending":
            return (
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 gap-1">
                    <AlertCircle className="size-3" />
                    KYC Pending
                </Badge>
            );
        case "overdue":
            return (
                <Badge variant="destructive" className="gap-1">
                    <AlertCircle className="size-3" />
                    KYC Overdue
                </Badge>
            );
        default:
            return null;
    }
}

interface DesignationBadgeProps {
    designation: string;
}

function DesignationBadge({ designation }: DesignationBadgeProps) {
    const labels: Record<string, string> = {
        managing_director: "MD",
        whole_time_director: "WTD",
        independent_director: "ID",
        nominee_director: "ND",
        additional_director: "AD",
    };

    const colors: Record<string, string> = {
        managing_director: "bg-purple-100 text-purple-800",
        whole_time_director: "bg-blue-100 text-blue-800",
        independent_director: "bg-green-100 text-green-800",
        nominee_director: "bg-orange-100 text-orange-800",
        additional_director: "bg-gray-100 text-gray-800",
    };

    return (
        <Badge className={colors[designation] || "bg-gray-100 text-gray-800"}>
            {labels[designation] || designation}
        </Badge>
    );
}

// ============================================================================
// Main Component
// ============================================================================

export function DirectorList({
    companyId,
    initialDirectors = [],
    onDirectorsChange,
    onEditDirector,
}: DirectorListProps) {
    const [directors, setDirectors] = useState<Director[]>(initialDirectors);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(!initialDirectors.length);
    const [error, setError] = useState<string | null>(null);

    // Dialog states
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedDirector, setSelectedDirector] = useState<Director | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch directors from API
    const fetchDirectors = useCallback(async () => {
        if (!companyId) return;

        setIsFetching(true);
        setError(null);

        try {
            const response = await fetch(`/api/companies/${companyId}/directors`);
            const result = await response.json();

            if (result.success) {
                setDirectors(result.data || []);
                onDirectorsChange?.(result.data || []);
            } else {
                setError(result.error || "Failed to fetch directors");
            }
        } catch (err) {
            console.error("Fetch directors error:", err);
            setError("Network error. Please try again.");
        } finally {
            setIsFetching(false);
        }
    }, [companyId, onDirectorsChange]);

    // Initial fetch
    useEffect(() => {
        if (!initialDirectors.length) {
            fetchDirectors();
        }
    }, [fetchDirectors, initialDirectors.length]);

    // Handle add success
    const handleAddSuccess = useCallback((data: DirectorFormData, directorId?: string) => {
        const newDirector: Director = {
            id: directorId || `temp-${Date.now()}`,
            companyId,
            fullName: data.fullName,
            din: data.din,
            pan: data.pan,
            email: data.email,
            phone: `+91 ${data.phone}`,
            designation: data.designation,
            appointmentDate: data.appointmentDate,
            dateOfBirth: data.dateOfBirth,
            aadhaarNumber: data.aadhaarNumber,
            passportNumber: data.passportNumber,
            permanentAddress: data.permanentAddress,
            city: data.city,
            state: data.state,
            pincode: data.pincode,
            shareholdingPercentage: data.shareholdingPercentage ? parseFloat(data.shareholdingPercentage) : undefined,
            category: data.category,
            kycStatus: data.dateOfBirth && data.pan && data.permanentAddress ? "complete" : "pending",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        setDirectors((prev) => [...prev, newDirector]);
        onDirectorsChange?.([...directors, newDirector]);
        setShowAddDialog(false);
    }, [companyId, directors, onDirectorsChange]);

    // Handle edit success
    const handleEditSuccess = useCallback((data: DirectorFormData, directorId?: string) => {
        if (!selectedDirector) return;

        const updatedDirector: Director = {
            ...selectedDirector,
            fullName: data.fullName,
            din: data.din,
            pan: data.pan,
            email: data.email,
            phone: `+91 ${data.phone}`,
            designation: data.designation,
            appointmentDate: data.appointmentDate,
            dateOfBirth: data.dateOfBirth,
            aadhaarNumber: data.aadhaarNumber,
            passportNumber: data.passportNumber,
            permanentAddress: data.permanentAddress,
            city: data.city,
            state: data.state,
            pincode: data.pincode,
            shareholdingPercentage: data.shareholdingPercentage ? parseFloat(data.shareholdingPercentage) : undefined,
            category: data.category,
            kycStatus: data.dateOfBirth && data.pan && data.permanentAddress ? "complete" : "pending",
            updatedAt: new Date().toISOString(),
        };

        setDirectors((prev) => prev.map((d) => d.id === selectedDirector.id ? updatedDirector : d));
        onDirectorsChange?.(directors.map((d) => d.id === selectedDirector.id ? updatedDirector : d));
        onEditDirector?.(updatedDirector);
        setShowEditDialog(false);
        setSelectedDirector(null);
    }, [selectedDirector, directors, onDirectorsChange, onEditDirector]);

    // Handle delete
    const handleDelete = useCallback(async () => {
        if (!selectedDirector) return;

        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/companies/${companyId}/directors/${selectedDirector.id}`, {
                method: "DELETE",
            });

            const result = await response.json();

            if (result.success) {
                setDirectors((prev) => prev.filter((d) => d.id !== selectedDirector.id));
                onDirectorsChange?.(directors.filter((d) => d.id !== selectedDirector.id));
                setShowDeleteDialog(false);
                setSelectedDirector(null);
            } else {
                setError(result.error || "Failed to delete director");
            }
        } catch (err) {
            console.error("Delete director error:", err);
            setError("Network error. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }, [selectedDirector, companyId, directors, onDirectorsChange]);

    // Open edit dialog
    const handleEditClick = useCallback((director: Director) => {
        setSelectedDirector(director);
        setShowEditDialog(true);
    }, []);

    // Open delete dialog
    const handleDeleteClick = useCallback((director: Director) => {
        setSelectedDirector(director);
        setShowDeleteDialog(true);
    }, []);

    // Calculate KYC summary
    const kycSummary = {
        complete: directors.filter((d) => d.kycStatus === "complete").length,
        pending: directors.filter((d) => d.kycStatus === "pending").length,
        overdue: directors.filter((d) => d.kycStatus === "overdue").length,
    };

    // Loading state
    if (isFetching) {
        return (
            <Card>
                <CardContent className="flex items-center justify-center py-12">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="size-5 animate-spin" />
                        <span>Loading directors...</span>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Empty state
    if (!directors.length && !isFetching) {
        return (
            <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                    <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-4">
                        <User className="size-6 text-muted-foreground" />
                    </div>
                    <h3 className="font-medium text-lg mb-1">No Directors Added</h3>
                    <p className="text-sm text-muted-foreground text-center mb-4 max-w-sm">
                        Add directors to your company to meet compliance requirements and enable proper governance tracking.
                    </p>
                    <Button onClick={() => setShowAddDialog(true)}>
                        <Plus className="size-4 mr-1" />
                        Add First Director
                    </Button>

                    {/* Add Director Dialog */}
                    <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Add New Director</DialogTitle>
                                <DialogDescription>
                                    Enter the director's details to add them to your company.
                                </DialogDescription>
                            </DialogHeader>
                            <DirectorForm
                                companyId={companyId}
                                onSuccess={handleAddSuccess}
                                onCancel={() => setShowAddDialog(false)}
                                isDialog
                            />
                        </DialogContent>
                    </Dialog>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header with summary */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold">Directors ({directors.length})</h2>
                    <p className="text-sm text-muted-foreground">
                        {kycSummary.complete} complete, {kycSummary.pending} pending, {kycSummary.overdue} overdue
                    </p>
                </div>
                <Button onClick={() => setShowAddDialog(true)}>
                    <Plus className="size-4 mr-1" />
                    Add Director
                </Button>
            </div>

            {/* KYC Reminder Banner */}
            {(kycSummary.pending > 0 || kycSummary.overdue > 0) && (
                <Card className="bg-amber-50 border-amber-200">
                    <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="size-5 text-amber-600 mt-0.5" />
                            <div>
                                <p className="font-medium text-sm text-amber-800">
                                    Director KYC Reminder
                                </p>
                                <p className="text-xs text-amber-700 mt-0.5">
                                    {kycSummary.pending > 0 && `${kycSummary.pending} director(s) have pending KYC verification. `}
                                    {kycSummary.overdue > 0 && `${kycSummary.overdue} director(s) have overdue KYC. `}
                                    Complete KYC to ensure compliance with MCA regulations.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Directors List */}
            <div className="grid gap-3">
                {directors.map((director) => (
                    <Card key={director.id} className="hover:bg-muted/50 transition-colors">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    {/* Avatar */}
                                    <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                                        <span className="text-sm font-medium text-primary">
                                            {director.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                                        </span>
                                    </div>

                                    {/* Info */}
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-medium">{director.fullName}</h3>
                                            <DesignationBadge designation={director.designation} />
                                            <KYCStatusBadge status={director.kycStatus} />
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            <span className="font-mono">DIN: {director.din}</span>
                                            <span>{director.email}</span>
                                            {director.shareholdingPercentage && (
                                                <span>{director.shareholdingPercentage}% stake</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger>
                                        <Button variant="ghost" size="icon">
                                            <MoreHorizontal className="size-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => handleEditClick(director)}>
                                            <Edit2 className="size-4 mr-2" />
                                            Edit Director
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => handleDeleteClick(director)}
                                            className="text-destructive focus:text-destructive"
                                        >
                                            <Trash2 className="size-4 mr-2" />
                                            Delete Director
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Edit Dialog */}
            <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Director</DialogTitle>
                        <DialogDescription>
                            Update director information.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedDirector && (
                        <DirectorForm
                            companyId={companyId}
                            directorId={selectedDirector.id}
                            initialData={{
                                fullName: selectedDirector.fullName,
                                din: selectedDirector.din,
                                pan: selectedDirector.pan,
                                email: selectedDirector.email,
                                phone: selectedDirector.phone.replace(/^\+91\s*/, ""),
                                designation: selectedDirector.designation as any,
                                appointmentDate: selectedDirector.appointmentDate,
                                dateOfBirth: selectedDirector.dateOfBirth || "",
                                aadhaarNumber: selectedDirector.aadhaarNumber || "",
                                passportNumber: selectedDirector.passportNumber || "",
                                permanentAddress: selectedDirector.permanentAddress || "",
                                city: selectedDirector.city || "",
                                state: selectedDirector.state || "",
                                pincode: selectedDirector.pincode || "",
                                shareholdingPercentage: selectedDirector.shareholdingPercentage?.toString() || "",
                                category: (selectedDirector.category as any) || "individual",
                            }}
                            onSuccess={handleEditSuccess}
                            onCancel={() => {
                                setShowEditDialog(false);
                                setSelectedDirector(null);
                            }}
                            isDialog
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Director</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete {selectedDirector?.fullName}? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowDeleteDialog(false);
                                setSelectedDirector(null);
                            }}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="size-4 mr-2 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="size-4 mr-1" />
                                    Delete Director
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add Director Dialog */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Add New Director</DialogTitle>
                        <DialogDescription>
                            Enter the director's details to add them to your company.
                        </DialogDescription>
                    </DialogHeader>
                    <DirectorForm
                        companyId={companyId}
                        onSuccess={handleAddSuccess}
                        onCancel={() => setShowAddDialog(false)}
                        isDialog
                    />
                </DialogContent>
            </Dialog>

            {/* Error Toast */}
            {error && (
                <div className="fixed bottom-4 right-4 bg-destructive text-destructive-foreground px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
                    <AlertCircle className="size-4" />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-2">
                        <X className="size-4" />
                    </button>
                </div>
            )}
        </div>
    );
}

// ============================================================================
// Export
// ============================================================================

export default DirectorList;
