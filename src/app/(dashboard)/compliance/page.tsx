"use client";

import React, { useState, useMemo } from "react";
import {
  Calendar,
  Download,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Bell,
  Settings,
  X,
  Check,
  BellOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  DEADLINES,
  COMPLIANCE_DATA,
  COMPANY_COMPLIANCE,
  getUpcomingDeadlines,
  getOverdueItems,
  type DeadlineItem,
  type ComplianceCategory,
  type ComplianceCategoryData
} from "@/lib/mock-data";
import { HealthGauge } from "@/components/shared/HealthGauge";

// Color mapping for compliance categories
const CATEGORY_COLORS: Record<ComplianceCategory, { bg: string; text: string; border: string }> = {
  gst: { bg: "bg-purple-500/10", text: "text-purple-500", border: "border-purple-500/20" },
  tds: { bg: "bg-blue-500/10", text: "text-blue-500", border: "border-blue-500/20" },
  roc: { bg: "bg-amber-500/10", text: "text-amber-500", border: "border-amber-500/20" },
  pf_esi: { bg: "bg-cyan-500/10", text: "text-cyan-500", border: "border-cyan-500/20" },
  professional_tax: { bg: "bg-emerald-500/10", text: "text-emerald-500", border: "border-emerald-500/20" },
  income_tax: { bg: "bg-green-600/10", text: "text-green-600", border: "border-green-600/20" },
  msme: { bg: "bg-orange-500/10", text: "text-orange-500", border: "border-orange-500/20" },
  other: { bg: "bg-gray-500/10", text: "text-gray-500", border: "border-gray-500/20" }
};

// Stats cards data
const STATS = [
  { label: "Overdue", value: COMPANY_COMPLIANCE.overdueCount, color: "text-destructive", bg: "bg-destructive/10", badge: "Overdue" },
  { label: "Pending", value: COMPANY_COMPLIANCE.pendingCount, color: "text-orange-500", bg: "bg-orange-500/10", badge: "Due soon" },
  { label: "Upcoming", value: COMPANY_COMPLIANCE.upcomingCount, color: "text-primary", bg: "bg-primary/10", badge: "Upcoming" },
  { label: "Filed (FY26)", value: COMPANY_COMPLIANCE.filedCount, color: "text-green-500", bg: "bg-green-500/10", badge: "On track" },
];

// Status icon component
function StatusIcon({ days, status }: { days: number; status: string }) {
  if (status === "Overdue" || days < 0) return <AlertTriangle className="w-4 h-4 text-destructive" />;
  if (status === "Pending" && days <= 7) return <Clock className="w-4 h-4 text-orange-500" />;
  if (status === "Submitted") return <CheckCircle2 className="w-4 h-4 text-green-500" />;
  return <Clock className="w-4 h-4 text-primary" />;
}

// Deadline item component
function DeadlineItemCard({ item, onAction }: { item: DeadlineItem; onAction?: (id: string, action: string) => void }) {
  const colors = CATEGORY_COLORS[item.category];
  const isOverdue = item.days < 0 || item.status === "Overdue";

  return (
    <div className={cn(
      "flex items-center gap-4 p-4 rounded-lg border transition-colors",
      isOverdue ? "bg-destructive/5 border-destructive/20" : "bg-card border-border hover:bg-muted/50"
    )}>
      <div className="flex flex-col items-center gap-1">
        <StatusIcon days={item.days} status={item.status} />
      </div>
      <div className={cn(
        "w-12 h-12 rounded-lg flex flex-col items-center justify-center shrink-0 text-center",
        isOverdue ? "bg-destructive/10 text-destructive" :
          item.days <= 7 ? "bg-orange-500/10 text-orange-500" :
            "bg-muted text-muted-foreground"
      )}>
        <span className="text-lg font-bold leading-none">{isOverdue ? "!" : item.days}</span>
        <span className="text-[9px] uppercase leading-none mt-0.5">{isOverdue ? "late" : "days"}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-medium text-foreground">{item.task}</p>
          <Badge variant="outline" className={cn("text-xs", colors.bg, colors.text, colors.border)}>
            {item.kind}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          Due {item.due} · {isOverdue ? `${Math.abs(item.days)} days overdue` : `${item.days} days remaining`}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="hidden sm:flex"
          onClick={() => onAction?.(item.id, "done")}
        >
          <Check className="w-3 h-3 mr-1" />
          {isOverdue ? "File now" : "Done"}
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onAction?.(item.id, "snooze")}
        >
          <BellOff className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

// Calendar component
function ComplianceCalendar({
  selectedDate,
  onSelectDate,
  deadlines
}: {
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
  deadlines: DeadlineItem[];
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (Date | null)[] = [];

    // Add empty slots for days before first day of month
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    // Add all days of month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  }, [currentMonth]);

  const getDeadlinesForDate = (date: Date) => {
    return deadlines.filter(d =>
      d.dueDate.getDate() === date.getDate() &&
      d.dueDate.getMonth() === date.getMonth() &&
      d.dueDate.getFullYear() === date.getFullYear()
    );
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date: Date) => {
    if (!selectedDate) return false;
    return date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear();
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" />
          Compliance Calendar
        </h3>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={prevMonth}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium min-w-[120px] text-center">
            {currentMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </span>
          <Button variant="ghost" size="icon-sm" onClick={nextMonth}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs font-medium text-muted-foreground py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {daysInMonth.map((date, idx) => {
          if (!date) {
            return <div key={`empty-${idx}`} className="aspect-square" />;
          }

          const dayDeadlines = getDeadlinesForDate(date);
          const hasDeadlines = dayDeadlines.length > 0;
          const hasOverdue = dayDeadlines.some(d => d.days < 0);
          const hasPending = dayDeadlines.some(d => d.status === "Pending");

          return (
            <button
              key={date.toISOString()}
              onClick={() => onSelectDate(isSelected(date) ? null : date)}
              className={cn(
                "aspect-square flex flex-col items-center justify-center rounded-lg text-xs relative transition-colors",
                isToday(date) && "bg-primary/10 font-bold",
                isSelected(date) && "bg-primary text-primary-foreground",
                !isSelected(date) && "hover:bg-muted"
              )}
            >
              <span>{date.getDate()}</span>
              {hasDeadlines && (
                <div className="flex gap-0.5 mt-0.5">
                  {hasOverdue && <div className="w-1 h-1 rounded-full bg-destructive" />}
                  {hasPending && <div className="w-1 h-1 rounded-full bg-orange-500" />}
                  {!hasOverdue && !hasPending && <div className="w-1 h-1 rounded-full bg-green-500" />}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected date deadlines */}
      {selectedDate && (
        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-semibold text-foreground">
              {selectedDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </h4>
            <Button variant="ghost" size="icon-sm" onClick={() => onSelectDate(null)}>
              <X className="w-3 h-3" />
            </Button>
          </div>
          <div className="space-y-2">
            {getDeadlinesForDate(selectedDate).map(item => (
              <div key={item.id} className={cn(
                "flex items-center gap-2 p-2 rounded text-xs",
                CATEGORY_COLORS[item.category].bg
              )}>
                <span className={CATEGORY_COLORS[item.category].text}>{item.kind}</span>
                <span className="text-foreground font-medium">{item.task}</span>
                <Badge
                  variant="outline"
                  className={cn(
                    "ml-auto text-[10px]",
                    item.days < 0 ? "border-destructive text-destructive" :
                      item.days <= 3 ? "border-orange-500 text-orange-500" :
                        "border-green-500 text-green-500"
                  )}
                >
                  {item.days < 0 ? `${Math.abs(item.days)}d overdue` : `${item.days}d left`}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Compliance category card
function CategoryCard({ category }: { category: ComplianceCategoryData }) {
  const colors = CATEGORY_COLORS[category.id];
  const pending = category.items.filter(i => i.status === "pending").length;
  const overdue = category.items.filter(i => i.status === "overdue").length;
  const filed = category.items.filter(i => i.status === "filed").length;
  const total = category.items.length;
  const healthScore = Math.round((filed / total) * 100);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold", colors.bg, colors.text)}>
              {category.icon}
            </div>
            <CardTitle className="text-sm font-semibold">{category.name}</CardTitle>
          </div>
          <Badge variant={overdue > 0 ? "destructive" : pending > 0 ? "secondary" : "default"}>
            {overdue > 0 ? `${overdue} overdue` : pending > 0 ? `${pending} pending` : "On track"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Health Score</span>
            <span className="font-medium">{healthScore}%</span>
          </div>
          <Progress value={healthScore} className="h-1.5" />
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-green-500/10 rounded-lg p-2">
            <div className="text-lg font-bold text-green-600">{filed}</div>
            <div className="text-[10px] text-muted-foreground">Filed</div>
          </div>
          <div className="bg-orange-500/10 rounded-lg p-2">
            <div className="text-lg font-bold text-orange-500">{pending}</div>
            <div className="text-[10px] text-muted-foreground">Pending</div>
          </div>
          <div className="bg-destructive/10 rounded-lg p-2">
            <div className="text-lg font-bold text-destructive">{overdue}</div>
            <div className="text-[10px] text-muted-foreground">Overdue</div>
          </div>
        </div>
        <Separator />
        <div className="space-y-1">
          {category.items.slice(0, 3).map(item => (
            <div key={item.id} className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground truncate mr-2">{item.name}</span>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px]",
                  item.status === "filed" ? "border-green-500 text-green-500" :
                    item.status === "pending" ? "border-orange-500 text-orange-500" :
                      item.status === "overdue" ? "border-destructive text-destructive" :
                        "border-muted-foreground/20"
                )}
              >
                {item.dueDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Health breakdown by category
function HealthBreakdown() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Compliance Health by Category</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {COMPANY_COMPLIANCE.complianceBreakdown.map(cat => (
          <div key={cat.category} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium">{cat.category}</span>
              <span className="text-muted-foreground">{cat.score}%</span>
            </div>
            <Progress value={cat.score} className="h-1.5" />
            <div className="flex gap-2 text-[10px] text-muted-foreground">
              <span className="text-green-500">{cat.filed} filed</span>
              {cat.pending > 0 && <span className="text-orange-500">{cat.pending} pending</span>}
              {cat.overdue > 0 && <span className="text-destructive">{cat.overdue} overdue</span>}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// Main Compliance Dashboard
export default function CompliancePage() {
  const [activeTab, setActiveTab] = useState<"all" | "overdue" | "upcoming">("all");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const upcomingDeadlines = useMemo(() => getUpcomingDeadlines(14), []);
  const overdueItems = useMemo(() => getOverdueItems(), []);

  const filteredDeadlines = useMemo(() => {
    if (activeTab === "overdue") return overdueItems;
    if (activeTab === "upcoming") return upcomingDeadlines;
    return DEADLINES.filter(d => d.status !== "Submitted");
  }, [activeTab, overdueItems, upcomingDeadlines]);

  const handleAction = (id: string, action: string) => {
    console.log(`Action ${action} on ${id}`);
    // In real app, this would update the compliance status
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Compliance Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {COMPANY_COMPLIANCE.company.name} · CIN: {COMPANY_COMPLIANCE.company.cin}
          </p>
          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
            <span>GSTIN: {COMPANY_COMPLIANCE.company.gstin}</span>
            <span>PAN: {COMPANY_COMPLIANCE.company.pan}</span>
            <span>FY: Apr 2025 - Mar 2026</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Bell className="w-4 h-4 mr-2" />
            Reminders
          </Button>
          <Button variant="outline">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <div className={cn("text-3xl font-bold font-display mb-1", s.color)}>{s.value}</div>
            <div className="text-sm text-muted-foreground mb-2">{s.label}</div>
            <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", s.bg, s.color)}>
              {s.badge}
            </span>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_350px] gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Health Score Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Overall Compliance Health</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-center py-6">
                <div className="relative">
                  <HealthGauge score={COMPANY_COMPLIANCE.healthScore} />
                </div>
              </CardContent>
            </Card>
            <HealthBreakdown />
          </div>

          {/* Calendar */}
          <ComplianceCalendar
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            deadlines={DEADLINES}
          />

          {/* Filing Timeline */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Filing Timeline
                </CardTitle>
                <div className="flex gap-1">
                  {(["all", "overdue", "upcoming"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setActiveTab(t)}
                      className={cn(
                        "px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors",
                        activeTab === t
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-2">
                  {filteredDeadlines.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No items in this category
                    </div>
                  ) : (
                    filteredDeadlines.map((item) => (
                      <DeadlineItemCard
                        key={item.id}
                        item={item}
                        onAction={handleAction}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Upcoming Deadlines */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                Next 14 Days
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                <div className="space-y-2">
                  {upcomingDeadlines.slice(0, 8).map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        "flex items-center gap-3 p-2 rounded-lg",
                        CATEGORY_COLORS[item.category].bg
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex flex-col items-center justify-center text-xs font-bold",
                        item.days < 0 ? "bg-destructive/20 text-destructive" :
                          item.days <= 3 ? "bg-orange-500/20 text-orange-500" :
                            "bg-muted text-muted-foreground"
                      )}>
                        {item.days < 0 ? "!" : item.days}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{item.task}</p>
                        <p className="text-[10px] text-muted-foreground">{item.kind}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px]",
                          item.days < 0 ? "border-destructive" :
                            item.days <= 3 ? "border-orange-500" :
                              "border-muted-foreground/20"
                        )}
                      >
                        {item.due}
                      </Badge>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Overdue Items */}
          {overdueItems.length > 0 && (
            <Card className="border-destructive/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-destructive">
                  <AlertTriangle className="w-4 h-4" />
                  Overdue Items ({overdueItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[200px]">
                  <div className="space-y-2">
                    {overdueItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-2 rounded-lg bg-destructive/5 border border-destructive/10"
                      >
                        <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium">{item.task}</p>
                          <p className="text-[10px] text-destructive">
                            {Math.abs(item.days)} days overdue
                          </p>
                        </div>
                        <Button variant="destructive" size="sm" className="text-xs h-6">
                          File Now
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          {/* Quick Links */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start text-sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                GST Portal
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                MCA Portal
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                Income Tax Portal
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                EPFO Portal
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                ESIC Portal
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Compliance Categories Grid */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Compliance Categories</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {COMPLIANCE_DATA.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </div>

      {/* Indian FY Context */}
      <Card className="bg-muted/30">
        <CardContent className="py-4">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Current FY:</span>
              <Badge variant="outline">FY 2025-26 (Apr 2025 - Mar 2026)</Badge>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <span className="text-muted-foreground">Q1:</span>{" "}
                <span className="font-medium">Apr-Jun</span>{" "}
                <span className="text-muted-foreground">(Due Jul 15/30)</span>
              </div>
              <div>
                <span className="text-muted-foreground">Q2:</span>{" "}
                <span className="font-medium">Jul-Sep</span>{" "}
                <span className="text-muted-foreground">(Due Oct 15/30)</span>
              </div>
              <div>
                <span className="text-muted-foreground">Q3:</span>{" "}
                <span className="font-medium">Oct-Dec</span>{" "}
                <span className="text-muted-foreground">(Due Jan 15/30)</span>
              </div>
              <div>
                <span className="text-muted-foreground">Q4:</span>{" "}
                <span className="font-medium">Jan-Mar</span>{" "}
                <span className="text-muted-foreground">(Due Apr 15/30)</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
