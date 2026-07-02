"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, FileText, Plus, Trash2,
  Check, ChevronDown, Mail, Users, GitBranch,
  Send, Loader2,
} from "lucide-react";
import { type SignerRole, type SigningMode, SIGNER_ROLE_LABELS } from "@/lib/esign-data";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SignerDraft {
  id: string;
  name: string;
  email: string;
  role: SignerRole;
  order: number;
  message: string;
}

interface WizardState {
  documentId: string;
  documentName: string;
  documentType: string;
  signers: SignerDraft[];
  signingMode: SigningMode;
  expiresInDays: number;
  reminderEvery: string;
  subject: string;
  message: string;
}

// ─── Source documents ─────────────────────────────────────────────────────────

const SOURCE_DOCS = [
  { id: "d1", name: "Employment Agreement",          type: "Employment", version: 4, pages: 8  },
  { id: "d2", name: "Master Services Agreement",     type: "MSA",        version: 3, pages: 12 },
  { id: "d3", name: "Non-Disclosure Agreement",      type: "NDA",        version: 2, pages: 4  },
  { id: "d4", name: "SaaS Subscription Agreement",   type: "Subscription",version: 2, pages: 10 },
  { id: "d5", name: "Vendor Supply Agreement",       type: "Vendor",     version: 1, pages: 7  },
  { id: "d6", name: "Consulting Agreement",          type: "Consulting", version: 1, pages: 6  },
];

const SIGNING_MODES: { value: SigningMode; label: string; desc: string; icon: React.ElementType }[] = [
  { value: "sequential", label: "Sequential", desc: "Signers receive the document one after another in order.",     icon: ArrowRight },
  { value: "parallel",   label: "Parallel",   desc: "All signers receive the document simultaneously.",             icon: Users },
  { value: "custom",     label: "Custom",     desc: "Build a custom signing workflow with conditional routing.",    icon: GitBranch },
];

const EXPIRY_OPTIONS = [
  { value: 7,  label: "7 days" },
  { value: 14, label: "14 days" },
  { value: 30, label: "30 days" },
  { value: 60, label: "60 days" },
];

const REMINDER_OPTIONS = [
  "Every day",
  "Every 3 days",
  "Every week",
  "No reminders",
];

// ─── Step components ──────────────────────────────────────────────────────────

function Step1({ state, setState }: { state: WizardState; setState: (s: WizardState) => void }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-foreground mb-1">Select Document</h2>
      <p className="text-sm text-muted-foreground mb-6">Choose the contract you want to send for signature.</p>
      <div className="grid grid-cols-2 gap-3">
        {SOURCE_DOCS.map(doc => (
          <button
            key={doc.id}
            onClick={() => setState({ ...state, documentId: doc.id, documentName: doc.name, documentType: doc.type, subject: `Please sign: ${doc.name}` })}
            className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
              state.documentId === doc.id
                ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/20"
                : "border-border bg-card hover:border-indigo-300 hover:bg-muted/50"
            }`}
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${state.documentId === doc.id ? "bg-indigo-600" : "bg-muted"}`}>
              <FileText className={`w-4 h-4 ${state.documentId === doc.id ? "text-white" : "text-muted-foreground"}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{doc.name}</p>
              <p className="text-xs text-muted-foreground">{doc.type} · v{doc.version} · {doc.pages} pages</p>
            </div>
            {state.documentId === doc.id && (
              <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </button>
        ))}
      </div>
      <div className="mt-4 border-2 border-dashed border-border rounded-xl p-5 text-center text-muted-foreground hover:border-indigo-300 hover:bg-muted/30 transition-colors cursor-pointer">
        <Plus className="w-5 h-5 mx-auto mb-1.5" />
        <p className="text-sm font-medium">Upload a new document</p>
        <p className="text-xs mt-0.5">PDF, DOCX — up to 50 MB</p>
      </div>
    </div>
  );
}

function Step2({ state, setState }: { state: WizardState; setState: (s: WizardState) => void }) {
  const addSigner = () => {
    const newSigner: SignerDraft = {
      id: `signer-${Date.now()}`,
      name: "",
      email: "",
      role: "client",
      order: state.signers.length + 1,
      message: "",
    };
    setState({ ...state, signers: [...state.signers, newSigner] });
  };

  const updateSigner = (id: string, field: keyof SignerDraft, value: string | number) => {
    setState({
      ...state,
      signers: state.signers.map(s => s.id === id ? { ...s, [field]: value } : s),
    });
  };

  const removeSigner = (id: string) => {
    setState({ ...state, signers: state.signers.filter(s => s.id !== id) });
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-foreground mb-1">Add Signatories</h2>
      <p className="text-sm text-muted-foreground mb-6">Add everyone who needs to sign this document.</p>

      <div className="space-y-3 mb-4">
        {state.signers.map((signer, idx) => (
          <div key={signer.id} className="border border-border rounded-xl p-4 bg-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
                  {idx + 1}
                </div>
                <span className="text-xs font-semibold text-foreground">Signer {idx + 1}</span>
              </div>
              {state.signers.length > 1 && (
                <button onClick={() => removeSigner(signer.id)} className="text-muted-foreground hover:text-red-500 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="Rahul Sharma"
                  value={signer.name}
                  onChange={e => updateSigner(signer.id, "name", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all placeholder:text-muted-foreground"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="rahul@example.com"
                  value={signer.email}
                  onChange={e => updateSigner(signer.id, "email", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all placeholder:text-muted-foreground"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Role</label>
                <div className="relative">
                  <select
                    value={signer.role}
                    onChange={e => updateSigner(signer.id, "role", e.target.value as SignerRole)}
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all appearance-none"
                  >
                    {(Object.keys(SIGNER_ROLE_LABELS) as SignerRole[]).map(r => (
                      <option key={r} value={r}>{SIGNER_ROLE_LABELS[r]}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Signing Order</label>
                <input
                  type="number"
                  min={1}
                  value={signer.order}
                  onChange={e => updateSigner(signer.id, "order", parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={addSigner}
        className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-indigo-200 text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50 rounded-xl py-3 text-sm font-semibold transition-colors"
      >
        <Plus className="w-4 h-4" /> Add Another Signer
      </button>
    </div>
  );
}

function Step3({ state, setState }: { state: WizardState; setState: (s: WizardState) => void }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-foreground mb-1">Signing Order</h2>
      <p className="text-sm text-muted-foreground mb-6">Choose how signers receive and sign the document.</p>

      <div className="grid grid-cols-3 gap-3 mb-8">
        {SIGNING_MODES.map(({ value, label, desc, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setState({ ...state, signingMode: value })}
            className={`flex flex-col items-start gap-2 p-4 rounded-xl border text-left transition-all ${
              state.signingMode === value
                ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/20"
                : "border-border bg-card hover:border-indigo-300"
            }`}
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${state.signingMode === value ? "bg-indigo-600" : "bg-muted"}`}>
              <Icon className={`w-4 h-4 ${state.signingMode === value ? "text-white" : "text-muted-foreground"}`} />
            </div>
            <p className="text-sm font-bold text-foreground">{label}</p>
            <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
            {state.signingMode === value && (
              <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center self-end mt-auto">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Visual flow */}
      <div className="border border-border rounded-xl p-5 bg-muted/30">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4">Signing flow preview</p>
        {state.signingMode === "sequential" ? (
          <div className="flex flex-col items-start gap-0">
            {[...state.signers].sort((a, b) => a.order - b.order).map((s, i) => (
              <div key={s.id} className="flex flex-col items-start">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-indigo-100 border-2 border-indigo-300 flex items-center justify-center text-[10px] font-bold text-indigo-700 shrink-0">
                    {i + 1}
                  </div>
                  <span className="text-sm font-medium text-foreground">{s.name || `Signer ${i + 1}`}</span>
                  <span className="text-[10px] text-muted-foreground">{s.email}</span>
                </div>
                {i < state.signers.length - 1 && (
                  <div className="w-px h-6 bg-indigo-200 ml-3.5" />
                )}
              </div>
            ))}
          </div>
        ) : state.signingMode === "parallel" ? (
          <div className="flex items-center gap-3 flex-wrap">
            {state.signers.map((s, i) => (
              <div key={s.id} className="flex flex-col items-center gap-1">
                <div className="w-9 h-9 rounded-full bg-emerald-100 border-2 border-emerald-300 flex items-center justify-center text-[11px] font-bold text-emerald-700">
                  {i + 1}
                </div>
                <span className="text-[11px] text-foreground font-medium text-center max-w-16 truncate">{s.name || `Signer ${i+1}`}</span>
              </div>
            ))}
            <div className="text-xs text-muted-foreground ml-2">← All sign independently</div>
          </div>
        ) : (
          <div className="space-y-2">
            {[...state.signers].sort((a, b) => a.order - b.order).map((s, i) => (
              <div key={s.id} className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2">
                <div className="w-5 h-5 rounded bg-violet-100 text-violet-700 text-[10px] font-bold flex items-center justify-center">{s.order}</div>
                <span className="text-sm text-foreground">{s.name || `Signer ${i + 1}`}</span>
                <span className="text-[10px] text-muted-foreground ml-auto capitalize">{s.role}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Step4({ state, setState }: { state: WizardState; setState: (s: WizardState) => void }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-foreground mb-1">Configure Request</h2>
      <p className="text-sm text-muted-foreground mb-6">Set expiry, reminders, and a message for signers.</p>

      <div className="space-y-5">
        {/* Expiry */}
        <div>
          <label className="text-sm font-semibold text-foreground block mb-2">Expiration</label>
          <div className="grid grid-cols-4 gap-2">
            {EXPIRY_OPTIONS.map(o => (
              <button
                key={o.value}
                onClick={() => setState({ ...state, expiresInDays: o.value })}
                className={`py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                  state.expiresInDays === o.value
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-border text-muted-foreground hover:border-indigo-300 hover:text-foreground"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* Reminder */}
        <div>
          <label className="text-sm font-semibold text-foreground block mb-2">Automatic Reminders</label>
          <div className="relative">
            <select
              value={state.reminderEvery}
              onChange={e => setState({ ...state, reminderEvery: e.target.value })}
              className="w-full px-3 py-2.5 text-sm border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all appearance-none"
            >
              {REMINDER_OPTIONS.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Email subject */}
        <div>
          <label className="text-sm font-semibold text-foreground block mb-2">Email Subject</label>
          <input
            type="text"
            value={state.subject}
            onChange={e => setState({ ...state, subject: e.target.value })}
            className="w-full px-3 py-2.5 text-sm border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
          />
        </div>

        {/* Message */}
        <div>
          <label className="text-sm font-semibold text-foreground block mb-2">
            Message to Signers <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <textarea
            rows={3}
            placeholder="Please review and sign the attached document at your earliest convenience."
            value={state.message}
            onChange={e => setState({ ...state, message: e.target.value })}
            className="w-full px-3 py-2.5 text-sm border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all resize-none placeholder:text-muted-foreground"
          />
        </div>

        {/* Email preview */}
        <div className="border border-border rounded-xl overflow-hidden">
          <div className="bg-muted px-4 py-2 border-b border-border flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground">Email Preview</span>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">LegalOS — Agreement Signature Request</p>
                <p className="text-xs text-muted-foreground">from: esign@legalos.in</p>
              </div>
            </div>
            <p className="text-sm text-foreground mb-2">
              Hello, <span className="font-semibold">{state.signers[0]?.name || "Signer"}</span>,
            </p>
            <p className="text-sm text-muted-foreground mb-3">
              <strong>BrandMonk Technologies</strong> has requested your signature on the following document.
            </p>
            <div className="bg-muted rounded-lg p-3 mb-3">
              <p className="text-xs font-semibold text-foreground">{state.documentName || "Document"}</p>
              <p className="text-xs text-muted-foreground">Expires in {state.expiresInDays} days</p>
            </div>
            {state.message && (
              <p className="text-xs text-muted-foreground italic mb-3">&ldquo;{state.message}&rdquo;</p>
            )}
            <button className="bg-indigo-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl w-full">
              Review &amp; Sign Document →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step5({ state, onSend, sending }: { state: WizardState; onSend: () => void; sending: boolean }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-foreground mb-1">Review &amp; Send</h2>
      <p className="text-sm text-muted-foreground mb-6">Confirm all details before sending.</p>

      <div className="space-y-4 mb-8">
        {/* Document */}
        <div className="border border-border rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{state.documentName}</p>
              <p className="text-xs text-muted-foreground">{state.documentType} · Expires in {state.expiresInDays} days · {state.reminderEvery}</p>
            </div>
          </div>
        </div>

        {/* Signers summary */}
        <div className="border border-border rounded-xl p-4">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
            {state.signers.length} Signer{state.signers.length !== 1 ? "s" : ""} · {state.signingMode.charAt(0).toUpperCase() + state.signingMode.slice(1)}
          </p>
          <div className="space-y-2">
            {state.signers.map((s, i) => (
              <div key={s.id} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-[11px] font-bold text-indigo-700 shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{s.name || "—"}</p>
                  <p className="text-xs text-muted-foreground">{s.email || "—"}</p>
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground capitalize">{SIGNER_ROLE_LABELS[s.role]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={onSend}
        disabled={sending}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold py-4 rounded-xl transition-colors text-sm"
      >
        {sending ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
        ) : (
          <><Send className="w-4 h-4" /> Send for Signature</>
        )}
      </button>
    </div>
  );
}

// ─── Wizard page ──────────────────────────────────────────────────────────────

const STEPS = ["Select Document", "Add Signers", "Signing Order", "Configure", "Review & Send"];

const DEFAULT_STATE: WizardState = {
  documentId: "",
  documentName: "",
  documentType: "",
  signers: [
    { id: "signer-default", name: "", email: "", role: "client", order: 1, message: "" },
  ],
  signingMode: "sequential",
  expiresInDays: 14,
  reminderEvery: "Every 3 days",
  subject: "",
  message: "",
};

export default function NewSignatureRequest() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [state, setState] = useState<WizardState>(DEFAULT_STATE);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const canNext = () => {
    if (step === 1) return state.documentId !== "";
    if (step === 2) return state.signers.length > 0 && state.signers.every(s => s.name && s.email);
    return true;
  };

  const handleSend = async () => {
    setSending(true);
    await new Promise(r => setTimeout(r, 1800));
    setSending(false);
    setDone(true);
  };

  if (done) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
            <Check className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Signature Request Sent!</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Invitations have been sent to {state.signers.length} signer{state.signers.length !== 1 ? "s" : ""}. You&apos;ll be notified as each person signs.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => router.push("/esign")}
              className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-muted transition-colors"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => { setDone(false); setStep(1); setState(DEFAULT_STATE); }}
              className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors"
            >
              New Request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-border px-6 py-4 flex items-center gap-4 shrink-0 bg-card">
        <button
          onClick={() => step > 1 ? setStep(step - 1) : router.push("/esign")}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-sm font-bold text-foreground">New Signature Request</h1>
          <p className="text-xs text-muted-foreground">Step {step} of {STEPS.length}</p>
        </div>
        {/* Progress bar */}
        <div className="flex-1 mx-6">
          <div className="flex items-center gap-2">
            {STEPS.map((label, i) => (
              <div key={label} className="flex items-center gap-2 flex-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-all ${
                  i + 1 < step  ? "bg-emerald-500 text-white"
                  : i + 1 === step ? "bg-indigo-600 text-white"
                  : "bg-muted text-muted-foreground"
                }`}>
                  {i + 1 < step ? <Check className="w-3 h-3" /> : i + 1}
                </div>
                <span className={`text-[11px] font-medium hidden lg:block whitespace-nowrap ${i + 1 === step ? "text-foreground" : "text-muted-foreground"}`}>
                  {label}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={`h-px flex-1 ${i + 1 < step ? "bg-emerald-500" : "bg-border"}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-8">
          {step === 1 && <Step1 state={state} setState={setState} />}
          {step === 2 && <Step2 state={state} setState={setState} />}
          {step === 3 && <Step3 state={state} setState={setState} />}
          {step === 4 && <Step4 state={state} setState={setState} />}
          {step === 5 && <Step5 state={state} onSend={handleSend} sending={sending} />}
        </div>
      </div>

      {/* Footer nav */}
      {step < 5 && (
        <div className="border-t border-border px-8 py-4 flex items-center justify-between shrink-0 bg-card">
          <button
            onClick={() => step > 1 && setStep(step - 1)}
            disabled={step === 1}
            className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <button
            onClick={() => canNext() && setStep(step + 1)}
            disabled={!canNext()}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-bold px-6 py-2.5 rounded-xl transition-colors"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
