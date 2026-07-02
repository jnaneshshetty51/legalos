"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus, Search, FileText, ChevronRight, ChevronDown,
  ArrowUpDown, Folder, FolderOpen,
  AlertTriangle, Download, Share2, MoreHorizontal,
  RefreshCw, Sparkles, Building2, Calendar,
} from "lucide-react";
import {
  MOCK_CONTRACTS, FOLDERS, SMART_COLLECTIONS, STATUS_CONFIG,
  RISK_CONFIG, TYPE_COLORS, type Contract, type ContractStatus,
} from "@/lib/contracts-data";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ContractStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function AIScorePill({ score }: { score: number }) {
  const color = score >= 85 ? "text-emerald-700 bg-emerald-50 border-emerald-200"
              : score >= 70 ? "text-amber-700 bg-amber-50 border-amber-200"
              : "text-rose-700 bg-rose-50 border-rose-200";
  return (
    <span className={`inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded border ${color}`}>
      <Sparkles className="w-2.5 h-2.5" /> {score}%
    </span>
  );
}

const STATS = [
  { label: "Total",       value: 12, color: "text-gray-700",    dot: "bg-gray-400"    },
  { label: "Active",      value: 5,  color: "text-emerald-600", dot: "bg-emerald-500" },
  { label: "In Review",   value: 2,  color: "text-amber-600",   dot: "bg-amber-500"   },
  { label: "Renewal Due", value: 2,  color: "text-orange-600",  dot: "bg-orange-500"  },
  { label: "Expired",     value: 2,  color: "text-rose-600",    dot: "bg-rose-500"    },
];

// ─── Left sidebar ─────────────────────────────────────────────────────────────

function LeftSidebar({
  activeFolder, setActiveFolder,
  activeCollection, setActiveCollection,
}: {
  activeFolder: string; setActiveFolder: (f: string) => void;
  activeCollection: string; setActiveCollection: (c: string) => void;
}) {
  const [foldersOpen, setFoldersOpen] = useState(true);
  const folders = FOLDERS[0].children ?? [];

  return (
    <aside className="w-[240px] shrink-0 border-r border-border bg-card h-full overflow-y-auto flex flex-col">
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <FileText className="w-3.5 h-3.5 text-white" />
          </div>
          <h1 className="text-[14px] font-bold text-foreground">Contracts</h1>
        </div>
        <Link
          href="/contracts/new"
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 rounded-xl transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> New Contract
        </Link>
      </div>

      {/* Mini stats */}
      <div className="grid grid-cols-3 gap-1 px-4 pb-3">
        {STATS.slice(0, 3).map(s => (
          <div key={s.label} className="bg-muted/50 rounded-lg px-2 py-1.5 text-center">
            <p className={`text-base font-black ${s.color}`}>{s.value}</p>
            <p className="text-[9px] text-muted-foreground font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Smart Collections */}
      <div className="px-3 pb-2">
        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest px-1 mb-1.5">Smart Collections</p>
        {SMART_COLLECTIONS.map(col => (
          <button
            key={col.id}
            onClick={() => { setActiveCollection(col.id); setActiveFolder(""); }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-colors mb-0.5 ${
              activeCollection === col.id ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              col.id === "expiring" ? "bg-orange-500" : col.id === "renewal_due" ? "bg-amber-500" :
              col.id === "high_risk" ? "bg-rose-500" : col.id === "in_review" ? "bg-blue-500" : "bg-violet-500"
            }`} />
            <span className="flex-1 text-left">{col.label}</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${activeCollection === col.id ? "bg-indigo-100 text-indigo-700" : "bg-muted text-muted-foreground"}`}>
              {col.count}
            </span>
          </button>
        ))}
      </div>

      {/* Folders */}
      <div className="px-3 border-t border-border pt-3 pb-4">
        <button
          onClick={() => setFoldersOpen(f => !f)}
          className="w-full flex items-center gap-1 px-1 mb-1.5 text-[9px] font-black text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors"
        >
          {foldersOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          Folders
        </button>

        <button
          onClick={() => { setActiveFolder("all"); setActiveCollection(""); }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-colors mb-0.5 ${
            activeFolder === "all" && !activeCollection ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <FolderOpen className="w-3.5 h-3.5 shrink-0" />
          <span className="flex-1 text-left">All Contracts</span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">{MOCK_CONTRACTS.length}</span>
        </button>

        {foldersOpen && folders.map(f => (
          <button
            key={f.id}
            onClick={() => { setActiveFolder(f.id); setActiveCollection(""); }}
            className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors mb-0.5 ml-2 ${
              activeFolder === f.id && !activeCollection ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <Folder className={`w-3.5 h-3.5 shrink-0 ${f.color}`} />
            <span className="flex-1 text-left">{f.name}</span>
            <span className="text-[10px] text-muted-foreground">{f.count}</span>
          </button>
        ))}
      </div>

      {/* Tags */}
      <div className="px-4 border-t border-border pt-3 pb-5">
        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Tags</p>
        <div className="flex flex-wrap gap-1">
          {["Auto-renew", "Confidential", "Tier-1", "Funding", "HR", "Vendor", "Urgent"].map(t => (
            <button key={t} className="text-[10px] font-medium px-2 py-0.5 rounded-full border border-border bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              {t}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

// ─── Contract row ─────────────────────────────────────────────────────────────

function ContractRow({ contract, selected, onSelect }: {
  contract: Contract; selected: boolean; onSelect: () => void;
}) {
  const typeColor = TYPE_COLORS[contract.type] ?? "bg-gray-100 text-gray-600 border-gray-200";
  const riskCfg   = RISK_CONFIG[contract.risk];
  const urgency   = (contract.daysToExpiry ?? 9999) >= 0 && (contract.daysToExpiry ?? 9999) <= 14;

  return (
    <div
      onClick={onSelect}
      className={`flex items-center gap-4 px-4 py-3.5 border-b border-border cursor-pointer transition-all group ${
        selected ? "bg-indigo-50/60 border-l-2 border-l-indigo-600" : "hover:bg-muted/40"
      }`}
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${selected ? "bg-indigo-100" : "bg-muted"}`}>
        <FileText className={`w-4 h-4 ${selected ? "text-indigo-600" : "text-muted-foreground"}`} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="text-[13px] font-semibold text-foreground truncate">{contract.title}</p>
          {urgency && <AlertTriangle className="w-3 h-3 text-orange-500 shrink-0" />}
        </div>
        <p className="text-[11px] text-muted-foreground truncate">
          {contract.parties.find(p => p.role === "counterparty")?.name ?? contract.parties[1]?.name ?? "Internal"}
        </p>
      </div>

      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${typeColor}`}>{contract.type}</span>

      <div className="shrink-0"><StatusBadge status={contract.status} /></div>

      <div className="w-24 shrink-0 text-right">
        {contract.expiryDate && contract.expiryDate !== "—" ? (
          <>
            <p className={`text-[11px] font-semibold ${urgency ? "text-orange-600" : "text-foreground"}`}>{contract.expiryDate}</p>
            {contract.daysToExpiry !== undefined && contract.daysToExpiry <= 0 && (
              <p className="text-[9px] text-rose-500">Expired</p>
            )}
            {contract.daysToExpiry !== undefined && contract.daysToExpiry > 0 && (
              <p className="text-[9px] text-muted-foreground">{contract.daysToExpiry}d left</p>
            )}
          </>
        ) : (
          <p className="text-[10px] text-muted-foreground">No expiry</p>
        )}
      </div>

      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${riskCfg.color} ${riskCfg.bg} ${riskCfg.border}`}>
        {riskCfg.label}
      </span>

      <div className="shrink-0"><AIScorePill score={contract.ai.score} /></div>

      <div className="w-24 shrink-0 text-right hidden xl:block">
        <p className="text-[11px] text-muted-foreground truncate">{contract.owner}</p>
      </div>

      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <Link
          href={`/contracts/${contract.id}`}
          onClick={e => e.stopPropagation()}
          className="text-[11px] font-semibold bg-indigo-600 text-white px-2.5 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Open
        </Link>
        <button onClick={e => e.stopPropagation()} className="w-7 h-7 flex items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground" title="Download">
          <Download className="w-3.5 h-3.5" />
        </button>
        <button onClick={e => e.stopPropagation()} className="w-7 h-7 flex items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground">
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── Right quick-preview panel ────────────────────────────────────────────────

function RightPanel({ contract }: { contract: Contract | null }) {
  if (!contract) {
    return (
      <div className="w-[320px] shrink-0 border-l border-border bg-card hidden xl:flex flex-col items-center justify-center gap-3 text-center p-8">
        <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
          <FileText className="w-6 h-6 text-muted-foreground opacity-40" />
        </div>
        <p className="text-sm font-semibold text-muted-foreground">Select a contract</p>
        <p className="text-xs text-muted-foreground leading-relaxed">Click any row to see AI insights, key dates, and quick actions.</p>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[contract.status];
  const riskCfg   = RISK_CONFIG[contract.risk];
  const counterparty = contract.parties.find(p => p.role === "counterparty");
  const score = contract.ai.score;
  const scoreColor  = score >= 85 ? "text-emerald-600" : score >= 70 ? "text-amber-600" : "text-rose-600";
  const scoreBg     = score >= 85 ? "bg-emerald-50"    : score >= 70 ? "bg-amber-50"    : "bg-rose-50";
  const scoreBorder = score >= 85 ? "border-emerald-200": score >= 70 ? "border-amber-200": "border-rose-200";
  const scoreBar    = score >= 85 ? "bg-emerald-500"   : score >= 70 ? "bg-amber-500"    : "bg-rose-500";

  return (
    <div className="w-[320px] shrink-0 border-l border-border bg-card hidden xl:flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-start justify-between gap-2 mb-2">
          <p className="text-[13px] font-bold text-foreground leading-snug flex-1">{contract.title}</p>
          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full border shrink-0 ${statusCfg.color} ${statusCfg.bg} ${statusCfg.border}`}>
            {statusCfg.label}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">{contract.type} · v{contract.version} · {contract.department}</p>
        <div className="flex items-center gap-2 mt-2.5">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${riskCfg.color} ${riskCfg.bg} ${riskCfg.border}`}>
            {riskCfg.label} Risk
          </span>
          {contract.value && (
            <span className="text-[10px] font-semibold text-foreground bg-muted px-2 py-0.5 rounded-full border border-border">{contract.value}</span>
          )}
        </div>
      </div>

      {/* AI Score */}
      <div className={`mx-4 mt-4 rounded-xl border p-3 ${scoreBg} ${scoreBorder}`}>
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Sparkles className={`w-3.5 h-3.5 ${scoreColor}`} />
            <p className={`text-[11px] font-bold ${scoreColor}`}>AI Health Score</p>
          </div>
          <p className={`text-xl font-black ${scoreColor}`}>{score}%</p>
        </div>
        <div className="w-full bg-white/60 rounded-full h-1.5">
          <div className={`h-1.5 rounded-full ${scoreBar}`} style={{ width: `${score}%` }} />
        </div>
      </div>

      {/* Parties */}
      <div className="p-4">
        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Parties</p>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-foreground">BrandMonk Technologies</p>
              <p className="text-[10px] text-muted-foreground">Your Company</p>
            </div>
          </div>
          {counterparty && (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center shrink-0">
                <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-foreground">{counterparty.name}</p>
                <p className="text-[10px] text-muted-foreground capitalize">{counterparty.role}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Key dates */}
      <div className="px-4 pb-4">
        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Key Dates</p>
        <div className="space-y-0 rounded-xl border border-border overflow-hidden">
          {[
            { label: "Effective", value: contract.effectiveDate },
            { label: "Expires",   value: contract.expiryDate },
            { label: "Renewal",   value: contract.renewalDate },
          ].filter(d => d.value && d.value !== "—").map(({ label, value }, i) => (
            <div key={label} className={`flex items-center justify-between px-3 py-2 ${i % 2 === 0 ? "bg-muted/30" : "bg-card"}`}>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">{label}</span>
              </div>
              <span className="text-[11px] font-semibold text-foreground">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AI Summary */}
      <div className="px-4 pb-4">
        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">AI Summary</p>
        <p className="text-[12px] text-muted-foreground leading-relaxed line-clamp-4">{contract.ai.summary}</p>
        {contract.ai.riskFactors.length > 0 && (
          <div className="mt-3 space-y-1">
            {contract.ai.riskFactors.slice(0, 2).map((r, i) => (
              <div key={i} className="flex items-start gap-1.5 bg-rose-50 border border-rose-100 rounded-lg px-2 py-1.5">
                <AlertTriangle className="w-2.5 h-2.5 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-[10px] text-rose-700">{r}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tags */}
      {contract.tags.length > 0 && (
        <div className="px-4 pb-4">
          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {contract.tags.map(t => (
              <span key={t} className="text-[10px] font-medium bg-muted border border-border text-muted-foreground px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="p-4 border-t border-border mt-auto space-y-2">
        <Link
          href={`/contracts/${contract.id}`}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
        >
          Open Full View <ChevronRight className="w-4 h-4" />
        </Link>
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: Share2,    label: "Share"    },
            { icon: Download,  label: "Download" },
            { icon: RefreshCw, label: "Renew"    },
          ].map(({ icon: Icon, label }) => (
            <button key={label} className="flex flex-col items-center gap-1 py-2 rounded-xl border border-border hover:bg-muted transition-colors">
              <Icon className="w-4 h-4 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function ContractsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeFolder, setActiveFolder] = useState("all");
  const [activeCollection, setActiveCollection] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ContractStatus | "all">("all");

  const selected = MOCK_CONTRACTS.find(c => c.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    let list = [...MOCK_CONTRACTS];

    if (activeCollection) {
      const col = SMART_COLLECTIONS.find(c => c.id === activeCollection);
      if (col) list = list.filter(col.filter);
    } else if (activeFolder && activeFolder !== "all") {
      list = list.filter(c => c.folder.toLowerCase() === activeFolder.toLowerCase());
    }

    if (statusFilter !== "all") list = list.filter(c => c.status === statusFilter);

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q) ||
        c.parties.some(p => p.name.toLowerCase().includes(q)) ||
        c.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    return list;
  }, [activeFolder, activeCollection, search, statusFilter]);

  const currentLabel = activeCollection
    ? SMART_COLLECTIONS.find(c => c.id === activeCollection)?.label
    : activeFolder === "all" ? "All Contracts"
    : activeFolder.charAt(0).toUpperCase() + activeFolder.slice(1);

  return (
    <div className="flex h-full">
      <LeftSidebar
        activeFolder={activeFolder} setActiveFolder={setActiveFolder}
        activeCollection={activeCollection} setActiveCollection={setActiveCollection}
      />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Stats bar */}
        <div className="grid grid-cols-5 gap-3 px-6 py-4 border-b border-border shrink-0">
          {STATS.map(({ label, value, color, dot }) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full shrink-0 ${dot}`} />
              <span className="text-[11px] text-muted-foreground">{label}</span>
              <span className={`text-sm font-black ml-auto ${color}`}>{value}</span>
            </div>
          ))}
        </div>

        {/* Search + filter */}
        <div className="flex items-center gap-3 px-6 py-3 border-b border-border shrink-0">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={`Search ${currentLabel?.toLowerCase() ?? "contracts"}…`}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all placeholder:text-muted-foreground"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as ContractStatus | "all")}
            className="px-3 py-2 text-sm border border-border rounded-xl bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
          >
            <option value="all">All Status</option>
            {(Object.keys(STATUS_CONFIG) as ContractStatus[]).map(s => (
              <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
            ))}
          </select>
          <button className="flex items-center gap-2 border border-border rounded-xl px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <ArrowUpDown className="w-4 h-4" /> Sort
          </button>
        </div>

        {/* Table header */}
        <div className="flex items-center gap-4 px-4 py-2 border-b border-border bg-muted/30 shrink-0">
          <div className="w-9 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{currentLabel} · {filtered.length}</p>
          </div>
          <div className="w-[60px] shrink-0 text-[10px] font-bold text-muted-foreground uppercase">Type</div>
          <div className="w-[90px] shrink-0 text-[10px] font-bold text-muted-foreground uppercase">Status</div>
          <div className="w-24 shrink-0 text-[10px] font-bold text-muted-foreground uppercase text-right">Expires</div>
          <div className="w-[55px] shrink-0 text-[10px] font-bold text-muted-foreground uppercase">Risk</div>
          <div className="w-[55px] shrink-0 text-[10px] font-bold text-muted-foreground uppercase">AI</div>
          <div className="w-24 shrink-0 hidden xl:block text-[10px] font-bold text-muted-foreground uppercase text-right">Owner</div>
          <div className="w-[105px] shrink-0" />
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
              <FileText className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-sm">No contracts found</p>
            </div>
          )}
          {filtered.map(c => (
            <ContractRow
              key={c.id}
              contract={c}
              selected={selectedId === c.id}
              onSelect={() => setSelectedId(selectedId === c.id ? null : c.id)}
            />
          ))}
        </div>
      </div>

      <RightPanel contract={selected} />
    </div>
  );
}
