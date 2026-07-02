"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ContractWizard } from "@/components/contracts/ContractWizard";
import { useCompany } from "@/components/providers/CompanyProvider";

export default function NewContractPage() {
    const router = useRouter();
    const { company, getAIContext } = useCompany();

    const handleComplete = (contract: unknown) => {
        // In a real app, save to backend
        console.log("Contract generated:", contract);
        router.push("/contracts");
    };

    const handleCancel = () => {
        router.push("/contracts");
    };

    return (
        <div className="h-[calc(100vh-4rem)] overflow-hidden">
            <ContractWizard
                companyData={getAIContext()}
                onComplete={handleComplete}
                onCancel={handleCancel}
            />
        </div>
    );
}
