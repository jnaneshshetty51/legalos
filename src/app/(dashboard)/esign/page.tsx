"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PenLine, Plus, FileText, Search, Download, Bell,
  MoreHorizontal, CheckCircle2, Clock, XCircle, AlertCircle,
  ChevronRight, Filter, ArrowUpDown,
} from "lucide-react";
import {
  MOCK_AGREEMENTS, STATUS_CONFIG, SIGNER_STATUS_CONFIG,
  type SignatureStatus, type ESignAgreement,
} from "@/lib/esign-data";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: SignatureStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function SignerAvatars({ agreement }: { agreement: ESignAgreement }) {
  return (
    <div className="flex items-center -space-x-1.5">
      {agreement.signers.map((signer) => {
        const sc = SIGNER_STATUS_CONFIG[signer.status];
        const initials = signer.name.split(" ").map(w => w[0]).slice(0, 2).join("");
        return (
          <div key={signer.id} className="relative" title={`${signer.name} — ${sc.label}`}>
            <div className="w-6 h-6 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center text-[9px] font-bold text-indigo-700">
              {initials}
            </div>
            <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${sc.dot}`} />
          </div>
        );
      })}
    </div>
  );
}

const TYPE_COLORS: Record<string, string> = {
  Employment: "bg-violet-50 text-violet-700 border-violet-200",
  MSA:        "bg-blue-50 text-blue-700 border-blue-200",
  NDA:        "bg-indigo-50 text-indigo-700 border-indigo-200",
  SSA:        "bg-rose-50 text-rose-700 border-rose-200",
  Vendor:     "bg-amber-50 text-amber-700 border-amber-200",
  Internal:   "bg-gray-100 text-gray-600 border-gray-200",
  Subscription:"bg-teal-50 text-teal-700 border-teal-200",
  Service:    "bg-sky-50 text-sky-700 border-sky-200",
  Consulting: "bg-purple-50 text-purple-700 border-purple-200",
  Lease:      "bg-orange-50 text-orange-700 border-orange-200",
  Partnership:"bg-emerald-50 text-emerald-700 border-emerald-200",
};

const FILTER_ITEMS: { label: string; value: SignatureStatus | "all"; count: number; icon: React.ElementType; color: string }[] = [
  { label: "All",          value: "all",             count: 12,  icon: FileText,    color: "text-gray-500"    },
  { label: "Draft",        value: "draft",            count: 1,   icon: FileText,    color: "text-gray-500"    },
  { label: "Sent",         value: "sent",             count: 2,   icon: Bell,        color: "text-violet-600"  },
  { label: "Opened",       value: "opened",           count: 1,   icon: Bell,        color: "text-indigo-600"  },
  { label: "In Progress",  value: "partially_signed", count: 2,   icon: Clock,       color: "text-amber-600"   },
  { label: "Completed",    value: "completed",        count: 2,   icon: CheckCircle2,color: "text-emerald-600" },
  { label: "Verified",     value: "verified",         count: 1,   icon: CheckCircle2,color: "text-teal-600"    },
  { label: "Archived",     value: "archived",         count: 1,   icon: FileText,    color: "text-slate-500"   },
  { label: "Rejected",     value: "rejected",         count: 1,   icon: XCircle,     color: "text-rose-600"    },
  { label: "Expired",      value: "expired",          count: 1,   icon: AlertCircle, color: "text-orange-600"  },
];

const STATS = [
  { label: "Pending",    value: "14",  color: "text-amber-600",   bg: "bg-amber-50",   border: "border-amber-200",   dot: "bg-amber-400"   },
  { label: "Completed",  value: "128", color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200", dot: "bg-emerald-500" },
  { label: "Waiting",    value: "7",   color: "text-violet-600",  bg: "bg-violet-50",  border: "border-violet-200",  dot: "bg-violet-500"  },
  { label: "Rejected",   value: "2",   color: "text-rose-600",    bg: "bg-rose-50",    border: "border-rose-200",    dot: "bg-rose-500"    },
  { label: "Expired",    value: "4",   color: "text-orange-600",  bg: "bg-orange-50",  border: "border-orange-200",  dot: "bg-orange-500"  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ESignDashboard() {
  const [filter, setFilter] = useState<SignatureStatus | "all">("all");
  const [search, setSearch] = useState("");

  const filtered = MOCK_AGREEMENTS.filter(a => {
    const matchStatus = filter === "all" || a.status === filter;
    const matchSearch = search === "" ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.type.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const signedCount = (a: ESignAgreement) => a.signers.filter(s => s.status === "signed").length;

  return (
    <div className="flex h-full">

      {/* ── Left filter sidebar ───────────────────────────────────────────── */}
      <aside className="w-[240px] shrink-0 border-r border-border bg-card h-full overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="px-4 pt-5 pb-3">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
              <PenLine className="w-3.5 h-3.5 text-white" />
            </div>
            <h1 className="text-[14px] font-bold text-foreground">Agreement Execution</h1>
          </div>
          <Link
            href="/esign/new"
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 rounded-xl transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Signature Request
          </Link>
        </div>

        {/* Filters */}
        <div className="px-3 pb-3">
          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest px-1 mb-1.5">Status</p>
          {FILTER_ITEMS.map(({ label, value, count, icon: Icon, color }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-colors mb-0.5 ${
                filter === value
                  ? "bg-indigo-50 text-indigo-700 font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${filter === value ? "text-indigo-600" : color}`} />
              <span className="flex-1 text-left">{label}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${filter === value ? "bg-indigo-100 text-indigo-700" : "bg-muted text-muted-foreground"}`}>
                {count}
              </span>
            </button>
          ))}
        </div>

        {/* Recent quick links */}
        <div className="px-3 border-t border-border pt-3 pb-4">
          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest px-1 mb-1.5">Recent</p>
          {MOCK_AGREEMENTS.slice(0, 4).map(a => (
            <Link
              key={a.id}
              href={`/esign/${a.id}`}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors mb-0.5"
            >
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${STATUS_CONFIG[a.status].dot}`} />
              <span className="truncate">{a.title.split(" – ")[0]}</span>
              <ChevronRight className="w-3 h-3 shrink-0 ml-auto opacity-50" />
            </Link>
          ))}
        </div>
      </aside>

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto min-w-0">
        <div className="p-6 space-y-5">

          {/* Stats row */}
          <div className="grid grid-cols-5 gap-3">
            {STATS.map(({ label, value, color, bg, border, dot }) => (
              <div key={label} className={`rounded-xl border ${border} ${bg} p-4`}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                  <span className={`text-[10px] font-semibold ${color}`}>{label}</span>
                </div>
                <p className={`text-3xl font-black leading-none ${color}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Search + sort bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search agreements..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all placeholder:text-muted-foreground"
              />
            </div>
            <button className="flex items-center gap-2 border border-border rounded-xl px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <Filter className="w-4 h-4" /> Filter
            </button>
            <button className="flex items-center gap-2 border border-border rounded-xl px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <ArrowUpDown className="w-4 h-4" /> Sort
            </button>
          </div>

          {/* Agreement list */}
          <div className="space-y-2">
            {filtered.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No agreements found</p>
              </div>
            )}
            {filtered.map(a => {
              const signed = signedCount(a);
              const total  = a.signers.length;
              const typeColor = TYPE_COLORS[a.type] ?? "bg-gray-100 text-gray-600 border-gray-200";

              return (
                <div
                  key={a.id}
                  className="bg-card border border-border rounded-2xl p-4 hover:border-indigo-200 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-center gap-4">
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-indigo-600" />
                    </div>

                    {/* Title + meta */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-[13px] font-semibold text-foreground truncate">{a.title}</p>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${typeColor}`}>{a.type}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                        <span>v{a.version}</span>
                        <span>·</span>
                        <span className="capitalize">{a.signingMode}</span>
                        <span>·</span>
                        <span>{a.createdAt}</span>
                      </div>
                    </div>

                    {/* Signer avatars + progress */}
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <SignerAvatars agreement={a} />
                      <div className="flex items-center gap-1">
                        <div className="flex gap-0.5">
                          {a.signers.map(s => (
                            <div
                              key={s.id}
                              className={`w-4 h-1 rounded-full ${s.status === "signed" ? "bg-emerald-500" : "bg-gray-200"}`}
                            />
                          ))}
                        </div>
                        <span className="text-[9px] text-muted-foreground ml-1">{signed}/{total}</span>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="shrink-0">
                      <StatusBadge status={a.status} />
                    </div>

                    {/* Expiry */}
                    <div className="w-24 shrink-0 text-right">
                      {a.expiresAt !== "—" ? (
                        <>
                          <p className="text-[9px] text-muted-foreground">Expires</p>
                          <p className="text-[11px] font-semibold text-foreground">{a.expiresAt.replace(", 2026","")}</p>
                        </>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">No expiry</span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link
                        href={`/esign/${a.id}`}
                        className="text-[11px] font-semibold bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        View
                      </Link>
                      {(a.status === "sent" || a.status === "opened" || a.status === "partially_signed") && (
                        <button className="w-7 h-7 flex items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground hover:text-foreground" title="Send reminder">
                          <Bell className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {(a.status === "completed" || a.status === "verified" || a.status === "archived") && (
                        <button className="w-7 h-7 flex items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground hover:text-foreground" title="Download">
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button className="w-7 h-7 flex items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}
