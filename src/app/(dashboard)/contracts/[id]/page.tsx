"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Download, Share2, Archive, RefreshCw, Trash2,
  FileText, Sparkles, ChevronLeft, ChevronRight,
  AlertTriangle, Check, Clock, Building2,
  GitBranch, Lock, AlertCircle, Loader2,
  PenLine, BookOpen, Send, Eye,
} from "lucide-react";
import {
  getContractById, STATUS_CONFIG, RISK_CONFIG, TYPE_COLORS,
} from "@/lib/contracts-data";

// ─── PDF Viewer ───────────────────────────────────────────────────────────────

function PDFViewer({ title, version }: { title: string; version: number }) {
  const [page, setPage] = useState(1);
  const totalPages = 12;

  const PARAGRAPHS = [
    'This Agreement is entered into as of the Effective Date between BrandMonk Technologies Private Limited, a company incorporated under the Companies Act, 2013, having its registered office at 4th Floor, Tower B, Nexus Business Park, Whitefield, Bengaluru - 560 066 (hereinafter "Company") and the counterparty identified on the signature page (hereinafter "Counterparty").',
    "WHEREAS, the Company and Counterparty desire to enter into this Agreement for the purposes set forth herein, subject to the terms and conditions stated below;",
    'NOW, THEREFORE, in consideration of the mutual covenants, promises, and representations made by the Parties herein, and for other good and valuable consideration, the receipt and sufficiency of which are hereby acknowledged, the Parties agree as follows:',
    '1. DEFINITIONS. "Confidential Information" means any and all proprietary information, trade secrets, technical data, business plans, or other non-public information disclosed by one Party to the other. "Effective Date" means the date this Agreement is duly executed by all Parties. "Services" means the deliverables and obligations described in Schedule A attached hereto.',
    "2. SCOPE OF AGREEMENT. The Parties agree to engage on the terms described herein. Each Party shall perform its respective obligations as set forth in Schedule A. The Parties shall cooperate in good faith and communicate regularly to ensure the Agreement's objectives are met in a timely and professional manner.",
    "3. PAYMENT TERMS. All fees and charges are as specified in Schedule B. Invoices shall be raised on the 25th of each month and are payable within the credit period specified herein. Late payments shall accrue interest at 18% per annum from the due date.",
    "4. INTELLECTUAL PROPERTY. All pre-existing intellectual property remains the sole property of its owner. New intellectual property developed exclusively by one Party remains that Party's property. Jointly developed intellectual property shall be owned jointly, with each Party having the right to use without accounting to the other.",
    "5. CONFIDENTIALITY. Each Party agrees to maintain the confidentiality of the other Party's Confidential Information during the term of this Agreement and for a period of three years thereafter. Neither Party shall disclose Confidential Information to any third party without prior written consent.",
    "6. LIMITATION OF LIABILITY. To the maximum extent permitted by law, neither Party shall be liable for indirect, incidental, special, or consequential damages arising from or related to this Agreement. The aggregate liability of either Party shall not exceed the amounts paid or payable under this Agreement in the preceding twelve months.",
    "7. GOVERNING LAW AND DISPUTE RESOLUTION. This Agreement shall be governed by the laws of India. Any disputes arising hereunder shall be resolved by arbitration under the Arbitration and Conciliation Act, 1996, in the city of Bengaluru, Karnataka, before a sole arbitrator mutually appointed.",
  ];

  return (
    <div className="flex flex-col h-full bg-[#525659]">
      <div className="bg-[#3d4043] px-4 py-2 flex items-center gap-3 shrink-0 border-b border-[#2a2d30]">
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
          className="w-6 h-6 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-30 transition-colors">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-white/80 text-xs font-medium">{page} / {totalPages}</span>
        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
          className="w-6 h-6 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-30 transition-colors">
          <ChevronRight className="w-4 h-4" />
        </button>
        <div className="h-4 w-px bg-white/20" />
        <span className="text-white/60 text-xs truncate max-w-48">{title}</span>
        <span className="ml-auto text-white/40 text-xs">v{version}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-[680px] mx-auto bg-white shadow-2xl p-12">
          <div className="text-center mb-8 pb-8 border-b border-gray-200">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h2 className="font-legal text-xl font-bold text-gray-900 mb-1">{title}</h2>
            <p className="font-legal text-sm text-gray-500">Version {version} · LegalOS Document</p>
          </div>
          <div className="space-y-5">
            {PARAGRAPHS.map((para, i) => (
              <p key={i} className="font-legal text-[13px] leading-7 text-gray-700">{para}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Overview tab ─────────────────────────────────────────────────────────────

function OverviewTab({ contract }: { contract: NonNullable<ReturnType<typeof getContractById>> }) {
  const rows = [
    { label: "Agreement Type", value: contract.type },
    { label: "Department",     value: contract.department },
    { label: "Owner",          value: contract.owner },
    { label: "Version",        value: `v${contract.version}` },
    { label: "Status",         value: STATUS_CONFIG[contract.status].label },
    { label: "Jurisdiction",   value: contract.ai.jurisdiction },
    { label: "Pages",          value: `${contract.ai.pages} pages` },
    { label: "Created",        value: contract.createdAt },
    { label: "Last Updated",   value: contract.updatedAt },
    ...(contract.signedAt ? [{ label: "Signed", value: contract.signedAt }] : []),
    ...(contract.effectiveDate ? [{ label: "Effective", value: contract.effectiveDate }] : []),
    ...(contract.expiryDate && contract.expiryDate !== "—" ? [{ label: "Expires", value: contract.expiryDate }] : []),
    ...(contract.renewalDate ? [{ label: "Renewal Due", value: contract.renewalDate }] : []),
    ...(contract.value ? [{ label: "Contract Value", value: contract.value }] : []),
    ...(contract.ai.paymentTerms ? [{ label: "Payment Terms", value: contract.ai.paymentTerms }] : []),
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Parties */}
      <div>
        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Parties</p>
        <div className="space-y-2">
          {contract.parties.map((party, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${party.role === "company" ? "bg-indigo-100" : "bg-muted"}`}>
                <Building2 className={`w-4 h-4 ${party.role === "company" ? "text-indigo-600" : "text-muted-foreground"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">{party.name}</p>
                <p className="text-[11px] text-muted-foreground capitalize">{party.role}{party.email ? ` · ${party.email}` : ""}</p>
              </div>
              {party.gstin && <span className="text-[9px] font-mono text-muted-foreground hidden lg:block">{party.gstin}</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Metadata */}
      <div className="rounded-xl border border-border overflow-hidden">
        {rows.map(({ label, value }, i) => (
          <div key={label} className={`flex items-center px-3 py-2.5 ${i % 2 === 0 ? "bg-muted/30" : "bg-card"}`}>
            <span className="text-[11px] text-muted-foreground w-32 shrink-0">{label}</span>
            <span className="text-[12px] font-semibold text-foreground flex-1">{value}</span>
          </div>
        ))}
      </div>

      {/* Obligations */}
      {contract.ai.obligations.length > 0 && (
        <div>
          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Key Obligations</p>
          <div className="space-y-1.5">
            {contract.ai.obligations.map((ob, i) => (
              <div key={i} className="flex items-start gap-2 bg-muted/30 rounded-lg px-3 py-2 border border-border">
                <Check className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                <p className="text-[12px] text-foreground">{ob}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tags */}
      {contract.tags.length > 0 && (
        <div>
          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {contract.tags.map(t => (
              <span key={t} className="text-[10px] font-medium bg-muted border border-border text-muted-foreground px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── AI Summary tab ───────────────────────────────────────────────────────────

function AITab({ contract }: { contract: NonNullable<ReturnType<typeof getContractById>> }) {
  const { ai } = contract;
  const scoreColor  = ai.score >= 85 ? "text-emerald-600" : ai.score >= 70 ? "text-amber-600" : "text-rose-600";
  const scoreBg     = ai.score >= 85 ? "bg-emerald-50"    : ai.score >= 70 ? "bg-amber-50"    : "bg-rose-50";
  const scoreBorder = ai.score >= 85 ? "border-emerald-200": ai.score >= 70 ? "border-amber-200": "border-rose-200";
  const scoreBar    = ai.score >= 85 ? "bg-emerald-500"   : ai.score >= 70 ? "bg-amber-500"    : "bg-rose-500";

  return (
    <div className="p-4 space-y-4">
      {/* Score card */}
      <div className={`rounded-xl border p-4 ${scoreBg} ${scoreBorder}`}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className={`w-4 h-4 ${scoreColor}`} />
              <p className={`text-sm font-bold ${scoreColor}`}>AI Contract Health</p>
            </div>
            <p className="text-xs text-muted-foreground">Analyzed by LegalOS AI</p>
          </div>
          <p className={`text-4xl font-black ${scoreColor}`}>{ai.score}%</p>
        </div>
        <div className="w-full bg-white/60 rounded-full h-2">
          <div className={`h-2 rounded-full ${scoreBar}`} style={{ width: `${ai.score}%` }} />
        </div>
      </div>

      {/* Summary */}
      <div>
        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Summary</p>
        <p className="text-[13px] text-foreground leading-relaxed">{ai.summary}</p>
      </div>

      {/* Risk factors */}
      {ai.riskFactors.length > 0 && (
        <div>
          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Risk Factors</p>
          <div className="space-y-1.5">
            {ai.riskFactors.map((r, i) => (
              <div key={i} className="flex items-start gap-2 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">
                <AlertTriangle className="w-3 h-3 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-[12px] text-rose-700">{r}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {ai.recommendations.length > 0 && (
        <div>
          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">AI Recommendations</p>
          <div className="space-y-1.5">
            {ai.recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-2 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2">
                <Sparkles className="w-3 h-3 text-indigo-500 shrink-0 mt-0.5" />
                <p className="text-[12px] text-indigo-700">{r}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clauses */}
      {ai.clauses.length > 0 && (
        <div>
          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">Key Clauses</p>
          <div className="space-y-2">
            {ai.clauses.map(cl => {
              const rCfg = RISK_CONFIG[cl.risk];
              return (
                <div key={cl.id} className="rounded-xl border border-border overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 bg-muted/30 border-b border-border">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-3 h-3 text-muted-foreground" />
                      <p className="text-[12px] font-bold text-foreground">{cl.title}</p>
                    </div>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${rCfg.color} ${rCfg.bg} ${rCfg.border} border`}>
                      {rCfg.label}
                    </span>
                  </div>
                  <div className="px-3 py-2">
                    <p className="text-[12px] text-muted-foreground leading-relaxed">{cl.content}</p>
                    {cl.notes && (
                      <p className="text-[11px] text-amber-600 mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-2.5 h-2.5 shrink-0" /> {cl.notes}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Versions tab ─────────────────────────────────────────────────────────────

function VersionsTab({ contract }: { contract: NonNullable<ReturnType<typeof getContractById>> }) {
  return (
    <div className="p-4">
      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-3">
        {contract.versions.length} Versions
      </p>
      <div className="space-y-0">
        {contract.versions.map((v, i) => (
          <div key={v.id} className="flex gap-3 relative">
            <div className="flex flex-col items-center">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 ${
                v.isCurrent ? "bg-indigo-600" : v.isLocked ? "bg-gray-400" : "bg-muted border border-border"
              }`}>
                {v.isLocked
                  ? <Lock className="w-3 h-3 text-white" />
                  : v.isCurrent
                    ? <Check className="w-3 h-3 text-white" />
                    : <span className="text-[9px] font-bold text-muted-foreground">{v.version}</span>
                }
              </div>
              {i < contract.versions.length - 1 && (
                <div className="w-px flex-1 bg-border my-1 min-h-4" />
              )}
            </div>
            <div className="pb-4 flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-[12px] font-bold text-foreground">v{v.version} — {v.label}</p>
                {v.isCurrent && (
                  <span className="text-[9px] font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full">Current</span>
                )}
                {v.isLocked && (
                  <span className="text-[9px] font-bold bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">Locked</span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">{v.reason}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{v.author} · {v.createdAt}</p>
              {!v.isLocked && !v.isCurrent && (
                <button className="mt-1.5 text-[11px] font-semibold text-indigo-600 hover:underline">
                  Restore this version
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Timeline tab ─────────────────────────────────────────────────────────────

function TimelineTab({ contract }: { contract: NonNullable<ReturnType<typeof getContractById>> }) {
  return (
    <div className="p-4">
      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-3">
        {contract.auditLog.length} Events
      </p>
      <div className="space-y-0">
        {contract.auditLog.map((ev, i) => {
          const isSystem = ev.actor === "System" || ev.actor === "LegalOS AI";
          return (
            <div key={ev.id} className="flex gap-3 relative">
              <div className="flex flex-col items-center">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${
                  isSystem ? "bg-muted border border-border" : "bg-indigo-600"
                }`}>
                  {isSystem ? <Clock className="w-3 h-3 text-muted-foreground" /> : <Check className="w-3 h-3 text-white" />}
                </div>
                {i < contract.auditLog.length - 1 && <div className="w-px flex-1 bg-border my-1 min-h-4" />}
              </div>
              <div className="pb-4 flex-1">
                <p className="text-[12px] font-semibold text-foreground leading-snug">{ev.action}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{ev.actor} · {ev.time}</p>
                {ev.detail && <p className="text-[10px] text-muted-foreground italic mt-0.5">{ev.detail}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Action bar ───────────────────────────────────────────────────────────────

function ActionButton({ id, icon: Icon, label, variant = "default", loading, onAct }: {
  id: string; icon: React.ElementType; label: string;
  variant?: "default" | "primary" | "danger";
  loading: string | null; onAct: (id: string) => void;
}) {
  return (
    <button
      onClick={() => onAct(id)}
      disabled={!!loading}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[12px] font-semibold transition-colors disabled:opacity-50 ${
        variant === "primary" ? "bg-indigo-600 text-white hover:bg-indigo-700"
        : variant === "danger" ? "border border-rose-200 text-rose-600 hover:bg-rose-50"
        : "border border-border text-foreground hover:bg-muted"
      }`}
    >
      {loading === id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Icon className="w-3.5 h-3.5" />}
      {label}
    </button>
  );
}

function ActionBar({ contract }: { contract: NonNullable<ReturnType<typeof getContractById>> }) {
  const [loading, setLoading] = useState<string | null>(null);
  const s = contract.status;

  const act = async (id: string) => {
    setLoading(id);
    await new Promise(r => setTimeout(r, 900));
    setLoading(null);
  };

  return (
    <div className="border-t border-border bg-card px-5 py-3 flex items-center gap-2 flex-wrap shrink-0">
      {s === "draft" && <ActionButton id="send" icon={Send} label="Send for Review" variant="primary" loading={loading} onAct={act} />}
      {s === "review" && <ActionButton id="approve" icon={Check} label="Approve" variant="primary" loading={loading} onAct={act} />}
      {s === "approved" && <ActionButton id="esign" icon={PenLine} label="Send for Signature" variant="primary" loading={loading} onAct={act} />}
      {(s === "renewal_due") && <ActionButton id="renew" icon={RefreshCw} label="Renew Contract" variant="primary" loading={loading} onAct={act} />}
      {(s === "active" || s === "signed") && <ActionButton id="review" icon={Eye} label="Start Review" loading={loading} onAct={act} />}
      <ActionButton id="download" icon={Download} label="Download" loading={loading} onAct={act} />
      <ActionButton id="share" icon={Share2} label="Share" loading={loading} onAct={act} />
      {s !== "archived" && s !== "expired" && <ActionButton id="archive" icon={Archive} label="Archive" loading={loading} onAct={act} />}
      {s !== "archived" && <ActionButton id="delete" icon={Trash2} label="Delete" variant="danger" loading={loading} onAct={act} />}
      <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
        <span>v{contract.version}</span>
        <span className="opacity-40">·</span>
        <span>{contract.ai.pages} pages</span>
        <span className="opacity-40">·</span>
        <Link href={`/esign?contract=${contract.id}`} className="flex items-center gap-1 text-indigo-600 hover:underline font-semibold">
          <PenLine className="w-3 h-3" /> E-Sign
        </Link>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

const TABS = ["Overview", "AI Summary", "Versions", "Timeline"] as const;
type Tab = typeof TABS[number];

export default function ContractWorkspace() {
  const params = useParams();
  const router = useRouter();
  const contract = getContractById(params.id as string);
  const [tab, setTab] = useState<Tab>("Overview");

  if (!contract) {
    return (
      <div className="flex items-center justify-center h-full p-6 text-center">
        <div>
          <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
          <p className="text-sm font-semibold text-foreground mb-1">Contract not found</p>
          <p className="text-xs text-muted-foreground mb-4">ID <code className="font-mono">{params.id}</code> does not exist.</p>
          <button onClick={() => router.push("/contracts")} className="text-sm font-semibold text-indigo-600 hover:underline">
            ← Back to Contracts
          </button>
        </div>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[contract.status];
  const riskCfg   = RISK_CONFIG[contract.risk];
  const typeColor  = TYPE_COLORS[contract.type] ?? "bg-gray-100 text-gray-600 border-gray-200";

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="border-b border-border bg-card px-5 py-3 flex items-center gap-3 shrink-0">
        <button
          onClick={() => router.push("/contracts")}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-[14px] font-bold text-foreground truncate">{contract.title}</h1>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${statusCfg.color} ${statusCfg.bg} ${statusCfg.border}`}>
              {statusCfg.label}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${typeColor}`}>{contract.type}</span>
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <p className="text-[11px] text-muted-foreground">v{contract.version} · {contract.department} · {contract.owner}</p>
            <span className={`text-[10px] font-bold ${riskCfg.color}`}>{riskCfg.label} Risk</span>
            <span className="text-[10px] font-black text-indigo-600 flex items-center gap-0.5">
              <Sparkles className="w-2.5 h-2.5" /> {contract.ai.score}%
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button className="flex items-center gap-1.5 border border-border px-3 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:bg-muted transition-colors">
            <GitBranch className="w-3.5 h-3.5" /> Version History
          </button>
          <button className="flex items-center gap-1.5 border border-border px-3 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:bg-muted transition-colors">
            <Download className="w-3.5 h-3.5" /> Download
          </button>
          <Link href={`/esign/new`} className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition-colors">
            <PenLine className="w-3.5 h-3.5" /> Send for Signature
          </Link>
        </div>
      </div>

      {/* Split view */}
      <div className="flex flex-1 overflow-hidden">
        {/* PDF viewer */}
        <div className="flex-1 overflow-hidden border-r border-border">
          <PDFViewer title={contract.title} version={contract.version} />
        </div>

        {/* Right panel */}
        <div className="w-[360px] shrink-0 flex flex-col h-full bg-card overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border shrink-0">
            {TABS.map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-3 text-[11px] font-semibold transition-colors border-b-2 ${
                  tab === t
                    ? "border-indigo-600 text-indigo-700 bg-indigo-50/40"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {tab === "Overview"   && <OverviewTab  contract={contract} />}
            {tab === "AI Summary" && <AITab        contract={contract} />}
            {tab === "Versions"   && <VersionsTab  contract={contract} />}
            {tab === "Timeline"   && <TimelineTab  contract={contract} />}
          </div>
        </div>
      </div>

      <ActionBar contract={contract} />
    </div>
  );
}
