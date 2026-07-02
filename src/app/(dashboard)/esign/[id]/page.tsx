"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Download, Bell, X, RefreshCw, Archive,
  ShieldCheck, Send, FileText, ChevronDown, ChevronRight,
  Eye, Monitor, MapPin, CheckCircle2, Clock, AlertCircle,
  XCircle, Loader2, Check, Copy, ExternalLink,
} from "lucide-react";
import {
  getAgreementById, STATUS_CONFIG, SIGNER_STATUS_CONFIG,
  SIGNER_ROLE_LABELS, type SignatureStatus, type ESignAgreement,
} from "@/lib/esign-data";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: SignatureStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

// ─── PDF mock viewer ──────────────────────────────────────────────────────────

function PDFViewer({ agreement }: { agreement: ESignAgreement }) {
  const [page, setPage] = useState(1);
  const totalPages = 8;

  const MOCK_PARAGRAPHS = [
    'This Agreement is entered into as of the date last signed below between BrandMonk Technologies Private Limited, a company incorporated under the Companies Act, 2013, having its registered office at 4th Floor, Tower B, Nexus Business Park, Whitefield, Bengaluru - 560 066 (hereinafter referred to as the "Company") and the Signatory identified on the signature page (hereinafter referred to as the "Party").',
    "WHEREAS, the Company desires to engage the Party for the purpose set forth herein, and the Party desires to accept such engagement, on the terms and conditions set forth in this Agreement;",
    "NOW, THEREFORE, in consideration of the mutual covenants and promises made by the Parties herein and other good and valuable consideration, the receipt and sufficiency of which are hereby acknowledged, the Parties agree as follows:",
    '1. DEFINITIONS. As used in this Agreement, the following terms shall have the meanings ascribed to them herein. "Confidential Information" means any and all information and data disclosed by either Party to the other Party, whether in oral, written, graphic or machine-readable form, including but not limited to technical data, trade secrets, know-how, research, product plans, products, services, customers, markets, software, developments, inventions, processes, formulas, technology, designs, drawings, engineering, hardware configuration information, marketing, finances, or other business information.',
    "2. TERM. This Agreement shall commence on the Effective Date and shall continue for a period of twelve (12) calendar months unless earlier terminated in accordance with the provisions of this Agreement. Either Party may terminate this Agreement upon thirty (30) days' prior written notice to the other Party.",
    "3. OBLIGATIONS. Each Party agrees to perform the obligations set forth in Schedule A attached hereto, which is incorporated herein by reference. The Parties shall cooperate in good faith to ensure timely completion of all obligations.",
  ];

  return (
    <div className="flex flex-col h-full bg-[#525659]">
      {/* Toolbar */}
      <div className="bg-[#3d4043] px-4 py-2 flex items-center gap-3 shrink-0 border-b border-[#2a2d30]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="w-6 h-6 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-30 transition-colors"
          >
            <ChevronDown className="w-4 h-4 rotate-90" />
          </button>
          <span className="text-white/80 text-xs font-medium">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="w-6 h-6 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-30 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="h-4 w-px bg-white/20" />
        <span className="text-white/60 text-xs truncate max-w-48">{agreement.title}</span>
        <div className="ml-auto flex items-center gap-1.5">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_CONFIG[agreement.status].bg} ${STATUS_CONFIG[agreement.status].color} ${STATUS_CONFIG[agreement.status].border} border`}>
            {STATUS_CONFIG[agreement.status].label}
          </span>
        </div>
      </div>

      {/* Page */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-[680px] mx-auto bg-white shadow-2xl min-h-full p-12">
          {/* Document header */}
          <div className="text-center mb-8 pb-8 border-b border-gray-200">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h2 className="font-legal text-xl font-bold text-gray-900 mb-1">{agreement.title}</h2>
            <p className="font-legal text-sm text-gray-500">v{agreement.version} · Created {agreement.createdAt}</p>
            <div className="flex items-center justify-center gap-3 mt-3">
              <span className="text-xs text-gray-400">Document ID: {agreement.verificationId}</span>
              <span className="text-gray-300">·</span>
              <span className="text-xs text-gray-400">{agreement.type} Agreement</span>
            </div>
          </div>

          {/* Body */}
          <div className="space-y-5">
            {MOCK_PARAGRAPHS.map((para, i) => (
              <p key={i} className="font-legal text-[13px] leading-7 text-gray-700">{para}</p>
            ))}
          </div>

          {/* Signature block preview */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <p className="font-legal text-xs text-gray-400 mb-6 text-center uppercase tracking-widest">Signature Page</p>
            <div className="grid grid-cols-2 gap-8">
              {agreement.signers.map((signer) => {
                const sc = SIGNER_STATUS_CONFIG[signer.status];
                return (
                  <div key={signer.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="h-12 border-b border-gray-300 mb-2 flex items-end pb-1">
                      {signer.status === "signed" ? (
                        <span className="font-legal italic text-indigo-700 text-lg" style={{ fontFamily: "Georgia, serif" }}>
                          {signer.name}
                        </span>
                      ) : (
                        <div className={`text-[10px] font-semibold px-2 py-0.5 rounded ${sc.bg} ${sc.color}`}>
                          {sc.label}
                        </div>
                      )}
                    </div>
                    <p className="font-legal text-[11px] text-gray-600 font-bold">{signer.name}</p>
                    <p className="font-legal text-[10px] text-gray-400">{SIGNER_ROLE_LABELS[signer.role]}</p>
                    {signer.status === "signed" && (
                      <p className="font-legal text-[9px] text-emerald-600 mt-1">{signer.statusAt}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Signers tab ──────────────────────────────────────────────────────────────

function SignersTab({ agreement }: { agreement: ESignAgreement }) {
  return (
    <div className="space-y-3 p-4">
      <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">
        {agreement.signers.length} Signatories · {agreement.signingMode.charAt(0).toUpperCase() + agreement.signingMode.slice(1)}
      </p>
      {[...agreement.signers].sort((a, b) => a.order - b.order).map((signer, i) => {
        const sc = SIGNER_STATUS_CONFIG[signer.status];
        const initials = signer.name.split(" ").filter(Boolean).map(w => w[0]).slice(0, 2).join("");
        return (
          <div key={signer.id} className="relative">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-[12px] font-bold text-indigo-700">
                  {initials}
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-card ${sc.dot}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <p className="text-sm font-semibold text-foreground">{signer.name}</p>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${sc.bg} ${sc.color}`}>
                    {sc.label}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">{signer.email}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{SIGNER_ROLE_LABELS[signer.role]} · Order {signer.order}</p>
                {signer.status !== "waiting" && (
                  <div className="mt-2 pt-2 border-t border-border space-y-0.5">
                    <p className="text-[10px] text-muted-foreground">{signer.statusAt}</p>
                    {signer.device && (
                      <div className="flex items-center gap-1">
                        <Monitor className="w-2.5 h-2.5 text-muted-foreground" />
                        <p className="text-[10px] text-muted-foreground">{signer.device}</p>
                      </div>
                    )}
                    {signer.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-2.5 h-2.5 text-muted-foreground" />
                        <p className="text-[10px] text-muted-foreground">{signer.location}</p>
                      </div>
                    )}
                    {signer.ip && (
                      <p className="text-[10px] text-muted-foreground font-mono">IP: {signer.ip}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
            {/* Connector */}
            {agreement.signingMode === "sequential" && i < agreement.signers.length - 1 && (
              <div className="absolute left-[22px] -bottom-3 w-px h-3 bg-indigo-200" />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Audit trail tab ─────────────────────────────────────────────────────────

function AuditTab({ agreement }: { agreement: ESignAgreement }) {
  const events = agreement.auditEvents;
  if (events.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground py-12">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
        <p className="text-sm">No audit events</p>
      </div>
    );
  }
  return (
    <div className="p-4">
      <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-3">
        {events.length} Events Recorded
      </p>
      <div className="space-y-0">
        {events.map((ev, i) => {
          const isSystem = ev.actor === "System";
          return (
            <div key={ev.id} className="flex gap-3 relative">
              <div className="flex flex-col items-center">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${
                  isSystem ? "bg-muted border border-border" : "bg-indigo-600"
                }`}>
                  {isSystem
                    ? <Clock className="w-3 h-3 text-muted-foreground" />
                    : <Check className="w-3 h-3 text-white" />
                  }
                </div>
                {i < events.length - 1 && (
                  <div className="w-px flex-1 bg-border my-1 min-h-4" />
                )}
              </div>
              <div className={`pb-4 flex-1 min-w-0 ${i === events.length - 1 ? "" : ""}`}>
                <p className="text-[12px] font-semibold text-foreground leading-snug">{ev.action}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{ev.actor} · {ev.time}</p>
                {(ev.ip || ev.device || ev.location) && (
                  <div className="mt-1 text-[10px] text-muted-foreground space-y-0.5">
                    {ev.device && <div className="flex items-center gap-1"><Monitor className="w-2.5 h-2.5" />{ev.device}</div>}
                    {ev.location && <div className="flex items-center gap-1"><MapPin className="w-2.5 h-2.5" />{ev.location}</div>}
                    {ev.ip && <span className="font-mono">IP: {ev.ip}</span>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Details tab ─────────────────────────────────────────────────────────────

function DetailsTab({ agreement }: { agreement: ESignAgreement }) {
  const [copied, setCopied] = useState(false);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const rows: { label: string; value: string; mono?: boolean }[] = [
    { label: "Agreement Type", value: agreement.type },
    { label: "Version",        value: `v${agreement.version}` },
    { label: "Status",         value: STATUS_CONFIG[agreement.status].label },
    { label: "Signing Mode",   value: agreement.signingMode.charAt(0).toUpperCase() + agreement.signingMode.slice(1) },
    { label: "Created",        value: agreement.createdAt },
    { label: "Sent",           value: agreement.sentAt },
    { label: "Expires",        value: agreement.expiresAt },
    { label: "Reminders",      value: agreement.reminderEvery },
    ...(agreement.completedAt ? [{ label: "Completed", value: agreement.completedAt }] : []),
  ];

  return (
    <div className="p-4 space-y-4">
      <div className="space-y-0 rounded-xl border border-border overflow-hidden">
        {rows.map(({ label, value }, i) => (
          <div key={label} className={`flex items-center px-3 py-2.5 ${i % 2 === 0 ? "bg-muted/30" : "bg-card"}`}>
            <span className="text-[11px] text-muted-foreground w-28 shrink-0">{label}</span>
            <span className={`text-[12px] font-semibold text-foreground ${value === "—" ? "text-muted-foreground font-normal" : ""}`}>
              {value}
            </span>
          </div>
        ))}
      </div>

      {agreement.tags.length > 0 && (
        <div>
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {agreement.tags.map(t => (
              <span key={t} className="text-[10px] font-semibold bg-muted text-muted-foreground px-2 py-0.5 rounded-full border border-border">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}

      {agreement.verificationId !== "—" && (
        <div>
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Verification</p>
          <div className="rounded-xl border border-border overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2.5 bg-muted/30 border-b border-border">
              <span className="text-[11px] text-muted-foreground w-28 shrink-0">Verification ID</span>
              <span className="text-[11px] font-mono font-bold text-foreground flex-1">{agreement.verificationId}</span>
              <button onClick={() => copy(agreement.verificationId)} className="text-muted-foreground hover:text-foreground transition-colors">
                {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
            <div className="px-3 py-2.5">
              <span className="text-[11px] text-muted-foreground w-28 shrink-0 inline-block">Hash</span>
              <span className="text-[10px] font-mono text-muted-foreground break-all">{agreement.documentHash}</span>
            </div>
          </div>
          <Link
            href={`/verify/${agreement.id}`}
            target="_blank"
            className="mt-2 flex items-center gap-1.5 text-[11px] text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
          >
            <ExternalLink className="w-3 h-3" /> Open verification page
          </Link>
        </div>
      )}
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
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 ${
        variant === "primary" ? "bg-indigo-600 text-white hover:bg-indigo-700"
        : variant === "danger" ? "border border-rose-200 text-rose-600 hover:bg-rose-50"
        : "border border-border text-foreground hover:bg-muted"
      }`}
    >
      {loading === id
        ? <Loader2 className="w-4 h-4 animate-spin" />
        : <Icon className="w-4 h-4" />}
      {label}
    </button>
  );
}

function ActionBar({ agreement }: { agreement: ESignAgreement }) {
  const [loading, setLoading] = useState<string | null>(null);

  const act = async (id: string) => {
    setLoading(id);
    await new Promise(r => setTimeout(r, 1000));
    setLoading(null);
  };

  const s = agreement.status;
  const isDraft      = s === "draft" || s === "prepared";
  const isActive     = s === "sent" || s === "opened" || s === "viewed" || s === "partially_signed";
  const isDone       = s === "completed" || s === "verified" || s === "archived";
  const isCancellable= isDraft || isActive;

  return (
    <div className="border-t border-border bg-card px-6 py-3 flex items-center gap-2.5 flex-wrap shrink-0">
      {isDraft && (
        <ActionButton id="send" icon={Send} label="Send for Signature" variant="primary" loading={loading} onAct={act} />
      )}
      {isActive && (
        <>
          <ActionButton id="remind" icon={Bell} label="Send Reminder" variant="primary" loading={loading} onAct={act} />
          <ActionButton id="replace" icon={RefreshCw} label="Replace Document" loading={loading} onAct={act} />
          <ActionButton id="cancel" icon={X} label="Cancel Request" variant="danger" loading={loading} onAct={act} />
        </>
      )}
      {isDone && (
        <>
          <ActionButton id="download" icon={Download} label="Download Signed PDF" variant="primary" loading={loading} onAct={act} />
          {s === "completed" && (
            <ActionButton id="verify" icon={ShieldCheck} label="Verify & Stamp" loading={loading} onAct={act} />
          )}
          {(s === "completed" || s === "verified") && (
            <ActionButton id="archive" icon={Archive} label="Archive" loading={loading} onAct={act} />
          )}
        </>
      )}
      {(s === "rejected" || s === "expired") && (
        <ActionButton id="resend" icon={Send} label="Send New Request" variant="primary" loading={loading} onAct={act} />
      )}
      {isCancellable && (
        <ActionButton id="preview" icon={Eye} label="Preview as Signer" loading={loading} onAct={act} />
      )}
      <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
        <FileText className="w-3.5 h-3.5" />
        <span>v{agreement.version}</span>
        <span className="opacity-50">·</span>
        <span>{agreement.signingMode}</span>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

const TABS = ["Signers", "Audit Trail", "Details"] as const;
type Tab = typeof TABS[number];

export default function AgreementWorkspace() {
  const params = useParams();
  const router = useRouter();
  const agreement = getAgreementById(params.id as string);
  const [tab, setTab] = useState<Tab>("Signers");

  if (!agreement) {
    return (
      <div className="flex items-center justify-center h-full text-center p-6">
        <div>
          <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
          <p className="text-sm font-semibold text-foreground mb-1">Agreement not found</p>
          <p className="text-xs text-muted-foreground mb-4">The ID <code className="font-mono">{params.id}</code> does not exist.</p>
          <button
            onClick={() => router.push("/esign")}
            className="text-sm font-semibold text-indigo-600 hover:underline"
          >
            ← Back to E-Sign Dashboard
          </button>
        </div>
      </div>
    );
  }

  const signed = agreement.signers.filter(s => s.status === "signed").length;
  const total  = agreement.signers.length;

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="border-b border-border bg-card px-5 py-3 flex items-center gap-3 shrink-0">
        <button
          onClick={() => router.push("/esign")}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-[14px] font-bold text-foreground truncate">{agreement.title}</h1>
            <StatusBadge status={agreement.status} />
          </div>
          <p className="text-[11px] text-muted-foreground">
            {agreement.type} · v{agreement.version} · {signed}/{total} signed · Expires {agreement.expiresAt}
          </p>
        </div>
        {/* Progress dots */}
        <div className="flex items-center gap-1 shrink-0">
          {agreement.signers.map(s => (
            <div
              key={s.id}
              title={`${s.name}: ${SIGNER_STATUS_CONFIG[s.status].label}`}
              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                s.status === "signed" ? "bg-emerald-500" : "bg-muted border border-border"
              }`}
            >
              {s.status === "signed" && <Check className="w-3 h-3 text-white" />}
            </div>
          ))}
        </div>
      </div>

      {/* Split view */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: PDF viewer */}
        <div className="flex-1 overflow-hidden border-r border-border">
          <PDFViewer agreement={agreement} />
        </div>

        {/* Right: panel */}
        <div className="w-[340px] shrink-0 flex flex-col h-full bg-card overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-border shrink-0">
            {TABS.map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-3 text-[12px] font-semibold transition-colors border-b-2 ${
                  tab === t
                    ? "border-indigo-600 text-indigo-700 bg-indigo-50/50"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto">
            {tab === "Signers"    && <SignersTab    agreement={agreement} />}
            {tab === "Audit Trail" && <AuditTab    agreement={agreement} />}
            {tab === "Details"    && <DetailsTab   agreement={agreement} />}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <ActionBar agreement={agreement} />
    </div>
  );
}
