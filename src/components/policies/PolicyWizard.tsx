"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    ChevronLeft, ChevronRight, Check, Sparkles, Clock, Save,
    X, Loader2, ArrowRight, FileText, AlertCircle, RotateCcw,
    MessageSquare, Lightbulb, Eye, Edit3, Wand2, Send,
    ChevronDown, Plus, Minus, CheckCircle2, Circle,
    BookOpen, Scale, Shield, Zap, User, Building2, Users,
    Briefcase, CreditCard, Plane, ShoppingCart, Lock, Laptop
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
    POLICY_TEMPLATES,
    POLICY_CATEGORIES,
    getPolicyById,
    getPolicyClauseById,
    generatePolicy,
    type PolicyTemplate,
    type PolicyClause,
    type GeneratedPolicy,
    type PolicyIndustry,
    type PolicySize
} from "@/lib/policy-templates";

// ============================================================================
// TYPES
// ============================================================================

type WizardPhase = "select" | "context" | "conversation" | "clauses" | "generating" | "preview";

interface ConversationalQuestion {
    id: string;
    text: string;
    subtext?: string;
    variable: {
        name: string;
        label: string;
        type: string;
        required: boolean;
        options?: string[];
        defaultValue?: string;
        placeholder?: string;
        hint?: string;
    };
    autoFilled?: boolean;
    recommendation?: string;
}

interface WizardState {
    currentSectionIndex: number;
    currentQuestionIndex: number;
    answers: Record<string, string | boolean | number | undefined>;
    completedSections: Set<string>;
    isGenerating: boolean;
}

interface PolicySection {
    id: string;
    title: string;
    icon: React.ReactNode;
    questions: ConversationalQuestion[];
    completed: boolean;
}

// ============================================================================
// MAIN POLICY WIZARD COMPONENT
// ============================================================================

interface PolicyWizardProps {
    initialTemplateId?: string;
    companyData?: Record<string, unknown>;
    onComplete?: (policy: GeneratedPolicy) => void;
    onCancel?: () => void;
    className?: string;
}

export function PolicyWizard({
    initialTemplateId,
    companyData,
    onComplete,
    onCancel,
    className,
}: PolicyWizardProps) {
    const [phase, setPhase] = useState<WizardPhase>("select");
    const [selectedTemplate, setSelectedTemplate] = useState<PolicyTemplate | null>(null);
    const [selectedClauses, setSelectedClauses] = useState<string[]>([]);
    const [generatedPolicy, setGeneratedPolicy] = useState<GeneratedPolicy | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [selectedIndustry, setSelectedIndustry] = useState<PolicyIndustry>("general");
    const [selectedSize, setSelectedSize] = useState<PolicySize>("medium");

    const selectTemplate = useCallback((template: PolicyTemplate) => {
        setSelectedTemplate(template);
        setSelectedClauses([...template.requiredClauses, ...template.optionalClauses.filter(c => !template.requiredClauses.includes(c))]);
        setPhase("context");
    }, []);

    // Initialize with template if provided
    useEffect(() => {
        if (initialTemplateId) {
            const template = POLICY_TEMPLATES.find((t) => t.id === initialTemplateId);
            if (template) {
                selectTemplate(template);
            }
        }
    }, [initialTemplateId, selectTemplate]);

    // Render template selection
    if (phase === "select") {
        return (
            <PolicyTemplateSelector
                onSelect={selectTemplate}
                onIndustryChange={setSelectedIndustry}
                onSizeChange={setSelectedSize}
                selectedIndustry={selectedIndustry}
                selectedSize={selectedSize}
                className={className}
            />
        );
    }

    // Render generating state
    if (phase === "generating") {
        return (
            <GeneratingState templateName={selectedTemplate?.name || ""} className={className} />
        );
    }

    // Render preview
    if (phase === "preview" && generatedPolicy) {
        return (
            <PolicyPreview
                policy={generatedPolicy}
                onEdit={() => setPhase("conversation")}
                onApprove={() => {
                    onComplete?.(generatedPolicy);
                }}
                onDownload={(format) => {
                    console.log("Downloading as", format);
                }}
                className={className}
            />
        );
    }

    // Render context setup
    if (phase === "context" && selectedTemplate) {
        return (
            <PolicyContextSetup
                template={selectedTemplate}
                companyData={companyData}
                industry={selectedIndustry}
                companySize={selectedSize}
                onComplete={() => setPhase("conversation")}
                onBack={() => {
                    setSelectedTemplate(null);
                    setPhase("select");
                }}
                className={className}
            />
        );
    }

    // Render conversational wizard with live preview
    if (phase === "conversation" && selectedTemplate) {
        return (
            <PolicyConversationalFlow
                template={selectedTemplate}
                selectedClauses={selectedClauses}
                onClausesChange={setSelectedClauses}
                companyData={companyData}
                onComplete={(answers) => generatePolicyDraft(answers)}
                onBack={() => setPhase("context")}
                className={className}
            />
        );
    }

    // Render clause selection
    if (phase === "clauses" && selectedTemplate) {
        return (
            <PolicyClauseSelector
                template={selectedTemplate}
                selectedClauses={selectedClauses}
                onClausesChange={setSelectedClauses}
                onComplete={() => generatePolicyDraft({})}
                onBack={() => setPhase("conversation")}
                className={className}
            />
        );
    }

    return null;

    // Policy generation completion handler
    async function generatePolicyDraft(answers: WizardState["answers"]) {
        if (!selectedTemplate) return;

        setPhase("generating");

        // Simulate AI generation time
        await new Promise((resolve) => setTimeout(resolve, 2500));

        const definedAnswers = Object.fromEntries(
            Object.entries(answers).filter((entry): entry is [string, string | boolean | number] => entry[1] !== undefined)
        );
        const policy = generatePolicy(
            selectedTemplate.id,
            definedAnswers,
            selectedClauses
        );
        setGeneratedPolicy(policy);
        setPhase("preview");
    }
}

// ============================================================================
// POLICY TEMPLATE SELECTOR
// ============================================================================

interface PolicyTemplateSelectorProps {
    onSelect: (template: PolicyTemplate) => void;
    onIndustryChange: (industry: PolicyIndustry) => void;
    onSizeChange: (size: PolicySize) => void;
    selectedIndustry: PolicyIndustry;
    selectedSize: PolicySize;
    className?: string;
}

function PolicyTemplateSelector({
    onSelect,
    onIndustryChange,
    onSizeChange,
    selectedIndustry,
    selectedSize,
    className
}: PolicyTemplateSelectorProps) {
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [searchQuery, setSearchQuery] = useState("");

    const filteredTemplates = POLICY_TEMPLATES.filter((template) => {
        const matchesSearch =
            searchQuery === "" ||
            template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            template.shortName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === "all" || template.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const categories = [
        { id: "all", name: "All Policies", icon: FileText },
        ...POLICY_CATEGORIES
    ];

    return (
        <div className={cn("flex flex-col h-full bg-background", className)}>
            {/* Header */}
            <div className="border-b border-border p-6">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6C47FF] to-[#9333EA] flex items-center justify-center shrink-0">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground mb-1">
                            Policy Generator
                        </h1>
                        <p className="text-muted-foreground">
                            Create comprehensive company policies in minutes with AI-powered guidance
                        </p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="px-6 py-4 border-b border-border bg-card">
                <div className="flex flex-wrap gap-4 items-center">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px]">
                        <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search policies..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-9 pl-9 pr-3 text-sm border border-border rounded-lg bg-background"
                        />
                    </div>

                    {/* Category Filter */}
                    <div className="flex gap-2">
                        {categories.map((cat) => {
                            const Icon = cat.icon;
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={cn(
                                        "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border",
                                        selectedCategory === cat.id
                                            ? "bg-primary text-primary-foreground border-primary"
                                            : "bg-transparent text-muted-foreground border-border hover:border-foreground/30"
                                    )}
                                >
                                    <Icon className="w-3 h-3" />
                                    {cat.name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredTemplates.map((template) => {
                        const Icon = template.icon;
                        return (
                            <button
                                key={template.id}
                                onClick={() => onSelect(template)}
                                className={cn(
                                    "group text-left p-5 rounded-xl border transition-all",
                                    "hover:border-primary/50 hover:bg-primary/5",
                                    "focus:outline-none focus:ring-2 focus:ring-primary/20"
                                )}
                            >
                                <div className="flex items-start gap-3">
                                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", template.bgColor)}>
                                        <Icon className="w-6 h-6 text-foreground" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                                {template.shortName}
                                            </h3>
                                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                                                {template.estimatedTime}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground line-clamp-2">
                                            {template.description}
                                        </p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <span className="text-[10px] text-muted-foreground">
                                                {template.keySections.slice(0, 2).join(" • ")}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// POLICY CONTEXT SETUP
// ============================================================================

interface PolicyContextSetupProps {
    template: PolicyTemplate;
    companyData?: Record<string, unknown>;
    industry: PolicyIndustry;
    companySize: PolicySize;
    onComplete: () => void;
    onBack: () => void;
    className?: string;
}

function PolicyContextSetup({
    template,
    companyData,
    industry,
    companySize,
    onComplete,
    onBack,
    className
}: PolicyContextSetupProps) {
    const [industryState, setIndustryState] = useState<PolicyIndustry>(industry);
    const [sizeState, setSizeState] = useState<PolicySize>(companySize);

    // Pre-fill from company data
    const companyName = companyData?.name as string || "";

    return (
        <div className={cn("flex h-full bg-background", className)}>
            {/* Left Panel */}
            <div className="w-[480px] border-r border-border flex flex-col bg-card">
                <div className="p-4 border-b border-border">
                    <div className="flex items-center gap-3 mb-4">
                        <button onClick={onBack} className="p-1 hover:bg-muted rounded">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h2 className="text-sm font-semibold">{template.name}</h2>
                            <p className="text-[10px] text-muted-foreground">Setup company context</p>
                        </div>
                    </div>
                    <Progress value={20} className="h-1" />
                </div>

                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-sm font-medium mb-3">About this Policy</h3>
                            <div className="p-4 rounded-lg bg-muted/50">
                                <p className="text-sm text-muted-foreground">{template.description}</p>
                                <div className="mt-3 flex flex-wrap gap-1">
                                    {template.keySections.slice(0, 3).map((section, idx) => (
                                        <Badge key={idx} variant="secondary" className="text-[10px]">
                                            {section}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="text-xs text-muted-foreground">
                            <strong>Legal References:</strong> {template.legalReferences.join(", ")}
                        </div>
                    </div>
                </ScrollArea>
            </div>

            {/* Right Panel - Context Form */}
            <div className="flex-1 flex flex-col">
                <div className="p-6 border-b border-border">
                    <h2 className="text-lg font-semibold">Company Context</h2>
                    <p className="text-sm text-muted-foreground">This helps customize the policy for your organization</p>
                </div>

                <ScrollArea className="flex-1 p-6">
                    <div className="max-w-lg space-y-6">
                        {/* Company Name */}
                        <div>
                            <label className="text-sm font-medium block mb-2">Company Name</label>
                            <input
                                type="text"
                                defaultValue={companyName}
                                placeholder="Enter company name"
                                className="w-full h-11 px-4 text-sm border border-border rounded-lg bg-background"
                            />
                        </div>

                        {/* Industry */}
                        <div>
                            <label className="text-sm font-medium block mb-2">Industry</label>
                            <select
                                value={industryState}
                                onChange={(e) => setIndustryState(e.target.value as PolicyIndustry)}
                                className="w-full h-11 px-4 text-sm border border-border rounded-lg bg-background"
                            >
                                <option value="technology">Technology</option>
                                <option value="manufacturing">Manufacturing</option>
                                <option value="healthcare">Healthcare</option>
                                <option value="finance">Finance</option>
                                <option value="retail">Retail</option>
                                <option value="general">General</option>
                            </select>
                            <p className="text-[10px] text-muted-foreground mt-1">
                                Industry-specific clauses will be added automatically
                            </p>
                        </div>

                        {/* Company Size */}
                        <div>
                            <label className="text-sm font-medium block mb-2">Company Size</label>
                            <select
                                value={sizeState}
                                onChange={(e) => setSizeState(e.target.value as PolicySize)}
                                className="w-full h-11 px-4 text-sm border border-border rounded-lg bg-background"
                            >
                                <option value="small">Small (1-50 employees)</option>
                                <option value="medium">Medium (51-200 employees)</option>
                                <option value="large">Large (200+ employees)</option>
                            </select>
                        </div>

                        {/* Template Variables */}
                        {template.variables.filter(v => v.name !== "company_name").map((variable) => (
                            <div key={variable.name}>
                                <label className="text-sm font-medium block mb-2">{variable.label}</label>
                                {variable.type === "select" ? (
                                    <select className="w-full h-11 px-4 text-sm border border-border rounded-lg bg-background">
                                        <option value="">Select...</option>
                                        {variable.options?.map((opt) => (
                                            <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                    </select>
                                ) : variable.type === "boolean" ? (
                                    <div className="flex items-center gap-3">
                                        <button className="flex-1 h-11 rounded-lg border border-border flex items-center justify-center gap-2 bg-primary text-primary-foreground">
                                            <Check className="w-4 h-4" /> Yes
                                        </button>
                                        <button className="flex-1 h-11 rounded-lg border border-border flex items-center justify-center gap-2">
                                            <X className="w-4 h-4" /> No
                                        </button>
                                    </div>
                                ) : (
                                    <input
                                        type={variable.type === "number" ? "number" : "text"}
                                        placeholder={variable.placeholder}
                                        defaultValue={variable.defaultValue}
                                        className="w-full h-11 px-4 text-sm border border-border rounded-lg bg-background"
                                    />
                                )}
                                {variable.hint && (
                                    <p className="text-[10px] text-muted-foreground mt-1">{variable.hint}</p>
                                )}
                            </div>
                        ))}
                    </div>
                </ScrollArea>

                <div className="p-4 border-t border-border bg-card">
                    <div className="flex justify-between">
                        <Button variant="outline" onClick={onBack}>
                            <ChevronLeft className="w-4 h-4 mr-1" /> Back
                        </Button>
                        <Button onClick={onComplete}>
                            Continue to Questions <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// POLICY CONVERSATIONAL FLOW
// ============================================================================

interface PolicyConversationalFlowProps {
    template: PolicyTemplate;
    selectedClauses: string[];
    onClausesChange: (clauses: string[]) => void;
    companyData?: Record<string, unknown>;
    onComplete: (answers: WizardState["answers"]) => void;
    onBack: () => void;
    className?: string;
}

function PolicyConversationalFlow({
    template,
    selectedClauses,
    onClausesChange,
    companyData,
    onComplete,
    onBack,
    className
}: PolicyConversationalFlowProps) {
    const [wizardState, setWizardState] = useState<WizardState>({
        currentSectionIndex: 0,
        currentQuestionIndex: 0,
        answers: {},
        completedSections: new Set(),
        isGenerating: false,
    });
    const [conversationHistory, setConversationHistory] = useState<Array<{ role: "ai" | "user", content: string }>>([]);
    const [showClauseSelector, setShowClauseSelector] = useState(false);

    // Build sections from template variables
    const sections = useMemo(() => {
        // Group variables by category
        const variableGroups: Record<string, typeof template.variables> = {};

        template.variables.forEach(v => {
            const group = v.name.includes("leave") ? "Leave" :
                v.name.includes("remote") ? "Remote Work" :
                    v.name.includes("security") || v.name.includes("password") ? "Security" :
                        v.name.includes("expense") || v.name.includes("travel") ? "Finance" :
                            "General";
            if (!variableGroups[group]) variableGroups[group] = [];
            variableGroups[group].push(v);
        });

        return Object.entries(variableGroups).map(([title, vars], idx) => {
            const questions: ConversationalQuestion[] = vars.map((variable) => ({
                id: variable.name,
                text: getConversationalQuestionText(variable),
                subtext: variable.hint,
                variable,
                autoFilled: false,
                recommendation: getVariableRecommendation(variable, template.id),
            }));

            return {
                id: `section-${idx}`,
                title,
                icon: getSectionIcon(title),
                questions,
                completed: false,
            };
        });
    }, [template]);

    const currentSection = sections[wizardState.currentSectionIndex];
    const currentQuestion = currentSection?.questions[wizardState.currentQuestionIndex];
    const totalQuestions = sections.reduce((acc, s) => acc + s.questions.length, 0);
    const answeredQuestions = Object.keys(wizardState.answers).filter(
        k => wizardState.answers[k] !== undefined && wizardState.answers[k] !== ""
    ).length;

    const advanceToNextQuestion = useCallback(() => {
        setWizardState(prev => {
            const currentS = sections[prev.currentSectionIndex];
            if (prev.currentQuestionIndex < currentS.questions.length - 1) {
                return { ...prev, currentQuestionIndex: prev.currentQuestionIndex + 1 };
            }
            if (prev.currentSectionIndex < sections.length - 1) {
                const newCompleted = new Set(prev.completedSections);
                newCompleted.add(currentS.id);
                return {
                    ...prev,
                    currentSectionIndex: prev.currentSectionIndex + 1,
                    currentQuestionIndex: 0,
                    completedSections: newCompleted,
                };
            }
            return prev;
        });
    }, [sections]);

    const handleAnswer = useCallback((questionId: string, value: string | boolean | number | undefined) => {
        setWizardState(prev => {
            const newAnswers = { ...prev.answers, [questionId]: value };
            return { ...prev, answers: newAnswers };
        });

        // Add to conversation
        const question = sections.flatMap(s => s.questions).find(q => q.id === questionId);
        if (question) {
            setConversationHistory(h => [
                ...h,
                { role: "ai" as const, content: question.text },
                { role: "user" as const, content: String(value || "Skipped") },
            ]);
        }

        // Auto-advance
        setTimeout(() => advanceToNextQuestion(), 300);
    }, [sections, advanceToNextQuestion]);

    const progress = (answeredQuestions / totalQuestions) * 100;
    const isLastQuestion = wizardState.currentSectionIndex === sections.length - 1 &&
        wizardState.currentQuestionIndex === currentSection?.questions.length - 1;
    const canProceed = currentQuestion ? wizardState.answers[currentQuestion.id] !== undefined : false;

    return (
        <div className={cn("flex h-full bg-background", className)}>
            {/* Left Panel - Questions */}
            <div className="w-[480px] border-r border-border flex flex-col bg-card">
                <div className="p-4 border-b border-border">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Shield className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                                <h2 className="text-sm font-semibold">{template.name}</h2>
                                <p className="text-[10px] text-muted-foreground">Policy Configuration</p>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={onBack}>
                            <X className="w-4 h-4" />
                        </Button>
                    </div>

                    {/* Section Progress */}
                    <div className="space-y-2">
                        {sections.map((section, idx) => (
                            <div key={section.id} className="flex items-center gap-2">
                                <button
                                    onClick={() => setWizardState(prev => ({ ...prev, currentSectionIndex: idx, currentQuestionIndex: 0 }))}
                                    className={cn(
                                        "flex items-center gap-2 text-xs px-2 py-1 rounded-md transition-colors",
                                        idx === wizardState.currentSectionIndex
                                            ? "bg-primary/10 text-primary"
                                            : wizardState.completedSections.has(section.id)
                                                ? "text-green-600 bg-green-500/10"
                                                : "text-muted-foreground hover:bg-muted"
                                    )}
                                >
                                    {section.icon}
                                    <span className="hidden sm:inline">{section.title}</span>
                                    {wizardState.completedSections.has(section.id) && (
                                        <Check className="w-3 h-3" />
                                    )}
                                </button>
                                {idx < sections.length - 1 && (
                                    <div className={cn("flex-1 h-px mx-2",
                                        wizardState.completedSections.has(section.id) ? "bg-green-500/30" : "bg-border"
                                    )} />
                                )}
                            </div>
                        ))}
                    </div>

                    <Progress value={progress} className="h-1 mt-3" />
                    <span className="text-[10px] text-muted-foreground mt-1">{answeredQuestions}/{totalQuestions} answered</span>
                </div>

                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-6">
                        {conversationHistory.length === 0 && (
                            <WelcomeMessage template={template} />
                        )}

                        {conversationHistory.map((msg, idx) => (
                            <div key={idx} className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}>
                                {msg.role === "ai" && (
                                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                        <Sparkles className="w-3 h-3 text-primary" />
                                    </div>
                                )}
                                <div className={cn(
                                    "max-w-[80%] px-3 py-2 rounded-lg text-sm",
                                    msg.role === "ai" ? "bg-muted text-foreground" : "bg-primary text-primary-foreground"
                                )}>
                                    {msg.content}
                                </div>
                            </div>
                        ))}

                        {currentQuestion && (
                            <CurrentPolicyQuestion
                                question={currentQuestion}
                                value={wizardState.answers[currentQuestion.id]}
                                onAnswer={(value) => handleAnswer(currentQuestion.id, value)}
                            />
                        )}
                    </div>
                </ScrollArea>

                <div className="p-4 border-t border-border bg-background">
                    <div className="flex items-center justify-between">
                        <Button variant="ghost" size="sm" onClick={() => setWizardState(prev => ({
                            ...prev,
                            currentQuestionIndex: Math.max(0, prev.currentQuestionIndex - 1)
                        }))}>
                            <ChevronLeft className="w-4 h-4 mr-1" /> Back
                        </Button>

                        {isLastQuestion && canProceed ? (
                            <Button size="sm" onClick={() => setShowClauseSelector(true)}>
                                Review Clauses <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                        ) : (
                            <Button size="sm" onClick={advanceToNextQuestion} disabled={!canProceed && currentQuestion?.variable.required}>
                                {currentQuestion?.variable.required ? "Next" : "Skip"} <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Center Panel - Live Preview */}
            <div className="flex-1 flex flex-col">
                <div className="p-4 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Policy Preview</span>
                    </div>
                </div>

                <ScrollArea className="flex-1">
                    <LivePolicyPreview
                        template={template}
                        answers={wizardState.answers}
                        selectedClauses={selectedClauses}
                    />
                </ScrollArea>
            </div>

            {/* Clause Selector Modal */}
            {showClauseSelector && (
                <PolicyClauseSelectorModal
                    template={template}
                    selectedClauses={selectedClauses}
                    onClausesChange={onClausesChange}
                    onComplete={() => onComplete(wizardState.answers)}
                    onClose={() => setShowClauseSelector(false)}
                />
            )}
        </div>
    );
}

// ============================================================================
// POLICY QUESTION COMPONENTS
// ============================================================================

function CurrentPolicyQuestion({
    question,
    value,
    onAnswer
}: {
    question: ConversationalQuestion;
    value: string | boolean | number | undefined;
    onAnswer: (value: string | boolean | number | undefined) => void;
}) {
    const { variable, recommendation } = question;
    const baseClasses = "w-full h-11 px-4 text-sm border border-border rounded-lg bg-background transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary";

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 space-y-2">
                    <p className="text-sm font-medium text-foreground">{question.text}</p>
                    {question.subtext && (
                        <p className="text-xs text-muted-foreground">{question.subtext}</p>
                    )}
                    {recommendation && (
                        <div className="flex items-start gap-2 p-2 rounded-lg bg-primary/5 border border-primary/10">
                            <Lightbulb className="w-3 h-3 text-primary mt-0.5 shrink-0" />
                            <p className="text-[10px] text-primary">{recommendation}</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="ml-11">
                {variable.type === "select" ? (
                    <select value={(value as string) || ""} onChange={(e) => onAnswer(e.target.value)} className={baseClasses}>
                        <option value="">Select...</option>
                        {variable.options?.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                ) : variable.type === "boolean" ? (
                    <div className="flex items-center gap-3">
                        <button type="button" onClick={() => onAnswer(true)}
                            className={cn("flex-1 h-11 rounded-lg border transition-all flex items-center justify-center gap-2",
                                value === true ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary/50")}>
                            <Check className="w-4 h-4" /> Yes
                        </button>
                        <button type="button" onClick={() => onAnswer(false)}
                            className={cn("flex-1 h-11 rounded-lg border transition-all flex items-center justify-center gap-2",
                                value === false ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary/50")}>
                            <X className="w-4 h-4" /> No
                        </button>
                    </div>
                ) : variable.type === "number" ? (
                    <input type="number" value={(value as string) || ""} onChange={(e) => onAnswer(e.target.value)}
                        placeholder={variable.placeholder || `Enter ${variable.label.toLowerCase()}...`} className={baseClasses} />
                ) : (
                    <input type="text" value={(value as string) || ""} onChange={(e) => onAnswer(e.target.value)}
                        placeholder={variable.placeholder || `Enter ${variable.label.toLowerCase()}...`} className={baseClasses} />
                )}

                {!variable.required && (
                    <button onClick={() => onAnswer(undefined)} className="mt-2 text-[10px] text-muted-foreground hover:text-foreground">
                        Skip this question
                    </button>
                )}
            </div>
        </div>
    );
}

// ============================================================================
// LIVE POLICY PREVIEW
// ============================================================================

function LivePolicyPreview({
    template,
    answers,
    selectedClauses
}: {
    template: PolicyTemplate;
    answers: Record<string, string | boolean | number | undefined>;
    selectedClauses: string[];
}) {
    return (
        <div className="p-6">
            <div className="bg-card border border-border rounded-lg p-6 font-mono text-sm whitespace-pre-wrap leading-relaxed">
                {template.name.toUpperCase()}

                {"\n\n"}1. PURPOSE
                {"\n"}{template.purpose}

                {"\n\n"}2. SCOPE
                {template.scope.map((item, idx) => (
                    <React.Fragment key={idx}>{"\n"}   {String.fromCharCode(97 + idx)}) {item}</React.Fragment>
                ))}

                {"\n\n"}3. POLICY SECTIONS INCLUDED
                {selectedClauses.slice(0, 5).map((clauseId, idx) => {
                    const clause = getPolicyClauseById(clauseId);
                    return clause ? (
                        <React.Fragment key={idx}>{"\n"}{idx + 1}. {clause.name}</React.Fragment>
                    ) : null;
                })}

                {"\n\n"}{"[Policy content will be generated based on your answers and selections...]"}
            </div>
        </div>
    );
}

// ============================================================================
// POLICY CLAUSE SELECTOR MODAL
// ============================================================================

function PolicyClauseSelectorModal({
    template,
    selectedClauses,
    onClausesChange,
    onComplete,
    onClose
}: {
    template: PolicyTemplate;
    selectedClauses: string[];
    onClausesChange: (clauses: string[]) => void;
    onComplete: () => void;
    onClose: () => void;
}) {
    const [localSelected, setLocalSelected] = useState<Set<string>>(new Set(selectedClauses));

    const toggleClause = (clauseId: string) => {
        setLocalSelected(prev => {
            const newSet = new Set(prev);
            if (newSet.has(clauseId)) {
                newSet.delete(clauseId);
            } else {
                newSet.add(clauseId);
            }
            return newSet;
        });
    };

    const requiredClauses = template.requiredClauses.map(id => getPolicyClauseById(id)).filter((c): c is PolicyClause => c !== undefined);
    const optionalClauses = template.optionalClauses.map(id => getPolicyClauseById(id)).filter((c): c is PolicyClause => c !== undefined);

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-xl shadow-2xl w-[700px] max-h-[80vh] flex flex-col">
                <div className="p-4 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary" />
                        <h2 className="text-lg font-semibold">Customize Policy Clauses</h2>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-6">
                        {/* Required Clauses */}
                        <div>
                            <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                                Required Clauses
                            </h3>
                            <p className="text-[10px] text-muted-foreground mb-3">These clauses are mandatory for compliance</p>
                            <div className="space-y-2">
                                {requiredClauses.map((clause) => (
                                    <div key={clause.id} className="p-3 rounded-lg border border-border bg-muted/50">
                                        <div className="flex items-center gap-2">
                                            <Check className="w-4 h-4 text-green-500" />
                                            <span className="text-sm font-medium">{clause.name}</span>
                                            <Badge variant="secondary" className="ml-auto text-[8px]">Required</Badge>
                                        </div>
                                        <p className="text-[10px] text-muted-foreground mt-1">{clause.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Optional Clauses */}
                        <div>
                            <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                                <Circle className="w-4 h-4 text-muted-foreground" />
                                Optional Clauses
                            </h3>
                            <p className="text-[10px] text-muted-foreground mb-3">Select additional clauses based on your needs</p>
                            <div className="space-y-2">
                                {optionalClauses.map((clause) => (
                                    <button
                                        key={clause.id}
                                        onClick={() => toggleClause(clause.id)}
                                        className={cn(
                                            "w-full flex items-start gap-3 p-3 rounded-lg border transition-colors text-left",
                                            localSelected.has(clause.id)
                                                ? "bg-primary/10 border-primary/20"
                                                : "bg-card border-border hover:border-primary/30"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5",
                                            localSelected.has(clause.id) ? "bg-primary border-primary" : "border-border"
                                        )}>
                                            {localSelected.has(clause.id) && <Check className="w-3 h-3 text-white" />}
                                        </div>
                                        <div className="flex-1">
                                            <span className="text-sm font-medium">{clause.name}</span>
                                            <p className="text-[10px] text-muted-foreground mt-0.5">{clause.description}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </ScrollArea>

                <div className="p-4 border-t border-border flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">
                        {localSelected.size} clauses selected
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={onClose}>Back</Button>
                        <Button onClick={() => { onClausesChange(Array.from(localSelected)); onComplete(); }}>
                            Generate Policy <Sparkles className="w-4 h-4 ml-1" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// POLICY PREVIEW
// ============================================================================

function PolicyPreview({
    policy,
    onEdit,
    onApprove,
    onDownload,
    className
}: {
    policy: GeneratedPolicy;
    onEdit: () => void;
    onApprove: () => void;
    onDownload: (format: "pdf" | "docx" | "txt") => void;
    className?: string;
}) {
    return (
        <div className={cn("flex flex-col h-full bg-background", className)}>
            <div className="p-4 border-b border-border flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold">{policy.name}</h2>
                    <p className="text-xs text-muted-foreground">{policy.metadata.templateName}</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={onEdit}>
                        <Edit3 className="w-4 h-4 mr-1" /> Edit
                    </Button>
                    <Button size="sm" onClick={onApprove}>
                        <Check className="w-4 h-4 mr-1" /> Approve
                    </Button>
                </div>
            </div>

            <ScrollArea className="flex-1">
                <div className="p-6">
                    <div className="bg-card border border-border rounded-lg p-8 max-w-3xl mx-auto font-mono text-sm whitespace-pre-wrap leading-relaxed">
                        {policy.content}
                    </div>
                </div>
            </ScrollArea>

            <div className="p-4 border-t border-border bg-card">
                <div className="flex items-center justify-between max-w-3xl mx-auto">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                            <Save className="w-4 h-4 mr-1" /> Save Draft
                        </Button>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => onDownload("pdf")}>PDF</Button>
                        <Button variant="outline" size="sm" onClick={() => onDownload("docx")}>DOCX</Button>
                        <Button size="sm" onClick={onApprove}>
                            <Check className="w-4 h-4 mr-1" /> Approve Policy
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// GENERATING STATE
// ============================================================================

function GeneratingState({ templateName, className }: { templateName: string; className?: string }) {
    return (
        <div className={cn("flex flex-col items-center justify-center h-full p-8", className)}>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#6C47FF] to-[#9333EA] flex items-center justify-center mb-6 animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">AI is Generating Your Policy</h2>
            <p className="text-muted-foreground text-center max-w-md mb-6">
                Our AI is analyzing your inputs and generating a comprehensive {templateName}...
            </p>
            <Progress value={100} className="w-64 h-1 animate-pulse" />
        </div>
    );
}

// ============================================================================
// POLICY CLAUSE SELECTOR (Standalone)
// ============================================================================

function PolicyClauseSelector({
    template,
    selectedClauses,
    onClausesChange,
    onComplete,
    onBack,
    className
}: {
    template: PolicyTemplate;
    selectedClauses: string[];
    onClausesChange: (clauses: string[]) => void;
    onComplete: () => void;
    onBack: () => void;
    className?: string;
}) {
    return (
        <div className={cn("flex h-full", className)}>
            <div className="flex-1 flex flex-col">
                <div className="border-b border-border p-4">
                    <h2 className="text-lg font-semibold">Customize Your Policy</h2>
                    <p className="text-sm text-muted-foreground">Add optional clauses to tailor the policy</p>
                </div>
                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                        {template.optionalClauses.map(clauseId => {
                            const clause = getPolicyClauseById(clauseId);
                            if (!clause) return null;
                            return (
                                <div key={clauseId} className="p-4 rounded-lg border border-border bg-card">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-medium">{clause.name}</h3>
                                            <p className="text-xs text-muted-foreground mt-1">{clause.description}</p>
                                        </div>
                                        <Button variant="outline" size="sm">Remove</Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </ScrollArea>
                <div className="border-t border-border p-4 bg-card flex justify-between">
                    <Button variant="outline" onClick={onBack}><ChevronLeft className="w-4 h-4 mr-1" /> Back</Button>
                    <Button onClick={onComplete}>Generate Policy <Sparkles className="w-4 h-4 ml-1" /></Button>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getConversationalQuestionText(variable: { name: string; label: string; hint?: string }): string {
    const questionTemplates: Record<string, string> = {
        "company_name": "What is your company name?",
        "effective_date": "When should this policy take effect?",
        "annual_leave_days": "How many annual leave days do you want to provide?",
        "sick_leave_days": "How many sick leave days per year?",
        "casual_leave_days": "How many casual leave days per year?",
        "password_min_length": "What minimum password length should be required?",
        "mfa_required": "Should multi-factor authentication be mandatory?",
        "daily_meals_limit": "What is the daily meals expense limit?",
        "gift_limit": "What is the gift value limit?",
    };
    return questionTemplates[variable.name] || `What is the ${variable.label.toLowerCase()}?`;
}

function getVariableRecommendation(variable: { name: string; label: string }, templateId: string): string | undefined {
    const recommendations: Record<string, string> = {
        "annual_leave_days": "18-24 days is standard in India for IT/services companies",
        "password_min_length": "12 characters is recommended for strong security",
        "mfa_required": "MFA significantly improves security - recommended for all companies",
    };
    return recommendations[variable.name];
}

function getSectionIcon(title: string): React.ReactNode {
    const icons: Record<string, React.ReactNode> = {
        "Leave": <Users className="w-3 h-3" />,
        "Remote Work": <Briefcase className="w-3 h-3" />,
        "Security": <Shield className="w-3 h-3" />,
        "Finance": <CreditCard className="w-3 h-3" />,
        "General": <FileText className="w-3 h-3" />,
    };
    return icons[title] || <FileText className="w-3 h-3" />;
}

function WelcomeMessage({ template }: { template: PolicyTemplate }) {
    return (
        <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
                <div className="bg-muted rounded-lg p-3">
                    <p className="text-sm text-foreground">
                        I&apos;ll help you create a comprehensive {template.name}. I&apos;ll ask a few questions about your organization, and you&apos;ll see the policy come to life in real-time.
                    </p>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                    Your company details will be auto-filled from your profile
                </p>
            </div>
        </div>
    );
}
