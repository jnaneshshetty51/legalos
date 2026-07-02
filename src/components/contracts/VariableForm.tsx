"use client";

import React, { useState, useEffect } from "react";
import { ChevronRight, ChevronLeft, Check, AlertCircle, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { TemplateVariable } from "@/lib/contract-templates";

interface VariableFormProps {
    variables: TemplateVariable[];
    values: Record<string, string | boolean | number | undefined>;
    onChange: (values: Record<string, string | boolean | number | undefined>) => void;
    companyData?: Record<string, unknown>;
    className?: string;
}

export function VariableForm({
    variables,
    values,
    onChange,
    companyData,
    className,
}: VariableFormProps) {
    const [localValues, setLocalValues] = useState<Record<string, string | boolean | number | undefined>>(values);
    const [autoFillFlash, setAutoFillFlash] = useState<Set<string>>(new Set());

    // Auto-fill values from company data
    useEffect(() => {
        if (!companyData) return;

        const newValues = { ...localValues };
        const flashed = new Set<string>();

        variables.forEach((variable) => {
            if (variable.autoFill?.source === "company" && variable.autoFill.field) {
                const companyValue = companyData[variable.autoFill.field];
                if (companyValue && !newValues[variable.name]) {
                    newValues[variable.name] = String(companyValue);
                    flashed.add(variable.name);
                }
            }
        });

        if (flashed.size > 0) {
            setLocalValues(newValues);
            onChange(newValues);
            setAutoFillFlash(flashed);
            setTimeout(() => setAutoFillFlash(new Set()), 2000);
        }
    }, [companyData]);

    const handleChange = (name: string, value: string | boolean | number | undefined) => {
        const newValues = { ...localValues, [name]: value };
        setLocalValues(newValues);
        onChange(newValues);
    };

    const handleInputChange = (name: string, value: string) => {
        handleChange(name, value);
    };

    // Group variables by step
    const steps = groupVariablesByStep(variables);

    return (
        <div className={cn("flex flex-col h-full", className)}>
            {/* Progress */}
            <div className="border-b border-border p-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">
                        Step {Math.max(1, getCurrentStep(variables, localValues))} of {steps.size}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {Object.keys(localValues).filter((k) => localValues[k] !== undefined && localValues[k] !== "").length} / {variables.length} fields
                    </span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{
                            width: `${(Object.keys(localValues).filter((k) => localValues[k] !== undefined && localValues[k] !== "").length / variables.length) * 100}%`,
                        }}
                    />
                </div>
            </div>

            {/* Form */}
            <ScrollArea className="flex-1">
                <div className="p-4 space-y-6">
                    {variables.map((variable) => (
                        <VariableField
                            key={variable.name}
                            variable={variable}
                            value={localValues[variable.name]}
                            onChange={(value) => handleInputChange(variable.name, value as string)}
                            isAutoFilled={autoFillFlash.has(variable.name)}
                        />
                    ))}
                </div>
            </ScrollArea>

            {/* Auto-fill indicator */}
            {companyData && (
                <div className="border-t border-border p-3 bg-muted/30">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                        <span>Fields marked with</span>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            Auto
                        </Badge>
                        <span>are pre-filled from your company profile</span>
                    </div>
                </div>
            )}
        </div>
    );
}

interface VariableFieldProps {
    variable: TemplateVariable;
    value: string | boolean | number | undefined;
    onChange: (value: string | boolean | number | undefined) => void;
    isAutoFilled?: boolean;
}

function VariableField({ variable, value, onChange, isAutoFilled }: VariableFieldProps) {
    const [focused, setFocused] = useState(false);

    const baseInputClasses = "transition-all";
    const label = (
        <div className="flex items-center gap-2 mb-1.5">
            <Label
                htmlFor={variable.name}
                className={cn(
                    "text-sm font-medium",
                    variable.required ? "text-foreground" : "text-muted-foreground"
                )}
            >
                {variable.label}
            </Label>
            {variable.required && <span className="text-destructive">*</span>}
            {isAutoFilled && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                    Auto
                </Badge>
            )}
        </div>
    );

    // Render different input types
    switch (variable.type) {
        case "select":
            return (
                <div className="space-y-1.5">
                    {label}
                    <select
                        id={variable.name}
                        value={(value as string) || variable.defaultValue || ""}
                        onChange={(e) => onChange(e.target.value)}
                        className={cn(
                            "w-full h-10 px-3 text-sm border border-border rounded-md bg-background",
                            "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary",
                            baseInputClasses
                        )}
                    >
                        <option value="">Select {variable.label}...</option>
                        {variable.options?.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                    {variable.helpText && (
                        <p className="text-xs text-muted-foreground">{variable.helpText}</p>
                    )}
                </div>
            );

        case "textarea":
            return (
                <div className="space-y-1.5">
                    {label}
                    <Textarea
                        id={variable.name}
                        value={(value as string) || ""}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={variable.placeholder}
                        className={cn(
                            "min-h-[80px] resize-y",
                            "focus:ring-2 focus:ring-primary/20 focus:border-primary",
                            baseInputClasses
                        )}
                        onFocus={() => setFocused(true)}
                        onBlur={() => setFocused(false)}
                    />
                    {variable.helpText && (
                        <p className="text-xs text-muted-foreground">{variable.helpText}</p>
                    )}
                </div>
            );

        case "boolean":
            return (
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card">
                    <button
                        type="button"
                        role="switch"
                        aria-checked={value === true || value === "true"}
                        onClick={() => onChange(!value || value === "false")}
                        className={cn(
                            "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                            value === true || value === "true"
                                ? "bg-primary"
                                : "bg-muted-foreground/30"
                        )}
                    >
                        <span
                            className={cn(
                                "inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm",
                                value === true || value === "true"
                                    ? "translate-x-6"
                                    : "translate-x-1"
                            )}
                        />
                    </button>
                    <div className="flex-1">
                        <Label
                            htmlFor={variable.name}
                            className="text-sm font-medium cursor-pointer"
                        >
                            {variable.label}
                        </Label>
                        {variable.helpText && (
                            <p className="text-xs text-muted-foreground mt-0.5">{variable.helpText}</p>
                        )}
                    </div>
                    <input
                        type="hidden"
                        id={variable.name}
                        value={value === true || value === "true" ? "true" : "false"}
                    />
                </div>
            );

        case "date":
            return (
                <div className="space-y-1.5">
                    {label}
                    <Input
                        id={variable.name}
                        type="date"
                        value={(value as string) || ""}
                        onChange={(e) => onChange(e.target.value)}
                        className={cn(
                            "bg-background",
                            "focus:ring-2 focus:ring-primary/20 focus:border-primary",
                            baseInputClasses
                        )}
                    />
                    {variable.helpText && (
                        <p className="text-xs text-muted-foreground">{variable.helpText}</p>
                    )}
                </div>
            );

        case "currency":
            return (
                <div className="space-y-1.5">
                    {label}
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                            Rs.
                        </span>
                        <Input
                            id={variable.name}
                            type="number"
                            value={(value as string) || ""}
                            onChange={(e) => onChange(e.target.value)}
                            placeholder={variable.placeholder || "0"}
                            className={cn(
                                "pl-10 bg-background",
                                "focus:ring-2 focus:ring-primary/20 focus:border-primary",
                                baseInputClasses
                            )}
                        />
                    </div>
                    {value && typeof value === "string" && (
                        <p className="text-xs text-muted-foreground">
                            {formatCurrencyInWords(parseFloat(value))}
                        </p>
                    )}
                </div>
            );

        case "number":
            return (
                <div className="space-y-1.5">
                    {label}
                    <Input
                        id={variable.name}
                        type="number"
                        value={(value as string) || ""}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={variable.placeholder}
                        min={variable.validation?.min}
                        max={variable.validation?.max}
                        className={cn(
                            "bg-background",
                            "focus:ring-2 focus:ring-primary/20 focus:border-primary",
                            baseInputClasses
                        )}
                    />
                    {variable.helpText && (
                        <p className="text-xs text-muted-foreground">{variable.helpText}</p>
                    )}
                </div>
            );

        default:
            return (
                <div className="space-y-1.5">
                    {label}
                    <Input
                        id={variable.name}
                        type={variable.type === "text" ? "text" : "text"}
                        value={(value as string) || ""}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={variable.placeholder}
                        className={cn(
                            "bg-background",
                            "focus:ring-2 focus:ring-primary/20 focus:border-primary",
                            baseInputClasses
                        )}
                        onFocus={() => setFocused(true)}
                        onBlur={() => setFocused(false)}
                    />
                    {variable.helpText && (
                        <p className="text-xs text-muted-foreground">{variable.helpText}</p>
                    )}
                </div>
            );
    }
}

// Helper functions
function groupVariablesByStep(variables: TemplateVariable[]): Map<number, TemplateVariable[]> {
    const steps = new Map<number, TemplateVariable[]>();

    variables.forEach((variable) => {
        const step = variable.step || 1;
        if (!steps.has(step)) {
            steps.set(step, []);
        }
        steps.get(step)!.push(variable);
    });

    return steps;
}

function getCurrentStep(
    variables: TemplateVariable[],
    values: Record<string, string | boolean | number | undefined>
): number {
    const steps = groupVariablesByStep(variables);
    const requiredVars = variables.filter((v) => v.required);

    for (let i = 1; i <= steps.size; i++) {
        const stepVars = steps.get(i) || [];
        const stepRequired = stepVars.filter((v) => v.required);
        const hasAllRequired = stepRequired.every(
            (v) => values[v.name] !== undefined && values[v.name] !== ""
        );
        if (!hasAllRequired) return i;
    }

    return steps.size;
}

function formatCurrencyInWords(amount: number): string {
    if (isNaN(amount)) return "";

    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
        "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    function convert(n: number): string {
        if (n < 20) return ones[n];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
        if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + convert(n % 100) : "");
        if (n < 100000) return convert(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + convert(n % 1000) : "");
        if (n < 10000000) return convert(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + convert(n % 100000) : "");
        return convert(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + convert(n % 10000000) : "");
    }

    if (amount === 0) return "Zero";

    const rupees = Math.floor(amount);
    const paisa = Math.round((amount - rupees) * 100);

    let result = convert(rupees) + " Rupees";
    if (paisa > 0) {
        result += " and " + convert(paisa) + " Paise";
    }

    return result;
}
