"use client";

import { useState } from "react";
import {
  FileText, Shield, Folder, Upload, Sparkles, Bell,
  Users, Plus, ArrowRight, CheckCircle2, Calendar,
  TrendingUp, AlertTriangle, ChevronDown, HelpCircle,
  BarChart2,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { ACTIVITY, AI_SUGGESTIONS } from "@/lib/mock-data";

// ─── Static data ─────────────────────────────────────────────────────────────

const DEADLINES = [
  { id: 1, task: "GSTR-3B Filing — May 2026",         days: 2,  status: "Overdue",     kind: "GST",      color: "bg-red-500" },
  { id: 2, task: "TDS Return — Q4 FY2026",            days: 5,  status: "Due Soon",    kind: "TDS",      color: "bg-amber-500" },
  { id: 3, task: "PF ECR Challan — June 2026",        days: 8,  status: "In Progress", kind: "PF",       color: "bg-blue-500" },
  { id: 4, task: "Vendor Supply Agreement — renewal", days: 14, status: "Upcoming",    kind: "Contract", color: "bg-violet-500" },
  { id: 5, task: "ROC Annual Return MCA-21",          days: 22, status: "Upcoming",    kind: "ROC",      color: "bg-teal-500" },
];

const DONUT_SEGMENTS = [
  { label: "Active",    count: 89, color: "#10B981" },
  { label: "In Review", count: 28, color: "#6C47FF" },
  { label: "Draft",     count: 14, color: "#F59E0B" },
  { label: "Expiring",  count:  8, color: "#EF4444" },
  { label: "Signed",    count:  3, color: "#06B6D4" },
];
const DONUT_TOTAL = DONUT_SEGMENTS.reduce((s, d) => s + d.count, 0);

const LINE_DATA = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  series: [
    { label: "Completed", color: "#10B981", values: [12, 15, 18, 14, 20, 19] },
    { label: "Pending",   color: "#F59E0B", values: [8,  6,  5,  9,  7,  4 ] },
    { label: "Overdue",   color: "#EF4444", values: [3,  2,  4,  3,  2,  1 ] },
  ],
};

const QUICK_ACTIONS = [
  { label: "Create Contract",         icon: FileText,    href: "/contracts" },
  { label: "Upload Document",         icon: Upload,      href: "/vault" },
  { label: "Add Compliance Task",     icon: Plus,        href: "/compliance" },
  { label: "New Legal Notice",        icon: Bell,        href: "/notices" },
  { label: "AI Contract Review",      icon: Sparkles,    href: "/chat" },
  { label: "Invite Team Member",      icon: Users,       href: "/team" },
];

const AI_ACTIONS = [
  { label: "Draft a contract",          icon: FileText },
  { label: "Review document for risks", icon: Shield },
  { label: "Summarize legal terms",     icon: BarChart2 },
  { label: "Check compliance status",   icon: CheckCircle2 },
];

// ─── SVG helpers ─────────────────────────────────────────────────────────────

function HealthGauge({ score }: { score: number }) {
  const r = 40, cx = 55, cy = 55;
  const circ = 2 * Math.PI * r;
  const progress = (score / 100) * circ;
  return (
    <svg viewBox="0 0 110 110" className="w-20 h-20 shrink-0">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#EDE9FE" strokeWidth="11" />
      <circle
        cx={cx} cy={cy} r={r}
        fill="none" stroke="#6C47FF" strokeWidth="11" strokeLinecap="round"
        strokeDasharray={`${progress} ${circ}`}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      <text x={cx} y={cy - 3} textAnchor="middle" fill="#18181B" fontSize="20" fontWeight="700" fontFamily="sans-serif">{score}</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fill="#A1A1AA" fontSize="10" fontFamily="sans-serif">/ 100</text>
    </svg>
  );
}

function computeDonutOffsets(segments: typeof DONUT_SEGMENTS, total: number, circ: number) {
  const result: { label: string; color: string; len: number; offset: number }[] = [];
  let cumulative = 0;
  for (const seg of segments) {
    const len = (seg.count / total) * circ;
    result.push({ label: seg.label, color: seg.color, len, offset: -cumulative });
    cumulative += len;
  }
  return result;
}

function DonutChart() {
  const r = 64, cx = 90, cy = 90;
  const circ = 2 * Math.PI * r;
  const segments = computeDonutOffsets(DONUT_SEGMENTS, DONUT_TOTAL, circ);
  return (
    <svg viewBox="0 0 180 180" className="w-36 h-36 shrink-0">
      {segments.map((seg) => (
        <circle
          key={seg.label}
          cx={cx} cy={cy} r={r}
          fill="none" stroke={seg.color} strokeWidth="22"
          strokeDasharray={`${seg.len} ${circ - seg.len}`}
          strokeDashoffset={seg.offset}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      ))}
      <text x={cx} y={cy - 5} textAnchor="middle" fill="#18181B" fontSize="22" fontWeight="700" fontFamily="sans-serif">{DONUT_TOTAL}</text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="sans-serif">contracts</text>
    </svg>
  );
}

function LineChart() {
  const W = 380, H = 120;
  const padL = 8, padR = 8, padT = 8, padB = 24;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const months = LINE_DATA.labels;
  const maxVal = 22;
  const xs = months.map((_, i) => padL + (i / (months.length - 1)) * chartW);
  const toY = (v: number) => padT + chartH - (v / maxVal) * chartH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-28">
      {[0, 5, 10, 15, 20].map((v) => (
        <line key={v}
          x1={padL} y1={toY(v)} x2={W - padR} y2={toY(v)}
          stroke="#F4F4F5" strokeWidth="1"
        />
      ))}
      {months.map((m, i) => (
        <text key={m} x={xs[i]} y={H - 6} textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="sans-serif">{m}</text>
      ))}
      {LINE_DATA.series.map((s) => {
        const pts = s.values.map((v, i) => `${xs[i]},${toY(v)}`).join(" ");
        return (
          <g key={s.label}>
            <polyline
              points={pts}
              fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"
            />
            {s.values.map((v, i) => (
              <circle key={i} cx={xs[i]} cy={toY(v)} r="3" fill={s.color} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

// ─── Tone dot helper ──────────────────────────────────────────────────────────

const TONE_DOT: Record<string, string> = {
  ok:      "bg-emerald-500",
  warn:    "bg-amber-500",
  bad:     "bg-red-500",
  neutral: "bg-zinc-400",
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuth();
  const [aiInput, setAiInput] = useState("");

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="flex h-full">

      {/* ── Main scrollable content ───────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto min-w-0 p-6 space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">
              {greeting}, {firstName}! 👋
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Here&apos;s your legal health summary for today.
            </p>
          </div>
          <button className="flex items-center gap-2 text-sm text-muted-foreground border border-border rounded-xl px-4 py-2 hover:bg-muted transition-colors">
            <Calendar className="w-4 h-4" />
            <span>June 2026</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

          {/* Health Score */}
          <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4">
            <HealthGauge score={92} />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground font-medium mb-0.5">Legal Health</p>
              <p className="text-2xl font-bold text-foreground leading-none">
                92<span className="text-sm font-normal text-muted-foreground">/100</span>
              </p>
              <span className="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                Excellent
              </span>
              <p className="text-[10px] text-muted-foreground mt-1">↑ 2 from last month</p>
            </div>
          </div>

          {/* Contracts */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-violet-600" />
              </div>
              <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                ↑ 12 this qtr
              </span>
            </div>
            <p className="text-3xl font-bold text-foreground">142</p>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">Contracts</p>
            <p className="text-xs text-amber-600 font-medium mt-1">8 expiring soon</p>
          </div>

          {/* Compliance */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center">
                <Shield className="w-4 h-4 text-emerald-600" />
              </div>
              <span className="text-[10px] text-muted-foreground font-semibold bg-muted px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>
            <p className="text-3xl font-bold text-foreground">24</p>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">Compliance Tasks</p>
            <p className="text-xs text-red-600 font-medium mt-1">5 overdue</p>
          </div>

          {/* Documents */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
                <Folder className="w-4 h-4 text-amber-600" />
              </div>
              <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                ↑ 12 this week
              </span>
            </div>
            <p className="text-3xl font-bold text-foreground">356</p>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">Documents</p>
            <p className="text-xs text-muted-foreground mt-1">Across 8 categories</p>
          </div>
        </div>

        {/* Row 2: Deadlines + Donut */}
        <div className="grid grid-cols-5 gap-4">

          {/* Upcoming Deadlines */}
          <div className="col-span-3 bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-foreground">Upcoming Deadlines</h2>
              </div>
              <button className="text-xs text-primary hover:underline">View all</button>
            </div>
            <div className="space-y-2.5">
              {DEADLINES.map((d) => (
                <div key={d.id} className="flex items-center gap-3 py-1.5">
                  <div className={`w-1.5 h-8 rounded-full shrink-0 ${d.color}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-foreground truncate">{d.task}</p>
                    <p className="text-[11px] text-muted-foreground">{d.kind}</p>
                  </div>
                  <span className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                    d.status === "Overdue"
                      ? "bg-red-100 text-red-700"
                      : d.status === "Due Soon"
                      ? "bg-amber-100 text-amber-700"
                      : d.status === "In Progress"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-zinc-100 text-zinc-600"
                  }`}>
                    {d.status === "Overdue"
                      ? "Overdue"
                      : d.status === "In Progress"
                      ? "In progress"
                      : `${d.days}d left`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Contracts by Status */}
          <div className="col-span-2 bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold text-foreground">Contracts by Status</h2>
            </div>
            <div className="flex items-center gap-4">
              <DonutChart />
              <div className="space-y-2 min-w-0">
                {DONUT_SEGMENTS.map((s) => (
                  <div key={s.label} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                    <span className="text-[11px] text-muted-foreground flex-1">{s.label}</span>
                    <span className="text-[11px] font-bold text-foreground">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Activity + Vault */}
        <div className="grid grid-cols-2 gap-4">

          {/* Recent Activity */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-foreground">Recent Activity</h2>
              <button className="text-xs text-primary hover:underline">View all</button>
            </div>
            <div className="space-y-3">
              {ACTIVITY.map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-foreground shrink-0 mt-0.5">
                    {item.who.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-foreground leading-snug">
                      <span className="font-semibold">{item.who}</span>
                      {" "}{item.what}{" "}
                      <span className="text-muted-foreground">{item.obj}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{item.when} ago</p>
                  </div>
                  <div className={`w-2 h-2 rounded-full shrink-0 mt-2 ${TONE_DOT[item.tone]}`} />
                </div>
              ))}
            </div>
          </div>

          {/* Document Vault */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-foreground">Document Vault</h2>
              <button className="text-xs text-primary hover:underline">Open vault</button>
            </div>
            <div className="border-2 border-dashed border-border rounded-xl p-4 text-center mb-4 hover:border-primary/40 transition-colors cursor-pointer group">
              <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1 group-hover:text-primary transition-colors" />
              <p className="text-xs text-muted-foreground">
                Drop files or <span className="text-primary font-medium">browse</span>
              </p>
            </div>
            <div className="space-y-2">
              {[
                { label: "Contracts",   count: 142, pct: 40, color: "bg-violet-500" },
                { label: "Agreements",  count: 89,  pct: 25, color: "bg-blue-500" },
                { label: "Compliance",  count: 71,  pct: 20, color: "bg-emerald-500" },
                { label: "Others",      count: 54,  pct: 15, color: "bg-amber-500" },
              ].map((c) => (
                <div key={c.label} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-20 shrink-0">{c.label}</span>
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${c.color}`} style={{ width: `${c.pct}%` }} />
                  </div>
                  <span className="text-[11px] font-medium text-foreground w-8 text-right">{c.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Compliance Overview line chart */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold text-foreground">Compliance Overview</h2>
              <span className="text-[10px] text-muted-foreground">Jan – Jun 2026</span>
            </div>
            <div className="flex items-center gap-4">
              {LINE_DATA.series.map((s) => (
                <div key={s.label} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
                  <span className="text-[11px] text-muted-foreground">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
          <LineChart />
        </div>

        {/* Quick Actions */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {QUICK_ACTIONS.map(({ label, icon: Icon, href }) => (
              <a
                key={label}
                href={href}
                className="flex flex-col items-center gap-2 p-3 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/5 transition-colors cursor-pointer group text-center"
              >
                <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <span className="text-[11px] text-muted-foreground group-hover:text-foreground transition-colors leading-tight">{label}</span>
              </a>
            ))}
          </div>
        </div>

      </div>

      {/* ── Right Panel ───────────────────────────────────────────────────── */}
      <div className="w-[300px] shrink-0 border-l border-border overflow-y-auto hidden xl:flex xl:flex-col gap-4 p-4">

        {/* AI Assistant */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-[#6C47FF] flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-foreground">AI Assistant</p>
              <p className="text-[10px] text-muted-foreground">Powered by LegalOS</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {AI_ACTIONS.map(({ label, icon: Icon }) => (
              <button
                key={label}
                className="flex flex-col items-start gap-2 p-2.5 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/5 transition-colors text-left"
              >
                <Icon className="w-3.5 h-3.5 text-primary" />
                <span className="text-[11px] text-foreground leading-tight">{label}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Ask LegalOS AI anything..."
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-muted-foreground"
            />
            <button
              className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center hover:bg-primary/90 transition-colors shrink-0"
              onClick={() => setAiInput("")}
            >
              <ArrowRight className="w-4 h-4 text-primary-foreground" />
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
            AI responses should be reviewed by qualified legal counsel.
          </p>
        </div>

        {/* Risk Overview */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-[13px] font-semibold text-foreground">Risk Overview</h3>
          </div>
          <div className="space-y-3">
            {[
              { label: "High",   count: 7,   color: "bg-red-500",     text: "text-red-600",     bg: "bg-red-50" },
              { label: "Medium", count: 18,  color: "bg-amber-500",   text: "text-amber-600",   bg: "bg-amber-50" },
              { label: "Low",    count: 117, color: "bg-emerald-500", text: "text-emerald-600", bg: "bg-emerald-50" },
            ].map(({ label, count, color, text, bg }) => (
              <div key={label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${bg} ${text}`}>{label}</span>
                  <span className="text-[13px] font-bold text-foreground">{count}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${(count / 142) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground mt-3">Across 142 active contracts</p>
        </div>

        {/* AI Suggestions */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="text-[13px] font-semibold text-foreground">AI Suggestions</h3>
          </div>
          <div className="space-y-3">
            {AI_SUGGESTIONS.map((s) => (
              <div key={s.title} className="border border-border rounded-xl p-3">
                <div className="flex items-start gap-2 mb-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                    s.sev === "high" ? "bg-red-500" : s.sev === "med" ? "bg-amber-500" : "bg-blue-500"
                  }`} />
                  <p className="text-[12px] font-semibold text-foreground leading-snug">{s.title}</p>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed ml-3.5 mb-2">{s.body}</p>
                <button className="ml-3.5 text-[11px] text-primary font-medium hover:underline flex items-center gap-1">
                  {s.action} <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Need Help */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <HelpCircle className="w-4 h-4 text-slate-300" />
            <h3 className="text-[13px] font-semibold">Need Help?</h3>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed mb-3">
            Book a 15-min onboarding call with our legal tech team.
          </p>
          <button className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold py-2 rounded-xl transition-colors">
            Schedule a Call
          </button>
        </div>

      </div>
    </div>
  );
}
