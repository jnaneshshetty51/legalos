"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
    ChevronLeft, ChevronRight, Check, Sparkles, Clock, Save,
    X, Loader2, ArrowRight, FileText, AlertCircle, RotateCcw,
    MessageSquare, Lightbulb, Eye, Edit3, Wand2, Send,
    ChevronDown, Plus, Minus, CheckCircle2, Circle,
    BookOpen, Scale, Shield, Zap, User, Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { CONTRACT_TEMPLATES, getWizardSteps, type ContractTemplate, type WizardStep, type TemplateVariable } from "@/lib/contract-templates";
import { CLAUSE_LIBRARY, getClauseById, type Clause } from "@/lib/clause-library";
import { generateContract, type GeneratedContract, type VariableValues } from "@/lib/contract-generator";

// ============================================================================
// CONVERSATIONAL WIZARD TYPES
// ============================================================================

type WizardPhase = "select" | "conversation" | "clauses" | "generating" | "preview";

interface ConversationalQuestion {
    id: string;
    text: string;
    subtext?: string;
    variable: TemplateVariable;
    autoFilled?: boolean;
    recommendation?: string;
}

interface AISuggestion {
    id: string;
    text: string;
    type: "info" | "warning" | "recommendation" | "legal";
    action?: "accept" | "dismiss";
}

interface WizardState {
    currentSectionIndex: number;
    currentQuestionIndex: number;
    answers: Record<string, string | boolean | number | undefined>;
    completedSections: Set<string>;
    visibleQuestions: string[];
    isGenerating: boolean;
}

interface ContractSection {
    id: string;
    title: string;
    icon: React.ReactNode;
    questions: ConversationalQuestion[];
    completed: boolean;
}

// ============================================================================
// MAIN CONTRACT WIZARD COMPONENT
// ============================================================================

interface ContractWizardProps {
    initialTemplateId?: string;
    companyData?: Record<string, unknown>;
    onComplete?: (contract: GeneratedContract) => void;
    onCancel?: () => void;
    className?: string;
}

export function ContractWizard({
    initialTemplateId,
    companyData,
    onComplete,
    onCancel,
    className,
}: ContractWizardProps) {
    const router = useRouter();
    const [phase, setPhase] = useState<WizardPhase>("select");
    const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);
    const [selectedClauses, setSelectedClauses] = useState<string[]>([]);
    const [generatedContract, setGeneratedContract] = useState<GeneratedContract | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const selectTemplate = useCallback((template: ContractTemplate) => {
        setSelectedTemplate(template);
        setSelectedClauses([...template.requiredClauses, ...template.defaultClauses.filter(c => !template.requiredClauses.includes(c))]);
        setPhase("conversation");
    }, []);

    // Initialize with template if provided
    useEffect(() => {
        if (initialTemplateId) {
            const template = CONTRACT_TEMPLATES.find((t) => t.id === initialTemplateId);
            if (template) {
                selectTemplate(template);
            }
        }
    }, [initialTemplateId, selectTemplate]);

    // Render template selection
    if (phase === "select") {
        return (
            <ConversationalTemplateSelector
                onSelect={selectTemplate}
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
    if (phase === "preview" && generatedContract) {
        return (
            <SplitScreenPreview
                contract={generatedContract}
                onEdit={() => setPhase("conversation")}
                onSendForSignature={() => {
                    onComplete?.(generatedContract);
                }}
                onDownload={(format) => {
                    console.log("Downloading as", format);
                }}
                className={className}
            />
        );
    }

    // Render conversational wizard with live preview
    if (phase === "conversation" && selectedTemplate) {
        return (
            <ConversationalFlow
                template={selectedTemplate}
                selectedClauses={selectedClauses}
                onClausesChange={setSelectedClauses}
                companyData={companyData}
                onComplete={(answers) => generateContractDraft(answers)}
                onBack={() => {
                    setSelectedTemplate(null);
                    setPhase("select");
                }}
                className={className}
            />
        );
    }

    // Render clause selection
    if (phase === "clauses" && selectedTemplate) {
        return (
            <ConversationalClauseSelector
                template={selectedTemplate}
                selectedClauses={selectedClauses}
                onClausesChange={setSelectedClauses}
                onComplete={() => generateContractDraft({})}
                onBack={() => setPhase("conversation")}
                className={className}
            />
        );
    }

    return null;

    // Clause selection completion handler
    async function generateContractDraft(answers: WizardState["answers"]) {
        if (!selectedTemplate) return;

        setPhase("generating");

        // Simulate AI generation time
        await new Promise((resolve) => setTimeout(resolve, 2500));

        const contract = generateContract(
            selectedTemplate.id,
            answers,
            selectedClauses,
            companyData
        );
        setGeneratedContract(contract);
        setPhase("preview");
    }
}

// ============================================================================
// CONVERSATIONAL FLOW - Main split-screen wizard experience
// ============================================================================

interface ConversationalFlowProps {
    template: ContractTemplate;
    selectedClauses: string[];
    onClausesChange: (clauses: string[]) => void;
    companyData?: Record<string, unknown>;
    onComplete: (answers: WizardState["answers"]) => void;
    onBack: () => void;
    className?: string;
}

function ConversationalFlow({
    template,
    selectedClauses,
    onClausesChange,
    companyData,
    onComplete,
    onBack,
    className,
}: ConversationalFlowProps) {
    const [wizardState, setWizardState] = useState<WizardState>({
        currentSectionIndex: 0,
        currentQuestionIndex: 0,
        answers: {},
        completedSections: new Set(),
        visibleQuestions: [],
        isGenerating: false,
    });
    const [dismissedSuggestions, setDismissedSuggestions] = useState<AISuggestion[] | null>(null);
    const [showClauseSelector, setShowClauseSelector] = useState(false);
    const [conversationHistory, setConversationHistory] = useState<Array<{ role: "ai" | "user", content: string }>>([]);
    const [currentInput, setCurrentInput] = useState("");

    // Build sections from template variables
    const sections = useMemo(() => {
        const wizardSteps = getWizardSteps(template);
        return wizardSteps.map((step, idx) => {
            const questions: ConversationalQuestion[] = step.variables.map((variable) => {
                // Check for auto-fill from company data
                let autoFilled = false;
                let autoFilledValue = "";
                if (variable.autoFill?.source === "company" && companyData) {
                    const companyValue = companyData[variable.autoFill.field || ""];
                    if (companyValue) {
                        autoFilled = true;
                        autoFilledValue = String(companyValue);
                    }
                }

                return {
                    id: variable.name,
                    text: getConversationalQuestionText(variable),
                    subtext: getConversationalSubtext(variable),
                    variable,
                    autoFilled,
                    recommendation: getVariableRecommendation(variable, template.key),
                };
            });

            return {
                id: `section-${idx}`,
                title: step.title,
                icon: getSectionIcon(step.title),
                questions,
                completed: false,
            };
        });
    }, [template, companyData]);

    const currentSection = sections[wizardState.currentSectionIndex];
    const currentQuestion = currentSection?.questions[wizardState.currentQuestionIndex];
    const totalQuestions = sections.reduce((acc, s) => acc + s.questions.length, 0);
    const answeredQuestions = Object.keys(wizardState.answers).filter(
        k => wizardState.answers[k] !== undefined && wizardState.answers[k] !== ""
    ).length;

    // Initialize with first question
    useEffect(() => {
        if (sections.length > 0 && !currentQuestion) {
            setWizardState(prev => ({
                ...prev,
                currentSectionIndex: 0,
                currentQuestionIndex: 0,
            }));
        }
    }, [sections]);

    // Generate AI suggestions based on current answers. Dismissal is tracked by
    // comparing against the exact array reference dismissed, so new suggestions
    // (a new array produced when answers/template/sections change) reappear
    // automatically without needing an effect to reset a "dismissed" flag.
    const generatedSuggestions = useMemo(
        () => generateAISuggestions(wizardState.answers, template, sections),
        [wizardState.answers, template, sections]
    );
    const aiSuggestions = dismissedSuggestions === generatedSuggestions ? [] : generatedSuggestions;

    const advanceToNextQuestion = useCallback(() => {
        setWizardState(prev => {
            const currentS = sections[prev.currentSectionIndex];

            // Check if current section has more questions
            if (prev.currentQuestionIndex < currentS.questions.length - 1) {
                return {
                    ...prev,
                    currentQuestionIndex: prev.currentQuestionIndex + 1,
                };
            }

            // Move to next section
            if (prev.currentSectionIndex < sections.length - 1) {
                const newCompletedSections = new Set(prev.completedSections);
                newCompletedSections.add(currentS.id);

                return {
                    ...prev,
                    currentSectionIndex: prev.currentSectionIndex + 1,
                    currentQuestionIndex: 0,
                    completedSections: newCompletedSections,
                };
            }

            return prev;
        });
    }, [sections]);

    const handleAnswer = useCallback((questionId: string, value: string | boolean | number | undefined) => {
        setWizardState(prev => {
            const newAnswers = { ...prev.answers, [questionId]: value };

            // Add to conversation history
            const question = sections
                .flatMap(s => s.questions)
                .find(q => q.id === questionId);

            if (question) {
                setConversationHistory(h => [
                    ...h,
                    { role: "ai" as const, content: question.text },
                    { role: "user" as const, content: String(value) },
                ]);
            }

            return {
                ...prev,
                answers: newAnswers,
            };
        });

        // Auto-advance to next question after short delay
        setTimeout(() => {
            advanceToNextQuestion();
        }, 300);
    }, [sections, advanceToNextQuestion]);

    const handleBack = () => {
        setWizardState(prev => {
            if (prev.currentQuestionIndex > 0) {
                return {
                    ...prev,
                    currentQuestionIndex: prev.currentQuestionIndex - 1,
                };
            }

            if (prev.currentSectionIndex > 0) {
                const prevSection = sections[prev.currentSectionIndex - 1];
                return {
                    ...prev,
                    currentSectionIndex: prev.currentSectionIndex - 1,
                    currentQuestionIndex: Math.max(0, prevSection.questions.length - 1),
                };
            }

            return prev;
        });
    };

    const canProceed = useMemo(() => {
        if (!currentQuestion) return false;
        const value = wizardState.answers[currentQuestion.id];
        return value !== undefined && value !== "" && value !== null;
    }, [currentQuestion, wizardState.answers]);

    const progress = (answeredQuestions / totalQuestions) * 100;
    const isLastQuestion = wizardState.currentSectionIndex === sections.length - 1 &&
        wizardState.currentQuestionIndex === currentSection?.questions.length - 1;

    return (
        <div className={cn("flex h-full bg-background", className)}>
            {/* Left Panel - Conversational Wizard */}
            <div className="w-[480px] border-r border-border flex flex-col bg-card">
                {/* Header */}
                <div className="p-4 border-b border-border">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                <MessageSquare className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                                <h2 className="text-sm font-semibold text-foreground">
                                    {template.name}
                                </h2>
                                <p className="text-[10px] text-muted-foreground">
                                    Conversational drafting
                                </p>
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
                                    <div className={cn(
                                        "flex-1 h-px mx-2",
                                        wizardState.completedSections.has(section.id)
                                            ? "bg-green-500/30"
                                            : "bg-border"
                                    )} />
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Overall Progress */}
                    <div className="mt-3 flex items-center gap-3">
                        <Progress value={progress} className="h-1.5 flex-1" />
                        <span className="text-[10px] text-muted-foreground shrink-0">
                            {answeredQuestions}/{totalQuestions}
                        </span>
                    </div>
                </div>

                {/* Conversation Area */}
                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-6">
                        {/* Welcome Message */}
                        {conversationHistory.length === 0 && (
                            <WelcomeMessage template={template} />
                        )}

                        {/* Conversation History */}
                        {conversationHistory.map((msg, idx) => (
                            <div
                                key={idx}
                                className={cn(
                                    "flex gap-3",
                                    msg.role === "user" ? "justify-end" : "justify-start"
                                )}
                            >
                                {msg.role === "ai" && (
                                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                        <Sparkles className="w-3 h-3 text-primary" />
                                    </div>
                                )}
                                <div className={cn(
                                    "max-w-[80%] px-3 py-2 rounded-lg text-sm",
                                    msg.role === "ai"
                                        ? "bg-muted text-foreground"
                                        : "bg-primary text-primary-foreground"
                                )}>
                                    {msg.content}
                                </div>
                            </div>
                        ))}

                        {/* Current Question */}
                        {currentQuestion && (
                            <CurrentQuestionCard
                                question={currentQuestion}
                                value={wizardState.answers[currentQuestion.id]}
                                onAnswer={(value) => handleAnswer(currentQuestion.id, value)}
                                onSkip={() => handleAnswer(currentQuestion.id, undefined)}
                            />
                        )}
                    </div>
                </ScrollArea>

                {/* Navigation Footer */}
                <div className="p-4 border-t border-border bg-background">
                    <div className="flex items-center justify-between">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleBack}
                            disabled={wizardState.currentSectionIndex === 0 && wizardState.currentQuestionIndex === 0}
                        >
                            <ChevronLeft className="w-4 h-4 mr-1" />
                            Back
                        </Button>

                        {isLastQuestion && canProceed ? (
                            <Button size="sm" onClick={() => setShowClauseSelector(true)}>
                                Review Clauses
                                <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                        ) : (
                            <Button
                                size="sm"
                                onClick={advanceToNextQuestion}
                                disabled={!canProceed}
                            >
                                {currentQuestion?.variable.required ? "Next" : "Skip"}
                                <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                        )}
                    </div>
                </div>

                {/* AI Suggestions Panel (Collapsed) */}
                {aiSuggestions.length > 0 && (
                    <div className="border-t border-border p-3 bg-primary/5">
                        <button
                            onClick={() => setDismissedSuggestions(generatedSuggestions)}
                            className="flex items-center gap-2 text-xs text-primary font-medium"
                        >
                            <Lightbulb className="w-3 h-3" />
                            {aiSuggestions.length} AI suggestions active
                            <ChevronDown className="w-3 h-3 ml-auto" />
                        </button>
                    </div>
                )}
            </div>

            {/* Center Panel - Live Contract Preview */}
            <div className="flex-1 flex flex-col">
                {/* Preview Header */}
                <div className="p-4 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Live Preview</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Auto-updates as you answer</span>
                    </div>
                </div>

                {/* Preview Content */}
                <ScrollArea className="flex-1">
                    <LiveContractPreview
                        template={template}
                        answers={wizardState.answers}
                        selectedClauses={selectedClauses}
                    />
                </ScrollArea>

                {/* Right Sidebar - Contract Health */}
                <ContractHealthSidebar
                    template={template}
                    answers={wizardState.answers}
                    selectedClauses={selectedClauses}
                    aiSuggestions={aiSuggestions}
                />
            </div>

            {/* Clause Selector Modal */}
            {showClauseSelector && (
                <ClauseSelectorModal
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
// CONVERSATIONAL QUESTION COMPONENTS
// ============================================================================

interface CurrentQuestionCardProps {
    question: ConversationalQuestion;
    value: string | boolean | number | undefined;
    onAnswer: (value: string | boolean | number | undefined) => void;
    onSkip: () => void;
}

function CurrentQuestionCard({ question, value, onAnswer, onSkip }: CurrentQuestionCardProps) {
    const { variable, recommendation } = question;

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* AI Avatar & Question */}
            <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 space-y-2">
                    <p className="text-sm font-medium text-foreground">
                        {question.text}
                    </p>
                    {question.subtext && (
                        <p className="text-xs text-muted-foreground">
                            {question.subtext}
                        </p>
                    )}
                    {recommendation && (
                        <div className="flex items-start gap-2 p-2 rounded-lg bg-primary/5 border border-primary/10">
                            <Lightbulb className="w-3 h-3 text-primary mt-0.5 shrink-0" />
                            <p className="text-[10px] text-primary">{recommendation}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Input Field */}
            <div className="ml-11">
                <QuestionInput
                    variable={variable}
                    value={value}
                    onChange={onAnswer}
                />

                {/* Auto-filled indicator */}
                {question.autoFilled && (
                    <div className="flex items-center gap-1 mt-2 text-[10px] text-green-600">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Auto-filled from your company profile</span>
                    </div>
                )}

                {/* Skip option for non-required */}
                {!variable.required && (
                    <button
                        onClick={onSkip}
                        className="mt-2 text-[10px] text-muted-foreground hover:text-foreground"
                    >
                        Skip this question
                    </button>
                )}
            </div>
        </div>
    );
}

interface QuestionInputProps {
    variable: TemplateVariable;
    value: string | boolean | number | undefined;
    onChange: (value: string | boolean | number | undefined) => void;
}

function QuestionInput({ variable, value, onChange }: QuestionInputProps) {
    const baseClasses = "w-full h-11 px-4 text-sm border border-border rounded-lg bg-background transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary";

    switch (variable.type) {
        case "select":
            return (
                <select
                    value={(value as string) || ""}
                    onChange={(e) => onChange(e.target.value)}
                    className={baseClasses}
                >
                    <option value="">Select {variable.label.toLowerCase()}...</option>
                    {variable.options?.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </select>
            );

        case "boolean":
            return (
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => onChange(true)}
                        className={cn(
                            "flex-1 h-11 rounded-lg border transition-all flex items-center justify-center gap-2",
                            value === true || value === "true"
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-background border-border hover:border-primary/50"
                        )}
                    >
                        <Check className="w-4 h-4" />
                        Yes
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(false)}
                        className={cn(
                            "flex-1 h-11 rounded-lg border transition-all flex items-center justify-center gap-2",
                            value === false || value === "false"
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-background border-border hover:border-primary/50"
                        )}
                    >
                        <X className="w-4 h-4" />
                        No
                    </button>
                </div>
            );

        case "date":
            return (
                <input
                    type="date"
                    value={(value as string) || ""}
                    onChange={(e) => onChange(e.target.value)}
                    className={baseClasses}
                />
            );

        case "currency":
            return (
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                        ₹
                    </span>
                    <input
                        type="number"
                        value={(value as string) || ""}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="0"
                        className={cn(baseClasses, "pl-8")}
                    />
                </div>
            );

        case "textarea":
            return (
                <textarea
                    value={(value as string) || ""}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={variable.placeholder || `Enter ${variable.label.toLowerCase()}...`}
                    className={cn(baseClasses, "h-24 resize-none pt-2")}
                />
            );

        default:
            return (
                <input
                    type={variable.type === "number" ? "number" : "text"}
                    value={(value as string) || ""}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={variable.placeholder || `Enter ${variable.label.toLowerCase()}...`}
                    className={baseClasses}
                />
            );
    }
}

// ============================================================================
// LIVE CONTRACT PREVIEW
// ============================================================================

interface LiveContractPreviewProps {
    template: ContractTemplate;
    answers: Record<string, string | boolean | number | undefined>;
    selectedClauses: string[];
}

function LiveContractPreview({ template, answers, selectedClauses }: LiveContractPreviewProps) {
    // Generate a preview of the contract content based on current answers
    const previewContent = useMemo(() => {
        return generatePreviewContent(template, answers, selectedClauses);
    }, [template, answers, selectedClauses]);

    return (
        <div className="p-6">
            <div className="bg-card border border-border rounded-lg p-6 font-mono text-sm whitespace-pre-wrap leading-relaxed">
                {previewContent}
            </div>
        </div>
    );
}

function generatePreviewContent(
    template: ContractTemplate,
    answers: Record<string, string | boolean | number | undefined>,
    selectedClauses: string[]
): string {
    // Simple preview generation - replace placeholders with answers
    let content = `${template.name.toUpperCase()}\n\n`;
    content += "This Agreement is entered into as of the date last signed below.\n\n";

    // Add party information
    const companyName = answers.company_name || answers.company_name?.toString() || "[Company Name]";
    const employeeName = answers.employee_name || answers.counterparty_name || answers.freelancer_name || "[Party Name]";

    content += `BETWEEN:\n\n${companyName}, a company incorporated under the laws of India, having its registered office at ${answers.company_address || answers.address || "[Address]"} (hereinafter referred to as the "First Party")\n\nAND\n\n${employeeName} (hereinafter referred to as the "Second Party")\n\nWHEREAS:\n\nThe First Party desires to engage the Second Party for the purpose of ${answers.purpose || answers.project_description || "[Purpose]"}.\n\nNOW THEREFORE, the parties agree as follows:\n\n`;

    // Add selected clauses summary
    content += "1. SCOPE OF WORK\n";
    content += `The Second Party agrees to perform the services as ${answers.designation || answers.project_name || "[Designation/Role]"}.\n\n`;

    if (answers.ctc || answers.payment_amount || answers.contract_value) {
        content += "2. COMPENSATION\n";
        const amount = answers.ctc || answers.payment_amount || answers.contract_value;
        content += `The First Party shall pay the Second Party a total consideration of ₹${amount} as per the terms agreed upon.\n\n`;
    }

    // Show which clauses are included
    content += "3. KEY TERMS INCLUDED\n";
    selectedClauses.slice(0, 5).forEach((clauseId, idx) => {
        const clause = getClauseById(clauseId);
        if (clause) {
            content += `${idx + 1}. ${clause.name}\n`;
        }
    });

    content += "\n\n[Additional clauses will be included in the final document based on your selections]";

    return content;
}

// ============================================================================
// CONTRACT HEALTH SIDEBAR
// ============================================================================

interface ContractHealthSidebarProps {
    template: ContractTemplate;
    answers: Record<string, string | boolean | number | undefined>;
    selectedClauses: string[];
    aiSuggestions: AISuggestion[];
}

function ContractHealthSidebar({
    template,
    answers,
    selectedClauses,
    aiSuggestions,
}: ContractHealthSidebarProps) {
    const requiredVars = template.variables.filter(v => v.required);
    const answeredRequired = requiredVars.filter(v =>
        answers[v.name] !== undefined && answers[v.name] !== ""
    ).length;

    const healthScore = Math.round((answeredRequired / requiredVars.length) * 100);
    const wordCountEstimate = Math.round(800 + (Object.keys(answers).length * 50));
    const clauseCount = selectedClauses.length;
    const missingCount = requiredVars.length - answeredRequired;

    return (
        <div className="w-64 border-l border-border bg-card p-4 space-y-4">
            <h3 className="text-xs font-semibold text-foreground flex items-center gap-2">
                <Shield className="w-3 h-3" />
                Contract Health
            </h3>

            {/* Health Score */}
            <div className="text-center p-4 rounded-lg bg-muted/50">
                <div className={cn(
                    "text-3xl font-bold",
                    healthScore >= 80 ? "text-green-500" :
                        healthScore >= 50 ? "text-yellow-500" : "text-red-500"
                )}>
                    {healthScore}%
                </div>
                <div className="text-[10px] text-muted-foreground mt-1">
                    {healthScore >= 80 ? "Looking good!" : "Needs more info"}
                </div>
            </div>

            {/* Stats */}
            <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Word Count</span>
                    <span className="font-medium">{wordCountEstimate}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Clauses</span>
                    <span className="font-medium">{clauseCount}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Missing</span>
                    <span className={cn(
                        "font-medium",
                        missingCount > 0 ? "text-yellow-500" : "text-green-500"
                    )}>
                        {missingCount} items
                    </span>
                </div>
            </div>

            {/* Sections Checklist */}
            <div>
                <h4 className="text-[10px] font-medium text-muted-foreground mb-2">Sections</h4>
                <div className="space-y-1">
                    {["Parties", "Scope", "Payment", "Confidentiality", "Termination"].map((section, idx) => {
                        const isComplete = idx < 3; // Simplified logic
                        return (
                            <div key={section} className="flex items-center gap-2 text-xs">
                                {isComplete ? (
                                    <CheckCircle2 className="w-3 h-3 text-green-500" />
                                ) : (
                                    <Circle className="w-3 h-3 text-muted-foreground" />
                                )}
                                <span className={isComplete ? "text-foreground" : "text-muted-foreground"}>
                                    {section}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* AI Suggestions */}
            {aiSuggestions.length > 0 && (
                <div>
                    <h4 className="text-[10px] font-medium text-muted-foreground mb-2 flex items-center gap-1">
                        <Lightbulb className="w-3 h-3" />
                        AI Suggestions
                    </h4>
                    <div className="space-y-1">
                        {aiSuggestions.slice(0, 3).map((suggestion) => (
                            <div
                                key={suggestion.id}
                                className="p-2 rounded bg-primary/5 text-[10px] text-primary"
                            >
                                {suggestion.text}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Indian Context */}
            {template.indianContext && (
                <div className="p-3 rounded-lg border border-primary/10 bg-primary/5">
                    <h4 className="text-[10px] font-medium text-primary flex items-center gap-1 mb-1">
                        <Scale className="w-3 h-3" />
                        Indian Legal Context
                    </h4>
                    {template.indianContext.complianceNotes?.slice(0, 2).map((note, idx) => (
                        <p key={idx} className="text-[9px] text-muted-foreground mt-1">
                            {note}
                        </p>
                    ))}
                </div>
            )}
        </div>
    );
}

// ============================================================================
// CLAUSE SELECTOR MODAL
// ============================================================================

interface ClauseSelectorModalProps {
    template: ContractTemplate;
    selectedClauses: string[];
    onClausesChange: (clauses: string[]) => void;
    onComplete: () => void;
    onClose: () => void;
}

function ClauseSelectorModal({
    template,
    selectedClauses,
    onClausesChange,
    onComplete,
    onClose,
}: ClauseSelectorModalProps) {
    const [conversation, setConversation] = useState<Array<{ role: "ai" | "user", content: string }>>([
        {
            role: "ai",
            content: `I've collected the basic information. Now let's customize your contract with the right clauses. Based on your ${template.name}, I recommend including these clauses:`
        }
    ]);
    const [pendingClauses, setPendingClauses] = useState<string[]>([...template.requiredClauses, ...template.defaultClauses]);
    const [localSelected, setLocalSelected] = useState<Set<string>>(new Set([...template.requiredClauses, ...template.defaultClauses]));

    const recommendedClauses = useMemo(() => {
        return pendingClauses
            .map(id => getClauseById(id))
            .filter((c): c is Clause => c !== undefined)
            .filter(c => !template.requiredClauses.includes(c.id));
    }, [pendingClauses, template]);

    const requiredClauses = useMemo(() => {
        return template.requiredClauses
            .map(id => getClauseById(id))
            .filter((c): c is Clause => c !== undefined);
    }, [template]);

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

    const handleAcceptAll = () => {
        setLocalSelected(new Set([...template.requiredClauses, ...template.defaultClauses]));
        setConversation(prev => [...prev, { role: "user", content: "Yes, include all recommended clauses" }]);
    };

    const handleCustomize = () => {
        setConversation(prev => [...prev, { role: "user", content: "Let me review and customize the clauses" }]);
    };

    const handleComplete = () => {
        onClausesChange(Array.from(localSelected));
        onComplete();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-xl shadow-2xl w-[700px] max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary" />
                        <h2 className="text-lg font-semibold">Customize Your Clauses</h2>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                {/* Conversation + Clauses */}
                <div className="flex-1 overflow-hidden flex">
                    {/* Left - Conversation */}
                    <div className="w-1/2 border-r border-border p-4 overflow-y-auto">
                        <div className="space-y-4">
                            {conversation.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={cn(
                                        "flex gap-2",
                                        msg.role === "user" ? "justify-end" : "justify-start"
                                    )}
                                >
                                    {msg.role === "ai" && (
                                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                            <Sparkles className="w-3 h-3 text-primary" />
                                        </div>
                                    )}
                                    <div className={cn(
                                        "max-w-[85%] px-3 py-2 rounded-lg text-sm",
                                        msg.role === "ai"
                                            ? "bg-muted text-foreground"
                                            : "bg-primary text-primary-foreground"
                                    )}>
                                        {msg.content}
                                    </div>
                                </div>
                            ))}

                            {/* Recommended Clauses */}
                            {conversation.length === 1 && (
                                <div className="space-y-2 mt-4">
                                    {recommendedClauses.slice(0, 4).map((clause) => (
                                        <div
                                            key={clause.id}
                                            className="p-3 rounded-lg border border-border bg-card"
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                                                <span className="text-sm font-medium">{clause.name}</span>
                                            </div>
                                            <p className="text-[10px] text-muted-foreground">
                                                {clause.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Action Buttons */}
                            {conversation.length === 1 && (
                                <div className="flex gap-2 mt-4">
                                    <Button size="sm" onClick={handleAcceptAll} className="flex-1">
                                        Accept All
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={handleCustomize} className="flex-1">
                                        Customize
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right - Clause List */}
                    <div className="flex-1 p-4 overflow-y-auto">
                        <h3 className="text-sm font-medium mb-3">Select Clauses</h3>

                        {/* Required Clauses */}
                        <div className="mb-4">
                            <p className="text-[10px] text-muted-foreground mb-2">Required by law</p>
                            {requiredClauses.map((clause) => (
                                <div
                                    key={clause.id}
                                    className="flex items-center gap-2 p-2 rounded bg-muted/50 mb-1"
                                >
                                    <Check className="w-4 h-4 text-green-500" />
                                    <span className="text-sm">{clause.name}</span>
                                    <Badge variant="secondary" className="ml-auto text-[8px]">Required</Badge>
                                </div>
                            ))}
                        </div>

                        {/* Optional Clauses */}
                        <div>
                            <p className="text-[10px] text-muted-foreground mb-2">Optional clauses</p>
                            {recommendedClauses.map((clause) => (
                                <button
                                    key={clause.id}
                                    onClick={() => toggleClause(clause.id)}
                                    className={cn(
                                        "w-full flex items-center gap-2 p-2 rounded mb-1 transition-colors text-left",
                                        localSelected.has(clause.id)
                                            ? "bg-primary/10 border border-primary/20"
                                            : "bg-card border border-border hover:border-primary/30"
                                    )}
                                >
                                    <div className={cn(
                                        "w-4 h-4 rounded border flex items-center justify-center",
                                        localSelected.has(clause.id)
                                            ? "bg-primary border-primary"
                                            : "border-border"
                                    )}>
                                        {localSelected.has(clause.id) && (
                                            <Check className="w-3 h-3 text-white" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <span className="text-sm">{clause.name}</span>
                                        <p className="text-[9px] text-muted-foreground truncate">
                                            {clause.description}
                                        </p>
                                    </div>
                                    {clause.riskLevel === "high" && (
                                        <Badge variant="destructive" className="text-[8px]">High Risk</Badge>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-border flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">
                        {localSelected.size} clauses selected
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={onClose}>
                            Back to Questions
                        </Button>
                        <Button onClick={handleComplete}>
                            Generate Contract
                            <Sparkles className="w-4 h-4 ml-1" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// TEMPLATE SELECTOR - Enhanced with conversational messaging
// ============================================================================

interface ConversationalTemplateSelectorProps {
    onSelect: (template: ContractTemplate) => void;
    className?: string;
}

function ConversationalTemplateSelector({ onSelect, className }: ConversationalTemplateSelectorProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [welcomeStep, setWelcomeStep] = useState(true);

    const categories = [
        { id: "all", name: "All Types", icon: "📋" },
        { id: "hr", name: "HR & People", icon: "👔" },
        { id: "legal", name: "Legal", icon: "⚖️" },
        { id: "business", name: "Business", icon: "💼" },
        { id: "startup", name: "Startup", icon: "🚀" },
        { id: "technology", name: "Technology", icon: "💻" },
    ];

    const filteredTemplates = CONTRACT_TEMPLATES.filter((template) => {
        const matchesSearch =
            searchQuery === "" ||
            template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            template.shortName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === "all" || template.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const popularTemplates = CONTRACT_TEMPLATES.filter((t) => t.popularity >= 85).slice(0, 4);

    return (
        <div className={cn("flex flex-col h-full bg-background", className)}>
            {/* Welcome Header */}
            <div className="border-b border-border p-6">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shrink-0">
                        <Wand2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground mb-1">
                            What shall we draft today?
                        </h1>
                        <p className="text-muted-foreground">
                            Tell me what kind of contract you need, and I&apos;ll guide you through it step by step.
                        </p>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
                <div className="p-6 space-y-8">
                    {/* Popular */}
                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-primary" />
                            Most Popular
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {popularTemplates.map((template) => (
                                <TemplateCard
                                    key={template.id}
                                    template={template}
                                    onClick={() => onSelect(template)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Categories */}
                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3">
                            Browse by Category
                        </h3>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={cn(
                                        "px-3 py-1.5 rounded-full text-xs font-medium transition-colors border",
                                        selectedCategory === cat.id
                                            ? "bg-primary text-primary-foreground border-primary"
                                            : "bg-transparent text-muted-foreground border-border hover:border-foreground/30"
                                    )}
                                >
                                    {cat.icon} {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* All Templates */}
                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3">
                            All Contract Types ({filteredTemplates.length})
                        </h3>
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                            {filteredTemplates.map((template) => (
                                <TemplateCard
                                    key={template.id}
                                    template={template}
                                    onClick={() => onSelect(template)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// TEMPLATE CARD - Enhanced with conversational hover
// ============================================================================

interface TemplateCardProps {
    template: ContractTemplate;
    onClick: () => void;
}

function TemplateCard({ template, onClick }: TemplateCardProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "group text-left p-4 rounded-lg border transition-all",
                "hover:border-primary/50 hover:bg-primary/5",
                "focus:outline-none focus:ring-2 focus:ring-primary/20"
            )}
        >
            <div className="flex items-start gap-3">
                <div
                    className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0",
                        template.bgColor
                    )}
                >
                    {template.icon}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <h4 className="font-medium text-foreground text-sm group-hover:text-primary transition-colors">
                            {template.shortName}
                        </h4>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 shrink-0">
                            {template.estimatedTime}
                        </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {template.description}
                    </p>
                </div>
            </div>
        </button>
    );
}

// ============================================================================
// GENERATING STATE
// ============================================================================

interface GeneratingStateProps {
    templateName: string;
    className?: string;
}

function GeneratingState({ templateName, className }: GeneratingStateProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center h-full p-8", className)}>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center mb-6 animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">
                AI is Drafting Your Contract
            </h2>
            <p className="text-muted-foreground text-center max-w-md mb-6">
                Our AI is analyzing your inputs, selecting optimal clauses, and generating
                a professionally structured {templateName}...
            </p>
            <div className="w-64">
                <Progress value={100} className="h-1 animate-pulse" />
            </div>
            <div className="flex items-center gap-2 mt-6 text-xs text-muted-foreground">
                <Sparkles className="w-3.5 h-3.5" />
                <span>This usually takes 2-3 seconds</span>
            </div>
        </div>
    );
}

// ============================================================================
// SPLIT SCREEN PREVIEW
// ============================================================================

interface SplitScreenPreviewProps {
    contract: GeneratedContract;
    onEdit: () => void;
    onSendForSignature: () => void;
    onDownload: (format: "pdf" | "docx" | "txt") => void;
    className?: string;
}

function SplitScreenPreview({
    contract,
    onEdit,
    onSendForSignature,
    onDownload,
    className,
}: SplitScreenPreviewProps) {
    return (
        <div className={cn("flex flex-col h-full bg-background", className)}>
            {/* Preview Header */}
            <div className="p-4 border-b border-border flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">{contract.name}</h2>
                    <p className="text-xs text-muted-foreground">{contract.metadata.templateName}</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={onEdit}>
                        <Edit3 className="w-4 h-4 mr-1" />
                        Edit
                    </Button>
                    <Button size="sm" onClick={onSendForSignature}>
                        <Send className="w-4 h-4 mr-1" />
                        Send for Signature
                    </Button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="bg-card border border-border rounded-lg p-8 max-w-3xl mx-auto font-mono text-sm whitespace-pre-wrap leading-relaxed">
                    {contract.content}
                </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="p-4 border-t border-border bg-card">
                <div className="flex items-center justify-between max-w-3xl mx-auto">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                            <Save className="w-4 h-4 mr-1" />
                            Save Draft
                        </Button>
                        <Button variant="ghost" size="sm">
                            <FileText className="w-4 h-4 mr-1" />
                            Save as Template
                        </Button>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => onDownload("pdf")}>
                            Download PDF
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => onDownload("docx")}>
                            Download DOCX
                        </Button>
                        <Button size="sm" onClick={onSendForSignature}>
                            <Send className="w-4 h-4 mr-1" />
                            Send for Signature
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// CONVERSATIONAL CLAUSE SELECTOR - Standalone page variant
// ============================================================================

interface ConversationalClauseSelectorProps {
    template: ContractTemplate;
    selectedClauses: string[];
    onClausesChange: (clauses: string[]) => void;
    onComplete: () => void;
    onBack: () => void;
    className?: string;
}

function ConversationalClauseSelector({
    template,
    selectedClauses,
    onClausesChange,
    onComplete,
    onBack,
    className,
}: ConversationalClauseSelectorProps) {
    return (
        <div className={cn("flex h-full", className)}>
            <div className="flex-1 flex flex-col">
                <div className="border-b border-border p-4">
                    <h2 className="text-lg font-semibold">Customize Your Contract</h2>
                    <p className="text-sm text-muted-foreground">
                        Add optional clauses to tailor the agreement
                    </p>
                </div>

                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                        {CLAUSE_LIBRARY.filter(c =>
                            template.defaultClauses.includes(c.id) ||
                            template.requiredClauses.includes(c.id)
                        ).map((clause) => (
                            <div
                                key={clause.id}
                                className="p-4 rounded-lg border border-border bg-card"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-medium">{clause.name}</h3>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {clause.description}
                                        </p>
                                    </div>
                                    {template.requiredClauses.includes(clause.id) ? (
                                        <Badge>Required</Badge>
                                    ) : (
                                        <Button variant="outline" size="sm">
                                            Remove
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>

                <div className="border-t border-border p-4 bg-card flex justify-between">
                    <Button variant="outline" onClick={onBack}>
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Back
                    </Button>
                    <Button onClick={onComplete}>
                        Generate Contract
                        <Sparkles className="w-4 h-4 ml-1" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getConversationalQuestionText(variable: TemplateVariable): string {
    // Transform variable label into a conversational question
    const label = variable.label;

    const questionTemplates: Record<string, string> = {
        "company_name": "What is your company name?",
        "company_address": "Where is your company located?",
        "employee_name": "What is the employee's full name?",
        "employee_email": "What is their email address?",
        "designation": "What will be their designation or role?",
        "department": "Which department will they belong to?",
        "date_of_joining": "When are they joining?",
        "work_location": "Where will they work from?",
        "ctc": "What is the total CTC (cost to company)?",
        "base_salary": "What is the base salary component?",
        "probation": "What probation period would you like to set?",
        "notice_period": "What notice period should apply?",
    };

    return questionTemplates[variable.name] || `What is the ${label.toLowerCase()}?`;
}

function getConversationalSubtext(variable: TemplateVariable): string | undefined {
    const subtexts: Record<string, string> = {
        "ctc": "Include all components like base, allowances, and benefits",
        "probation": "Standard is 3-6 months in India",
        "notice_period": "Typically 30-90 days for senior roles",
        "work_location": "This affects remote work and relocation policies",
    };
    return subtexts[variable.name];
}

function getVariableRecommendation(variable: TemplateVariable, templateKey: string): string | undefined {
    const recommendations: Record<string, Record<string, string>> = {
        employment: {
            probation: "6 months is standard for most roles in India",
            notice_period: "30 days is common; 60-90 days for senior positions",
            work_location: "Remote work policies should be clearly defined",
        },
        nda_mutual: {
            duration: "3 years is standard for most business relationships",
            jurisdiction: "Karnataka courts are commonly used for tech companies",
        },
    };

    return recommendations[templateKey]?.[variable.name];
}

function getSectionIcon(title: string): React.ReactNode {
    const icons: Record<string, React.ReactNode> = {
        "Parties": <User className="w-3 h-3" />,
        "Purpose & Type": <FileText className="w-3 h-3" />,
        "Terms & Jurisdiction": <Scale className="w-3 h-3" />,
        "Company Details": <Building2 className="w-3 h-3" />,
        "Employee Details": <User className="w-3 h-3" />,
        "Role & Position": <BookOpen className="w-3 h-3" />,
        "Joining & Work": <Clock className="w-3 h-3" />,
        "Compensation": <Sparkles className="w-3 h-3" />,
        "Leave & Benefits": <Shield className="w-3 h-3" />,
    };
    return icons[title] || <FileText className="w-3 h-3" />;
}

function generateAISuggestions(
    answers: Record<string, string | boolean | number | undefined>,
    template: ContractTemplate,
    sections: ContractSection[]
): AISuggestion[] {
    const suggestions: AISuggestion[] = [];

    // Suggest non-compete for employment contracts with senior roles
    if (template.key === "employment") {
        const designation = answers.designation as string;
        if (designation && (designation.toLowerCase().includes("senior") ||
            designation.toLowerCase().includes("lead") ||
            designation.toLowerCase().includes("manager") ||
            designation.toLowerCase().includes("director"))) {
            suggestions.push({
                id: "non-compete-senior",
                text: "For senior roles, consider adding a non-compete clause to protect business interests",
                type: "recommendation",
                action: "accept",
            });
        }
    }

    // GST implications for high-value contracts
    const ctc = answers.ctc as number;
    if (ctc && ctc > 500000) {
        suggestions.push({
            id: " gst-note",
            text: "For CTC above ₹5L, ensure compliance with PF and gratuity requirements",
            type: "legal",
        });
    }

    // Remote work note
    const workLocation = answers.work_location as string;
    if (workLocation && workLocation.toLowerCase().includes("remote")) {
        suggestions.push({
            id: "remote-policy",
            text: "Add a home office policy to clarify equipment and expense guidelines",
            type: "info",
        });
    }

    return suggestions;
}

function WelcomeMessage({ template }: { template: ContractTemplate }) {
    const messages: Record<string, string> = {
        employment: "Let's create an employment agreement. I'll ask you a few questions about the employee and the role, and you'll see the contract come to life in real-time.",
        nda_mutual: "I'll help you create a mutual NDA. This protects both parties when sharing confidential information. Let's get started with the details.",
        freelancer: "Let's draft a freelancer agreement. I'll need to know about the project scope, deliverables, and payment terms.",
        default: `I'll guide you through creating this ${template.name}. Your answers will shape the contract in real-time.`
    };

    return (
        <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
                <div className="bg-muted rounded-lg p-3">
                    <p className="text-sm text-foreground">
                        {messages[template.key] || messages.default}
                    </p>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                    Your company details will be auto-filled from your profile
                </p>
            </div>
        </div>
    );
}
