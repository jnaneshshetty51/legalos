"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { FileText, Check, ChevronRight, ChevronLeft, Shield, AlertCircle, Loader2, PenLine } from "lucide-react";

// ─── Mock data (token → agreement stub) ──────────────────────────────────────

const MOCK_TOKEN_DATA: Record<string, {
  signerName: string;
  signerEmail: string;
  agreementTitle: string;
  agreementType: string;
  senderName: string;
  senderCompany: string;
  message: string;
  pages: number;
  expiresAt: string;
}> = {
  "tok_001_rohan": {
    signerName: "Rohan Mehta",
    signerEmail: "rohan@brandmonk.in",
    agreementTitle: "Employment Agreement",
    agreementType: "Employment",
    senderName: "Jnanesh Shetty",
    senderCompany: "BrandMonk Technologies Pvt. Ltd.",
    message: "Please review and sign your employment agreement.",
    pages: 8,
    expiresAt: "Jul 13, 2026",
  },
  "tok_004_dhruv": {
    signerName: "Dhruv Kapoor",
    signerEmail: "dhruv@meridiancapital.in",
    agreementTitle: "Share Subscription Agreement",
    agreementType: "SSA",
    senderName: "Jnanesh Shetty",
    senderCompany: "BrandMonk Technologies Pvt. Ltd.",
    message: "Please review and sign the SSA at your earliest convenience. This is time-sensitive.",
    pages: 14,
    expiresAt: "Jul 12, 2026",
  },
};

const DEFAULT_DATA = {
  signerName: "Invited Signer",
  signerEmail: "signer@example.com",
  agreementTitle: "Confidential Agreement",
  agreementType: "Agreement",
  senderName: "BrandMonk Team",
  senderCompany: "BrandMonk Technologies Pvt. Ltd.",
  message: "Please review and sign this document.",
  pages: 6,
  expiresAt: "Jul 31, 2026",
};

type Screen = "welcome" | "review" | "sign" | "done";

const MOCK_PARAGRAPHS = [
  'This Agreement is entered into as of the date last signed below between BrandMonk Technologies Private Limited, a company incorporated under the Companies Act, 2013, and the Signatory identified on the signature page (hereinafter referred to as the "Party").',
  "WHEREAS, the Company desires to engage the Party for the purpose set forth herein, and the Party desires to accept such engagement, on the terms and conditions set forth in this Agreement;",
  "NOW, THEREFORE, in consideration of the mutual covenants and promises made by the Parties herein and other good and valuable consideration, the receipt and sufficiency of which are hereby acknowledged, the Parties agree as follows:",
  '1. DEFINITIONS. As used in this Agreement, the term "Confidential Information" means any and all information and data disclosed by either Party to the other Party, including but not limited to technical data, trade secrets, know-how, research, product plans, services, customers, markets, software, developments, inventions, processes, formulas, technology, designs, drawings, engineering, hardware configuration, marketing, finances, or other business information.',
  "2. TERM. This Agreement shall commence on the Effective Date and shall continue for a period of twelve (12) calendar months unless earlier terminated in accordance with this Agreement.",
  "3. OBLIGATIONS. Each Party agrees to perform the obligations set forth herein. The Parties shall cooperate in good faith to ensure timely completion of all obligations.",
  "4. CONFIDENTIALITY. Each Party agrees to keep confidential all Confidential Information received from the other Party and to not disclose such information to third parties without prior written consent.",
  "5. GOVERNING LAW. This Agreement shall be governed by and construed in accordance with the laws of India, and any disputes arising hereunder shall be subject to the exclusive jurisdiction of the courts in Bengaluru, Karnataka.",
];

export default function SignerPortal() {
  const params = useParams();
  const data = MOCK_TOKEN_DATA[params.token as string] ?? DEFAULT_DATA;

  const [screen, setScreen] = useState<Screen>("welcome");
  const [agreed, setAgreed] = useState(false);
  const [signature, setSignature] = useState("");
  const [signing, setSigning] = useState(false);
  const [page, setPage] = useState(1);
  const totalPages = data.pages;

  const handleSign = async () => {
    if (!signature.trim()) return;
    setSigning(true);
    await new Promise(r => setTimeout(r, 1600));
    setSigning(false);
    setScreen("done");
  };

  // ── Done screen ──────────────────────────────────────────────────────────────
  if (screen === "done") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-indigo-100 p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
            <Check className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">You&apos;re all set!</h1>
          <p className="text-gray-500 text-sm mb-6">
            Your signature on <strong>{data.agreementTitle}</strong> has been recorded. A signed copy will be emailed to <strong>{data.signerEmail}</strong> once all parties have signed.
          </p>
          <div className="bg-emerald-50 rounded-xl border border-emerald-200 px-5 py-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-emerald-600" />
              <p className="text-xs font-bold text-emerald-700">Legally Binding</p>
            </div>
            <p className="text-xs text-emerald-600">
              Your signature has been digitally timestamped and recorded in the audit trail. This document is now legally binding under the Indian Information Technology Act, 2000.
            </p>
          </div>
          <p className="text-[11px] text-gray-400">
            Powered by <strong>LegalOS</strong> · Secure e-signature technology
          </p>
        </div>
      </div>
    );
  }

  // ── Welcome screen ──────────────────────────────────────────────────────────
  if (screen === "welcome") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          {/* Brand */}
          <div className="text-center mb-8">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center mx-auto mb-3">
              <PenLine className="w-5 h-5 text-white" />
            </div>
            <p className="text-sm text-indigo-600 font-bold">LegalOS</p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Header band */}
            <div className="bg-indigo-600 px-8 py-6 text-white">
              <p className="text-xs font-semibold text-indigo-200 mb-1">You have a document to sign</p>
              <h1 className="text-xl font-bold mb-1">{data.agreementTitle}</h1>
              <p className="text-sm text-indigo-200">from {data.senderName} · {data.senderCompany}</p>
            </div>

            <div className="p-8">
              <p className="text-sm text-gray-500 mb-6">
                Hello <strong>{data.signerName}</strong>,
              </p>

              {data.message && (
                <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 mb-6">
                  <p className="text-sm text-gray-700 italic">&ldquo;{data.message}&rdquo;</p>
                </div>
              )}

              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>{data.agreementTitle} · {data.agreementType} · {data.pages} pages</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Expires <strong>{data.expiresAt}</strong></span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Secured by LegalOS · Legally binding under IT Act 2000</span>
                </div>
              </div>

              <button
                onClick={() => setScreen("review")}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-colors"
              >
                Review Document <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            Don&apos;t recognize this request? Ignore this page — your inbox will have more details.
          </p>
        </div>
      </div>
    );
  }

  // ── Review screen ──────────────────────────────────────────────────────────
  if (screen === "review") {
    return (
      <div className="min-h-screen bg-[#525659] flex flex-col">
        {/* Top bar */}
        <div className="bg-[#3d4043] px-5 py-3 flex items-center gap-4 border-b border-[#2a2d30]">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <PenLine className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-white text-sm font-semibold">{data.agreementTitle}</p>
            <p className="text-white/50 text-xs">Page {page} of {totalPages}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-7 h-7 flex items-center justify-center text-white/60 hover:text-white disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-white/60 text-xs w-10 text-center">{page}/{totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="w-7 h-7 flex items-center justify-center text-white/60 hover:text-white disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Document */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-[680px] mx-auto bg-white shadow-2xl p-12">
            <div className="text-center mb-8 pb-8 border-b border-gray-200">
              <h2 className="font-legal text-xl font-bold text-gray-900 mb-1">{data.agreementTitle}</h2>
              <p className="font-legal text-sm text-gray-500">{data.agreementType} Agreement · {data.senderCompany}</p>
            </div>
            <div className="space-y-5">
              {MOCK_PARAGRAPHS.map((para, i) => (
                <p key={i} className="font-legal text-[13px] leading-7 text-gray-700">{para}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Consent bar */}
        <div className="bg-white border-t border-gray-200 px-6 py-4">
          <div className="max-w-[680px] mx-auto">
            <label className="flex items-start gap-3 cursor-pointer mb-4">
              <div
                onClick={() => setAgreed(a => !a)}
                className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  agreed ? "bg-indigo-600 border-indigo-600" : "border-gray-300"
                }`}
              >
                {agreed && <Check className="w-3 h-3 text-white" />}
              </div>
              <p className="text-sm text-gray-600">
                I have read, understood, and agree to the terms and conditions in this document. I consent to use electronic signatures.
              </p>
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setScreen("welcome")}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={() => setScreen("sign")}
                disabled={!agreed}
                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold py-3 rounded-xl transition-colors"
              >
                Continue to Sign <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Sign screen ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center mx-auto mb-3">
            <PenLine className="w-5 h-5 text-white" />
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-1">Add your signature</h2>
          <p className="text-sm text-gray-500 mb-6">Type your full legal name as it appears on official documents.</p>

          <div className="mb-5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Full Name</label>
            <input
              type="text"
              placeholder={data.signerName}
              value={signature}
              onChange={e => setSignature(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
            />
          </div>

          {signature && (
            <div className="mb-6 border border-indigo-100 rounded-xl p-5 bg-indigo-50/50">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-2">Signature Preview</p>
              <p className="text-3xl text-indigo-700" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic" }}>
                {signature}
              </p>
              <p className="text-[10px] text-indigo-400 mt-2">LegalOS · {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} · Secure digital signature</p>
            </div>
          )}

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-5">
            <p className="text-xs text-amber-700">
              By clicking <strong>Sign Document</strong>, you confirm this is your legally binding electronic signature under the Indian Information Technology Act, 2000.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setScreen("review")}
              className="flex items-center gap-1.5 px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={handleSign}
              disabled={!signature.trim() || signing}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold py-3 rounded-xl transition-colors"
            >
              {signing ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Signing...</>
              ) : (
                <><PenLine className="w-4 h-4" /> Sign Document</>
              )}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Powered by LegalOS · End-to-end encrypted
        </p>
      </div>
    </div>
  );
}
