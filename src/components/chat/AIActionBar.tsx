"use client";

import React from "react";
import {
    MessageCircle,
    Search,
    FileCheck,
    FilePlus,
    AlignLeft,
    RefreshCw,
    GitCompare,
    HelpCircle,
    Wand2,
    BarChart3,
    Scale,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AIActionMode, AI_ACTION_MODES } from "@/lib/mock-data";

interface AIActionBarProps {
    selectedMode: AIActionMode;
    onModeChange: (mode: AIActionMode) => void;
}

// Legal Question Templates for quick access
export const LEGAL_QUESTION_TEMPLATES = [
    {
        id: "clause_meaning",
        label: "What does this clause mean?",
        query: "Explain this clause in simple terms: ",
        icon: "HelpCircle"
    },
    {
        id: "indian_compliance",
        label: "Is this compliant with Indian law?",
        query: "Is this compliant with Indian law? Check against relevant acts: ",
        icon: "Scale"
    },
    {
        id: "risk_analysis",
        label: "What are the risks?",
        query: "What are the legal risks in this document? Identify: ",
        icon: "BarChart3"
    },
    {
        id: "improvements",
        label: "Suggest improvements",
        query: "Suggest improvements to make this more protective: ",
        icon: "Wand2"
    },
    {
        id: "compare_terms",
        label: "Compare with standard terms",
        query: "Compare this with standard Indian contract terms: ",
        icon: "GitCompare"
    },
];

// Indian Legal Context - Relevant Acts and Sections
export const INDIAN_LEGAL_REFERENCES = {
    contract_act: {
        name: "Indian Contract Act, 1872",
        sections: ["Section 27 - Agreement in restraint of trade", "Section 28 - Agreements void for uncertainty", "Section 30 - Agreements by way of wager", "Section 73 - Compensation for breach of contract", "Section 74 - Compensation for breach of contract where penalty stipulated"],
    },
    companies_act: {
        name: "Companies Act, 2013",
        sections: ["Section 180 - Restrictions on powers", "Section 188 - Related party transactions", "Section 190 - Contract of employment with managing directors", "Section 194 - Restrictions on transfer of shares"],
    },
    gst_act: {
        name: "CGST Act, 2017",
        sections: ["Section 16 - Eligibility for input tax credit", "Section 17 - Apportionment of credit", "Section 34 - Credit notes", "Section 39 - Returns", "Section 51 - Tax deducted at source"],
    },
    tds: {
        name: "Income Tax Act, 1961",
        sections: ["Section 194A - TDS on interest", "Section 194C - TDS on contractor payments", "Section 194H - TDS on commission", "Section 194J - TDS on professional fees", "Section 194O - TDS on e-commerce transactions"],
    },
    employment: {
        name: "Industrial Relations Code, 2020",
        sections: ["Section 20 - Notice of termination", "Section 23 - Conditions for termination", "Section 27 - Restriction on termination"],
    },
    ip: {
        name: "Trade Marks Act, 1999",
        sections: ["Section 9 - Absolute grounds for refusal", "Section 11 - Relative grounds for refusal", "Section 18 - Application for registration", "Section 28 - Rights conferred by registration"],
    },
};

const ACTION_ICONS: Record<string, React.ReactNode> = {
    MessageCircle: <MessageCircle className="w-4 h-4" />,
    Search: <Search className="w-4 h-4" />,
    FileCheck: <FileCheck className="w-4 h-4" />,
    FilePlus: <FilePlus className="w-4 h-4" />,
    AlignLeft: <AlignLeft className="w-4 h-4" />,
    RefreshCw: <RefreshCw className="w-4 h-4" />,
    GitCompare: <GitCompare className="w-4 h-4" />,
    HelpCircle: <HelpCircle className="w-4 h-4" />,
    Wand2: <Wand2 className="w-4 h-4" />,
    BarChart3: <BarChart3 className="w-4 h-4" />,
    Scale: <Scale className="w-4 h-4" />,
};

export function AIActionBar({ selectedMode, onModeChange }: AIActionBarProps) {
    return (
        <div className="flex items-center gap-1 p-1.5 bg-muted/50 rounded-xl">
            {AI_ACTION_MODES.map((mode) => {
                const isSelected = selectedMode === mode.id;
                return (
                    <button
                        key={mode.id}
                        onClick={() => onModeChange(mode.id)}
                        className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                            isSelected
                                ? "bg-background text-foreground shadow-sm border border-border"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        )}
                        title={mode.description}
                    >
                        <span className={cn(isSelected && "text-primary")}>
                            {ACTION_ICONS[mode.icon]}
                        </span>
                        <span className="hidden sm:inline">{mode.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
