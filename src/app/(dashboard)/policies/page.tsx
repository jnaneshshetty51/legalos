"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
    Shield, Plus, FileText, Clock, CheckCircle2,
    ChevronRight, Sparkles, ArrowRight, Users, Briefcase,
    CreditCard, Scale, Search, Filter, MoreVertical,
    Edit, Copy, Trash2, Download, Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { PolicyWizard } from "@/components/policies/PolicyWizard";
import { POLICY_TEMPLATES, POLICY_CATEGORIES, type GeneratedPolicy } from "@/lib/policy-templates";

// ============================================================================
// CSS STYLES
// ============================================================================

const CSS = `
.policies-page {
    min-height: 100vh;
    background: var(--background);
}

.policies-header {
    padding: 24px 32px;
    border-bottom: 1px solid var(--border);
    background: var(--card);
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.policies-main {
    padding: 24px 32px;
}

.policies-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
}

/* Stats Cards */
.stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 24px;
}

.stat-card {
    padding: 20px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
}

.stat-card-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 12px;
}

.stat-card-value {
    font-size: 28px;
    font-weight: 700;
    color: var(--foreground);
    margin-bottom: 4px;
}

.stat-card-label {
    font-size: 13px;
    color: var(--muted-foreground);
}

/* Category Cards */
.category-card {
    padding: 20px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s;
}

.category-card:hover {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary/10);
}

.category-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 12px;
}

.category-name {
    font-size: 15px;
    font-weight: 600;
    color: var(--foreground);
    margin-bottom: 4px;
}

.category-desc {
    font-size: 12px;
    color: var(--muted-foreground);
}

/* Policy Templates */
.template-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
}

.template-card {
    padding: 20px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s;
}

.template-card:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.template-header {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 12px;
}

.template-icon {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    shrink: 0;
}

.template-name {
    font-size: 14px;
    font-weight: 600;
    color: var(--foreground);
    margin-bottom: 2px;
}

.template-desc {
    font-size: 12px;
    color: var(--muted-foreground);
    line-height: 1.4;
}

.template-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.template-section {
    padding: 16px;
    background: var(--muted);
    border-radius: 8px;
    font-size: 11px;
    color: var(--muted-foreground);
}

/* Generated Policies */
.generated-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.generated-item {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 20px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s;
}

.generated-item:hover {
    border-color: var(--primary);
    background: var(--primary/5);
}

.generated-icon {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: var(--muted);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary);
}

.generated-info {
    flex: 1;
}

.generated-name {
    font-size: 14px;
    font-weight: 600;
    color: var(--foreground);
    margin-bottom: 2px;
}

.generated-meta {
    font-size: 11px;
    color: var(--muted-foreground);
}

.generated-status {
    display: flex;
    align-items: center;
    gap: 8px;
}

/* Tabs */
.tab-header {
    display: flex;
    gap: 4px;
    padding: 4px;
    background: var(--muted);
    border-radius: 8px;
    margin-bottom: 24px;
    width: fit-content;
}

.tab-btn {
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    color: var(--muted-foreground);
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    background: none;
}

.tab-btn:hover {
    color: var(--foreground);
}

.tab-btn.active {
    background: var(--card);
    color: var(--foreground);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* Section Header */
.section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
}

.section-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--foreground);
}

/* Wizard Overlay */
.wizard-overlay {
    position: fixed;
    inset: 0;
    background: var(--background);
    z-index: 50;
    overflow: auto;
}
`;

// ============================================================================
// MOCK GENERATED POLICIES
// ============================================================================

const MOCK_GENERATED_POLICIES = [
    {
        id: "pol-1",
        name: "Code of Conduct - TechVentures India",
        template: "Code of Conduct",
        category: "hr",
        status: "approved",
        createdAt: "2024-01-15",
        lastModified: "2024-01-20"
    },
    {
        id: "pol-2",
        name: "IT Security Policy - TechVentures India",
        template: "IT Security Policy",
        category: "it",
        status: "draft",
        createdAt: "2024-01-18",
        lastModified: "2024-01-18"
    },
    {
        id: "pol-3",
        name: "Leave Policy - TechVentures India",
        template: "Leave Policy",
        category: "hr",
        status: "approved",
        createdAt: "2024-01-10",
        lastModified: "2024-01-12"
    }
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function PoliciesPage() {
    const [activeTab, setActiveTab] = useState<"browse" | "generated">("browse");
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [showWizard, setShowWizard] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
    const [generatedPolicies, setGeneratedPolicies] = useState(MOCK_GENERATED_POLICIES);

    const handleCreatePolicy = (templateId: string) => {
        setSelectedTemplate(templateId);
        setShowWizard(true);
    };

    const handleWizardComplete = (policy: GeneratedPolicy) => {
        const newPolicy = {
            id: policy.id,
            name: policy.name,
            template: policy.metadata.templateName,
            category: "hr",
            status: "draft" as const,
            createdAt: new Date().toISOString().split('T')[0],
            lastModified: new Date().toISOString().split('T')[0]
        };
        setGeneratedPolicies([newPolicy, ...generatedPolicies]);
        setShowWizard(false);
        setSelectedTemplate(null);
        setActiveTab("generated");
    };

    const filteredTemplates = selectedCategory
        ? POLICY_TEMPLATES.filter(t => t.category === selectedCategory)
        : POLICY_TEMPLATES;

    return (
        <div className="policies-page">
            <style>{CSS}</style>

            {/* Header */}
            <div className="policies-header">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6C47FF] to-[#9333EA] flex items-center justify-center">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-foreground">Policy Generator</h1>
                        <p className="text-sm text-muted-foreground">Create and manage company policies</p>
                    </div>
                </div>
                <Button onClick={() => setShowWizard(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Create Policy
                </Button>
            </div>

            {/* Main Content */}
            <div className="policies-main">
                {/* Stats Row */}
                <div className="stats-row">
                    <div className="stat-card">
                        <div className="stat-card-icon bg-blue-500/10 text-blue-500">
                            <FileText className="w-5 h-5" />
                        </div>
                        <div className="stat-card-value">{generatedPolicies.length}</div>
                        <div className="stat-card-label">Total Policies</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-icon bg-green-500/10 text-green-500">
                            <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div className="stat-card-value">{generatedPolicies.filter(p => p.status === "approved").length}</div>
                        <div className="stat-card-label">Approved</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-icon bg-amber-500/10 text-amber-500">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div className="stat-card-value">{generatedPolicies.filter(p => p.status === "draft").length}</div>
                        <div className="stat-card-label">In Draft</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-icon bg-purple-500/10 text-purple-500">
                            <Sparkles className="w-5 h-5" />
                        </div>
                        <div className="stat-card-value">12</div>
                        <div className="stat-card-label">Templates</div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="tab-header">
                    <button
                        className={cn("tab-btn", activeTab === "browse" && "active")}
                        onClick={() => setActiveTab("browse")}
                    >
                        Browse Templates
                    </button>
                    <button
                        className={cn("tab-btn", activeTab === "generated" && "active")}
                        onClick={() => setActiveTab("generated")}
                    >
                        Generated Policies ({generatedPolicies.length})
                    </button>
                </div>

                {/* Browse Tab */}
                {activeTab === "browse" && (
                    <div>
                        {/* Category Filter */}
                        <div className="flex gap-3 mb-6 flex-wrap">
                            <button
                                className={cn(
                                    "px-4 py-2 rounded-lg text-sm font-medium border transition-colors",
                                    !selectedCategory
                                        ? "bg-primary text-primary-foreground border-primary"
                                        : "bg-transparent text-muted-foreground border-border hover:border-foreground/30"
                                )}
                                onClick={() => setSelectedCategory(null)}
                            >
                                All Categories
                            </button>
                            {POLICY_CATEGORIES.map((cat) => {
                                const Icon = cat.icon;
                                return (
                                    <button
                                        key={cat.id}
                                        className={cn(
                                            "px-4 py-2 rounded-lg text-sm font-medium border transition-colors flex items-center gap-2",
                                            selectedCategory === cat.id
                                                ? "bg-primary text-primary-foreground border-primary"
                                                : "bg-transparent text-muted-foreground border-border hover:border-foreground/30"
                                        )}
                                        onClick={() => setSelectedCategory(cat.id)}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {cat.name}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Policy Templates */}
                        <div className="template-grid">
                            {filteredTemplates.map((template) => {
                                const Icon = template.icon;
                                return (
                                    <div
                                        key={template.id}
                                        className="template-card"
                                        onClick={() => handleCreatePolicy(template.id)}
                                    >
                                        <div className="template-header">
                                            <div className={cn("template-icon", template.bgColor)}>
                                                <Icon className="w-5 h-5 text-foreground" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="template-name">{template.shortName}</div>
                                                <div className="template-desc">{template.description}</div>
                                            </div>
                                        </div>
                                        <div className="template-meta">
                                            <Badge variant="secondary" className="text-[10px]">
                                                {template.estimatedTime}
                                            </Badge>
                                            <Badge variant="secondary" className="text-[10px]">
                                                {template.keySections.length} sections
                                            </Badge>
                                        </div>
                                        <div className="mt-3 template-section">
                                            {template.keySections.slice(0, 2).join(" • ")}...
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Generated Policies Tab */}
                {activeTab === "generated" && (
                    <div>
                        <div className="section-header">
                            <h2 className="section-title">Your Generated Policies</h2>
                        </div>
                        <div className="generated-list">
                            {generatedPolicies.map((policy) => (
                                <div key={policy.id} className="generated-item">
                                    <div className="generated-icon">
                                        <FileText className="w-5 h-5" />
                                    </div>
                                    <div className="generated-info">
                                        <div className="generated-name">{policy.name}</div>
                                        <div className="generated-meta">
                                            {policy.template} • Created {policy.createdAt}
                                        </div>
                                    </div>
                                    <div className="generated-status">
                                        <Badge
                                            variant={policy.status === "approved" ? "default" : "secondary"}
                                            className={cn(
                                                "text-[10px]",
                                                policy.status === "approved" && "bg-green-500/10 text-green-600 border-green-500/20"
                                            )}
                                        >
                                            {policy.status === "approved" ? (
                                                <><CheckCircle2 className="w-3 h-3 mr-1" /> Approved</>
                                            ) : (
                                                <><Clock className="w-3 h-3 mr-1" /> Draft</>
                                            )}
                                        </Badge>
                                        <Button variant="ghost" size="icon" className="w-8 h-8">
                                            <MoreVertical className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Policy Wizard Overlay */}
            {showWizard && (
                <div className="wizard-overlay">
                    <PolicyWizard
                        initialTemplateId={selectedTemplate || undefined}
                        onComplete={handleWizardComplete}
                        onCancel={() => {
                            setShowWizard(false);
                            setSelectedTemplate(null);
                        }}
                    />
                </div>
            )}
        </div>
    );
}
