"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Settings, Building2, Users, Sparkles, Bell, CreditCard,
  ChevronRight, Globe, MessageSquare, Shield, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { MOCK_COMPANIES, MOCK_TEAM } from "@/lib/mock-data";

interface SettingsSection {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  badge?: string;
}

const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    id: "company",
    title: "Company Settings",
    description: "View and edit company information, registrations, and branch offices",
    icon: Building2,
    href: "/dashboard/settings/company",
  },
  {
    id: "team",
    title: "Team Settings",
    description: "Manage team members, roles, and pending invitations",
    icon: Users,
    href: "/dashboard/settings/team",
  },
  {
    id: "ai-preferences",
    title: "AI Preferences",
    description: "Configure default jurisdiction, arbitration city, and standard clauses",
    icon: Sparkles,
    href: "/dashboard/settings/ai",
    badge: "Coming soon",
  },
  {
    id: "notifications",
    title: "Notification Settings",
    description: "Manage email, in-app, and SMS notification preferences",
    icon: Bell,
    href: "/dashboard/settings/notifications",
    badge: "Coming soon",
  },
  {
    id: "billing",
    title: "Billing & Subscription",
    description: "View plan details, usage, and payment methods",
    icon: CreditCard,
    href: "/dashboard/settings/billing",
    badge: "Coming soon",
  },
];

export default function SettingsPage() {
  const company = MOCK_COMPANIES[0];
  const teamMembers = MOCK_TEAM;
  const [aiPreferences, setAiPreferences] = useState({
    jurisdiction: company.aiPreferences.defaultJurisdiction,
    arbitrationCity: company.aiPreferences.defaultArbitrationCity,
    noticePeriod: company.aiPreferences.standardNoticePeriod,
  });

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Settings className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your workspace preferences</p>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SETTINGS_SECTIONS.map((section) => (
          <Link key={section.id} href={section.href}>
            <Card className="hover:bg-muted/40 transition-colors cursor-pointer group">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                      section.id === "company" ? "bg-primary/10" :
                        section.id === "team" ? "bg-blue-500/10" :
                          "bg-muted"
                    )}>
                      <section.icon className={cn(
                        "w-5 h-5",
                        section.id === "company" ? "text-primary" :
                          section.id === "team" ? "text-blue-500" :
                            "text-muted-foreground"
                      )} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">{section.title}</p>
                        {section.badge && (
                          <Badge variant="secondary" className="text-xs">{section.badge}</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{section.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Separator />

      {/* AI Preferences Preview */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">AI Preferences</p>
                <p className="text-xs text-muted-foreground">Default settings for AI contract analysis</p>
              </div>
            </div>
            <Badge variant="secondary" className="text-xs">Active</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground mb-1">Default Jurisdiction</p>
              <p className="text-sm font-medium text-foreground">{aiPreferences.jurisdiction}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground mb-1">Arbitration City</p>
              <p className="text-sm font-medium text-foreground">{aiPreferences.arbitrationCity}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground mb-1">Standard Notice Period</p>
              <p className="text-sm font-medium text-foreground">{aiPreferences.noticePeriod}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Company Info */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="w-4 h-4 text-primary" />
              </div>
              <p className="text-sm font-medium text-foreground">Company</p>
            </div>
            <p className="text-xs text-muted-foreground mb-2">{company.name}</p>
            <p className="text-xs text-muted-foreground">CIN: {company.cin}</p>
          </CardContent>
        </Card>

        {/* Team Info */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Users className="w-4 h-4 text-blue-500" />
                </div>
                <p className="text-sm font-medium text-foreground">Team</p>
              </div>
              <Badge variant="secondary" className="text-xs">{teamMembers.length} members</Badge>
            </div>
            <div className="flex -space-x-2">
              {teamMembers.slice(0, 5).map((member) => (
                <Avatar key={member.id} size="sm" className="ring-2 ring-background">
                  <AvatarFallback className="text-xs">
                    {getInitials(member.name)}
                  </AvatarFallback>
                </Avatar>
              ))}
              {teamMembers.length > 5 && (
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground ring-2 ring-background">
                  +{teamMembers.length - 5}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Plan Info */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-green-500" />
              </div>
              <p className="text-sm font-medium text-foreground">Plan</p>
            </div>
            <Badge variant="default" className="mb-2">Scale</Badge>
            <p className="text-xs text-muted-foreground">Unlimited contracts, AI analysis, compliance tracking</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
