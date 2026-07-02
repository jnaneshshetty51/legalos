"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import {
    CompanyData,
    initialCompanyData,
    Director,
    Branch,
    Employee,
    LegalContact,
    CompliancePreferences,
    DocumentUpload,
    RegisteredOffice,
    IndianCompanyType,
    generateId,
} from "@/lib/company-data";

interface CompanyContextType {
    company: Partial<CompanyData>;
    currentStep: number;
    isLoading: boolean;
    isComplete: boolean;
    error: string | null;

    // Step navigation
    setCurrentStep: (step: number) => void;
    nextStep: () => void;
    prevStep: () => void;

    // Company profile updates
    updateCompanyProfile: (data: Partial<CompanyData>) => void;

    // Government information updates
    updateGovernmentInfo: (data: Partial<CompanyData>) => void;

    // Directors
    addDirector: (director: Omit<Director, "id">) => void;
    updateDirector: (id: string, director: Partial<Director>) => void;
    removeDirector: (id: string) => void;

    // Registered Office
    updateRegisteredOffice: (office: RegisteredOffice) => void;

    // Branches
    addBranch: (branch: Omit<Branch, "id">) => void;
    updateBranch: (id: string, branch: Partial<Branch>) => void;
    removeBranch: (id: string) => void;

    // Company type config
    updateCompanyTypeConfig: (config: Partial<CompanyData["companyTypeConfig"]>) => void;

    // Industry
    updateIndustry: (industry: string) => void;

    // Employees
    addEmployee: (employee: Omit<Employee, "id">) => void;
    updateEmployee: (id: string, employee: Partial<Employee>) => void;
    removeEmployee: (id: string) => void;

    // Legal Contacts
    addLegalContact: (contact: Omit<LegalContact, "id">) => void;
    updateLegalContact: (id: string, contact: Partial<LegalContact>) => void;
    removeLegalContact: (id: string) => void;

    // Compliance Preferences
    updateCompliancePreferences: (prefs: CompliancePreferences) => void;

    // Documents
    addDocument: (doc: Omit<DocumentUpload, "id">) => void;
    updateDocument: (id: string, doc: Partial<DocumentUpload>) => void;
    removeDocument: (id: string) => void;

    // Completion
    completeSetup: () => Promise<void>;

    // Reset
    resetCompany: () => void;

    // Get AI context for use in contracts, policies, etc.
    getAIContext: () => Record<string, unknown>;
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

export function CompanyProvider({ children }: { children: ReactNode }) {
    const [company, setCompany] = useState<Partial<CompanyData>>(initialCompanyData);
    const [currentStep, setCurrentStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const updateCompanyProfile = useCallback((data: Partial<CompanyData>) => {
        setCompany((prev) => ({ ...prev, ...data }));
    }, []);

    const updateGovernmentInfo = useCallback((data: Partial<CompanyData>) => {
        setCompany((prev) => ({ ...prev, ...data }));
    }, []);

    const addDirector = useCallback((director: Omit<Director, "id">) => {
        const newDirector: Director = { ...director, id: generateId() };
        setCompany((prev) => ({
            ...prev,
            directors: [...(prev.directors || []), newDirector],
        }));
    }, []);

    const updateDirector = useCallback((id: string, director: Partial<Director>) => {
        setCompany((prev) => ({
            ...prev,
            directors: (prev.directors || []).map((d) =>
                d.id === id ? { ...d, ...director } : d
            ),
        }));
    }, []);

    const removeDirector = useCallback((id: string) => {
        setCompany((prev) => ({
            ...prev,
            directors: (prev.directors || []).filter((d) => d.id !== id),
        }));
    }, []);

    const updateRegisteredOffice = useCallback((office: RegisteredOffice) => {
        setCompany((prev) => ({ ...prev, registeredOffice: office }));
    }, []);

    const addBranch = useCallback((branch: Omit<Branch, "id">) => {
        const newBranch: Branch = { ...branch, id: generateId() };
        setCompany((prev) => ({
            ...prev,
            branches: [...(prev.branches || []), newBranch],
        }));
    }, []);

    const updateBranch = useCallback((id: string, branch: Partial<Branch>) => {
        setCompany((prev) => ({
            ...prev,
            branches: (prev.branches || []).map((b) =>
                b.id === id ? { ...b, ...branch } : b
            ),
        }));
    }, []);

    const removeBranch = useCallback((id: string) => {
        setCompany((prev) => ({
            ...prev,
            branches: (prev.branches || []).filter((b) => b.id !== id),
        }));
    }, []);

    const updateCompanyTypeConfig = useCallback(
        (config: Partial<CompanyData["companyTypeConfig"]>) => {
            setCompany((prev) => ({
                ...prev,
                companyTypeConfig: { ...prev.companyTypeConfig, ...config },
            }));
        },
        []
    );

    const updateIndustry = useCallback((industry: string) => {
        setCompany((prev) => ({ ...prev, industry }));
    }, []);

    const addEmployee = useCallback((employee: Omit<Employee, "id">) => {
        const newEmployee: Employee = { ...employee, id: generateId() };
        setCompany((prev) => ({
            ...prev,
            employees: [...(prev.employees || []), newEmployee],
        }));
    }, []);

    const updateEmployee = useCallback((id: string, employee: Partial<Employee>) => {
        setCompany((prev) => ({
            ...prev,
            employees: (prev.employees || []).map((e) =>
                e.id === id ? { ...e, ...employee } : e
            ),
        }));
    }, []);

    const removeEmployee = useCallback((id: string) => {
        setCompany((prev) => ({
            ...prev,
            employees: (prev.employees || []).filter((e) => e.id !== id),
        }));
    }, []);

    const addLegalContact = useCallback((contact: Omit<LegalContact, "id">) => {
        const newContact: LegalContact = { ...contact, id: generateId() };
        setCompany((prev) => ({
            ...prev,
            legalContacts: [...(prev.legalContacts || []), newContact],
        }));
    }, []);

    const updateLegalContact = useCallback(
        (id: string, contact: Partial<LegalContact>) => {
            setCompany((prev) => ({
                ...prev,
                legalContacts: (prev.legalContacts || []).map((c) =>
                    c.id === id ? { ...c, ...contact } : c
                ),
            }));
        },
        []
    );

    const removeLegalContact = useCallback((id: string) => {
        setCompany((prev) => ({
            ...prev,
            legalContacts: (prev.legalContacts || []).filter((c) => c.id !== id),
        }));
    }, []);

    const updateCompliancePreferences = useCallback((prefs: CompliancePreferences) => {
        setCompany((prev) => ({ ...prev, compliancePreferences: prefs }));
    }, []);

    const addDocument = useCallback((doc: Omit<DocumentUpload, "id">) => {
        const newDoc: DocumentUpload = { ...doc, id: generateId() };
        setCompany((prev) => ({
            ...prev,
            documents: [...(prev.documents || []), newDoc],
        }));
    }, []);

    const updateDocument = useCallback(
        (id: string, doc: Partial<DocumentUpload>) => {
            setCompany((prev) => ({
                ...prev,
                documents: (prev.documents || []).map((d) =>
                    d.id === id ? { ...d, ...doc } : d
                ),
            }));
        },
        []
    );

    const removeDocument = useCallback((id: string) => {
        setCompany((prev) => ({
            ...prev,
            documents: (prev.documents || []).filter((d) => d.id !== id),
        }));
    }, []);

    const completeSetup = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const office = company.registeredOffice;
            const payload = {
                name: company.brandName || company.legalName || "",
                legalName: company.legalName || "",
                brandName: company.brandName || company.legalName || "",
                companyType: company.companyType || "private_limited",
                gstin: company.gstin || undefined,
                pan: company.pan || undefined,
                cin: company.cin || undefined,
                state: office?.state || "",
                address: office?.address || "",
                city: office?.city || "",
                pincode: office?.pincode || "",
                industry: company.industry || undefined,
                foundedDate: company.dateOfIncorporation || undefined,
                aiPreferences: {
                    defaultJurisdiction: company.aiContext?.jurisdiction || "Delhi",
                    defaultArbitrationCity: "New Delhi",
                    standardNoticePeriod: company.aiContext?.defaultNoticePeriod || "30 days",
                    preferredClauses: company.aiContext?.standardClauses || [],
                    approvedTemplates: company.aiContext?.approvedTemplates || [],
                },
            };

            const res = await fetch("/api/companies", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to save your company");
            }

            setCompany((prev) => ({
                ...prev,
                id: data.data.id,
                setupCompleted: true,
                setupCompletedAt: new Date(),
            }));
            setIsComplete(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to save your company");
        } finally {
            setIsLoading(false);
        }
    }, [company]);

    const resetCompany = useCallback(() => {
        setCompany(initialCompanyData);
        setCurrentStep(1);
        setIsComplete(false);
        setError(null);
    }, []);

    const nextStep = useCallback(() => {
        setCurrentStep((prev) => Math.min(prev + 1, 11));
    }, []);

    const prevStep = useCallback(() => {
        setCurrentStep((prev) => Math.max(prev - 1, 1));
    }, []);

    const getAIContext = useCallback((): Record<string, unknown> => {
        return {
            companyName: company.legalName,
            brandName: company.brandName,
            companyType: company.companyType,
            industry: company.industry,
            gstin: company.gstin,
            pan: company.pan,
            cin: company.cin,
            tan: company.tan,
            registeredOffice: company.registeredOffice,
            directors: company.directors,
            branches: company.branches,
            employees: company.employees,
            legalContacts: company.legalContacts,
            compliancePreferences: company.compliancePreferences,
            website: company.website,
            email: company.email,
            phone: company.phone,
            jurisdiction: "India",
            financialYear: "April-March",
            currency: "INR",
        };
    }, [company]);

    return (
        <CompanyContext.Provider
            value={{
                company,
                currentStep,
                isLoading,
                isComplete,
                error,
                setCurrentStep,
                nextStep,
                prevStep,
                updateCompanyProfile,
                updateGovernmentInfo,
                addDirector,
                updateDirector,
                removeDirector,
                updateRegisteredOffice,
                addBranch,
                updateBranch,
                removeBranch,
                updateCompanyTypeConfig,
                updateIndustry,
                addEmployee,
                updateEmployee,
                removeEmployee,
                addLegalContact,
                updateLegalContact,
                removeLegalContact,
                updateCompliancePreferences,
                addDocument,
                updateDocument,
                removeDocument,
                completeSetup,
                resetCompany,
                getAIContext,
            }}
        >
            {children}
        </CompanyContext.Provider>
    );
}

export function useCompany() {
    const context = useContext(CompanyContext);
    if (context === undefined) {
        throw new Error("useCompany must be used within a CompanyProvider");
    }
    return context;
}
