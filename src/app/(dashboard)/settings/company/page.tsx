"use client";

import React, { useState } from "react";
import {
    Building2, MapPin, Users, FileText, Download, Trash2,
    ChevronRight, AlertTriangle, CheckCircle, X, Edit2, Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { MOCK_COMPANIES, MOCK_USERS } from "@/lib/mock-data";
import { COMPANY_TYPE_LABELS, Branch } from "@/lib/company-data";

export default function CompanySettingsPage() {
    const company = MOCK_COMPANIES[0];
    const [isEditing, setIsEditing] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [companyForm, setCompanyForm] = useState({
        name: company.name,
        address: company.address,
        city: company.city,
        state: company.state,
        pincode: company.pincode,
    });

    // Mock branches data
    const branches: Branch[] = [
        {
            id: "branch_1",
            name: "Registered Office",
            address: "Indiranagar, 100 Feet Road",
            city: "Bengaluru",
            state: "Karnataka",
            pincode: "560038",
            gstin: "29ABCDE1234F1Z5",
            managerName: "Jnanesh Shetty",
            isRegisteredOffice: true,
        },
        {
            id: "branch_2",
            name: "Development Center",
            address: "Koramangala, 5th Block",
            city: "Bengaluru",
            state: "Karnataka",
            pincode: "560095",
            managerName: "Vikram Nair",
            isRegisteredOffice: false,
        },
    ];

    // Mock authorized signatories
    const signatories = [
        { name: "Jnanesh Shetty", designation: "Managing Director", din: "12345678" },
        { name: "Ananya Rao", designation: "Head of Legal", din: "87654321" },
    ];

    const handleSave = () => {
        // In a real app, this would save to backend
        setIsEditing(false);
    };

    const handleDeleteCompany = () => {
        // In a real app, this would delete the company
        setShowDeleteConfirm(false);
    };

    const handleDownloadData = () => {
        // In a real app, this would generate and download company data
        console.log("Downloading company data...");
    };

    return (
        <div className="p-6 space-y-6">
            {/* Page Header */}
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-xl font-semibold text-foreground">Company Settings</h1>
                        <p className="text-sm text-muted-foreground">Manage your company profile and registrations</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {!isEditing ? (
                        <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                            <Edit2 className="w-4 h-4 mr-1.5" />
                            Edit
                        </Button>
                    ) : (
                        <>
                            <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                                Cancel
                            </Button>
                            <Button size="sm" onClick={handleSave}>
                                Save Changes
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Company Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                        Company Information
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isEditing ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground">Company Name</label>
                                <Input
                                    value={companyForm.name}
                                    onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground">Company Type</label>
                                <Input value={COMPANY_TYPE_LABELS[company.type]} disabled />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-medium text-foreground">Address</label>
                                <Input
                                    value={companyForm.address}
                                    onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground">City</label>
                                <Input
                                    value={companyForm.city}
                                    onChange={(e) => setCompanyForm({ ...companyForm, city: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground">State</label>
                                <Input
                                    value={companyForm.state}
                                    onChange={(e) => setCompanyForm({ ...companyForm, state: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground">Pincode</label>
                                <Input
                                    value={companyForm.pincode}
                                    onChange={(e) => setCompanyForm({ ...companyForm, pincode: e.target.value })}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Company Name</p>
                                <p className="text-sm font-medium text-foreground">{company.name}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Company Type</p>
                                <p className="text-sm font-medium text-foreground">{COMPANY_TYPE_LABELS[company.type]}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Industry</p>
                                <p className="text-sm font-medium text-foreground">{company.industry}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Company Size</p>
                                <p className="text-sm font-medium text-foreground">{company.size} employees</p>
                            </div>
                            <div className="md:col-span-2">
                                <p className="text-xs text-muted-foreground mb-1">Registered Address</p>
                                <p className="text-sm font-medium text-foreground">
                                    {company.address}, {company.city}, {company.state} - {company.pincode}
                                </p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Government Registrations */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        Government Registrations
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* CIN */}
                        <div className="p-4 rounded-lg border border-border bg-card">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-xs text-muted-foreground">CIN</p>
                                <Badge variant="secondary" className="text-xs">MCA</Badge>
                            </div>
                            <p className="text-sm font-mono font-medium text-foreground">{company.cin}</p>
                            <p className="text-xs text-muted-foreground mt-1">Corporate Identity Number</p>
                        </div>

                        {/* GSTIN */}
                        <div className="p-4 rounded-lg border border-border bg-card">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-xs text-muted-foreground">GSTIN</p>
                                <Badge variant="secondary" className="text-xs">GST</Badge>
                            </div>
                            <p className="text-sm font-mono font-medium text-foreground">{company.gstin}</p>
                            <p className="text-xs text-muted-foreground mt-1">Goods & Services Tax ID</p>
                        </div>

                        {/* PAN */}
                        <div className="p-4 rounded-lg border border-border bg-card">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-xs text-muted-foreground">PAN</p>
                                <Badge variant="secondary" className="text-xs">Income Tax</Badge>
                            </div>
                            <p className="text-sm font-mono font-medium text-foreground">{company.pan}</p>
                            <p className="text-xs text-muted-foreground mt-1">Permanent Account Number</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Authorized Signatories */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        Authorized Signatories
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {signatories.map((signatory, index) => (
                            <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-border">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                        <span className="text-xs font-medium text-primary">
                                            {signatory.name.split(" ").map(n => n[0]).join("")}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-foreground">{signatory.name}</p>
                                        <p className="text-xs text-muted-foreground">{signatory.designation} · DIN: {signatory.din}</p>
                                    </div>
                                </div>
                                <Badge variant="outline" className="text-xs">Authorized</Badge>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Branch Offices */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            Branch Offices
                        </CardTitle>
                        <Button variant="outline" size="sm">
                            <Plus className="w-4 h-4 mr-1" />
                            Add Branch
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {branches.map((branch) => (
                            <div key={branch.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                                <div className="flex items-start gap-3">
                                    <div className={cn(
                                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                                        branch.isRegisteredOffice ? "bg-primary/10" : "bg-muted"
                                    )}>
                                        <MapPin className={cn(
                                            "w-4 h-4",
                                            branch.isRegisteredOffice ? "text-primary" : "text-muted-foreground"
                                        )} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-medium text-foreground">{branch.name}</p>
                                            {branch.isRegisteredOffice && (
                                                <Badge variant="default" className="text-xs">Registered</Badge>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {branch.address}, {branch.city}, {branch.state} - {branch.pincode}
                                        </p>
                                        {branch.gstin && (
                                            <p className="text-xs text-muted-foreground">GSTIN: {branch.gstin}</p>
                                        )}
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon-sm">
                                    <ChevronRight className="w-4 h-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Data & Actions */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-destructive" />
                        Data & Danger Zone
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Download Company Data */}
                    <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                        <div>
                            <p className="text-sm font-medium text-foreground">Download Company Data</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Export all company documents, contracts, and compliance data as a ZIP file
                            </p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleDownloadData}>
                            <Download className="w-4 h-4 mr-1.5" />
                            Download
                        </Button>
                    </div>

                    <Separator />

                    {/* Delete Company */}
                    <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/50 bg-destructive/5">
                        <div>
                            <p className="text-sm font-medium text-destructive">Delete Company</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Permanently delete your company and all associated data. This action cannot be undone.
                            </p>
                        </div>
                        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                            <DialogTrigger>
                                <Button variant="destructive" size="sm">
                                    <Trash2 className="w-4 h-4 mr-1.5" />
                                    Delete
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Delete Company</DialogTitle>
                                    <DialogDescription>
                                        Are you sure you want to delete {company.name}? This will permanently remove all contracts, documents, compliance records, and team data.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                                    <div className="flex items-center gap-2 text-destructive">
                                        <AlertTriangle className="w-4 h-4" />
                                        <p className="text-sm font-medium">This action cannot be undone</p>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                                        Cancel
                                    </Button>
                                    <Button variant="destructive" onClick={handleDeleteCompany}>
                                        Yes, Delete Company
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}