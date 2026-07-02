"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import {
  ShieldCheck, FileText, Users, Clock, Check, Copy,
  ExternalLink, AlertCircle, PenLine,
} from "lucide-react";
import { getAgreementById, SIGNER_ROLE_LABELS, SIGNER_STATUS_CONFIG } from "@/lib/esign-data";

export default function VerifyPage() {
  const params = useParams();
  const agreement = getAgreementById(params.id as string);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  const isValid = agreement &&
    (agreement.status === "completed" || agreement.status === "verified" || agreement.status === "archived") &&
    agreement.verificationId !== "—";

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <PenLine className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">LegalOS</p>
            <p className="text-[11px] text-gray-500">Document Verification Portal</p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-10">

        {/* Not found */}
        {!agreement && (
          <div className="text-center py-20">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-gray-900 mb-2">Document Not Found</h1>
            <p className="text-gray-500">The document ID <code className="font-mono bg-gray-100 px-2 py-0.5 rounded">{params.id}</code> could not be found in our records.</p>
          </div>
        )}

        {/* Invalid / not completed */}
        {agreement && !isValid && (
          <div className="text-center py-20">
            <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-gray-900 mb-2">Document Not Verified</h1>
            <p className="text-gray-500">
              This document (<strong>{agreement.title}</strong>) has not been completed yet. Verification is only available for fully signed documents.
            </p>
          </div>
        )}

        {/* Valid verification */}
        {agreement && isValid && (
          <div className="space-y-6">
            {/* Hero badge */}
            <div className={`rounded-2xl p-8 text-center ${
              agreement.status === "verified"
                ? "bg-gradient-to-b from-teal-50 to-emerald-50 border border-teal-200"
                : "bg-gradient-to-b from-emerald-50 to-green-50 border border-emerald-200"
            }`}>
              <div className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-200">
                <ShieldCheck className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Document Verified</h1>
              <p className="text-gray-600 text-sm max-w-sm mx-auto">
                This document has been digitally signed by all required parties and is legally binding under the Indian IT Act, 2000.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 bg-white border border-emerald-200 rounded-full px-4 py-2 text-sm font-bold text-emerald-700 shadow-sm">
                <Check className="w-4 h-4" />
                {agreement.status === "verified" ? "Stamp Verified" : "All Parties Signed"}
              </div>
            </div>

            {/* Document summary */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">{agreement.title}</h2>
                  <p className="text-xs text-gray-500">{agreement.type} · v{agreement.version}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 divide-x divide-gray-100">
                {[
                  { label: "Created",   value: agreement.createdAt },
                  { label: "Completed", value: agreement.completedAt ?? agreement.sentAt },
                  { label: "Signers",   value: `${agreement.signers.length} parties` },
                  { label: "Mode",      value: agreement.signingMode.charAt(0).toUpperCase() + agreement.signingMode.slice(1) },
                ].map(({ label, value }) => (
                  <div key={label} className="px-6 py-4">
                    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                    <p className="text-sm font-semibold text-gray-800">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Signatories */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                <h3 className="text-sm font-bold text-gray-900">Signatories</h3>
              </div>
              <div className="divide-y divide-gray-50">
                {agreement.signers.map(signer => {
                  const sc = SIGNER_STATUS_CONFIG[signer.status];
                  const initials = signer.name.split(" ").map(w => w[0]).slice(0, 2).join("");
                  return (
                    <div key={signer.id} className="px-6 py-4 flex items-center gap-4">
                      <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-[12px] font-bold text-indigo-700 shrink-0">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800">{signer.name}</p>
                        <p className="text-xs text-gray-500">{signer.email} · {SIGNER_ROLE_LABELS[signer.role]}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${sc.bg} ${sc.color}`}>
                          {sc.label}
                        </span>
                        {signer.statusAt !== "—" && (
                          <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1 justify-end">
                            <Clock className="w-2.5 h-2.5" /> {signer.statusAt}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Certificate */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-500" />
                <h3 className="text-sm font-bold text-gray-900">Verification Certificate</h3>
              </div>
              <div className="p-6 space-y-4">
                {[
                  { key: "id",   label: "Verification ID",  value: agreement.verificationId, mono: true },
                  { key: "hash", label: "Document Hash",    value: agreement.documentHash,   mono: true },
                ].map(({ key, label, value, mono }) => (
                  <div key={key}>
                    <p className="text-xs text-gray-400 mb-1">{label}</p>
                    <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-200">
                      <span className={`flex-1 text-[12px] ${mono ? "font-mono" : "font-semibold"} text-gray-700 break-all`}>
                        {value}
                      </span>
                      <button
                        onClick={() => copy(value, key)}
                        className="text-gray-400 hover:text-gray-600 transition-colors shrink-0"
                      >
                        {copied === key
                          ? <Check className="w-3.5 h-3.5 text-emerald-500" />
                          : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}

                <div className="pt-2">
                  <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
                    <p className="text-xs font-bold text-indigo-700 mb-1">Legal Notice</p>
                    <p className="text-xs text-indigo-600 leading-relaxed">
                      This document was electronically signed using LegalOS, a trusted digital signature platform. All signatures recorded here are legally valid under the Information Technology Act, 2000 (India) and the Indian Evidence Act. The document hash serves as cryptographic proof of document integrity.
                    </p>
                  </div>
                </div>

                <a
                  href={`/esign/${agreement.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> View in LegalOS Dashboard
                </a>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 bg-white mt-12 px-6 py-6">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center">
              <PenLine className="w-3 h-3 text-white" />
            </div>
            <span className="text-xs font-bold text-gray-700">LegalOS</span>
          </div>
          <p className="text-xs text-gray-400">Secure · Tamper-evident · Legally binding in India</p>
        </div>
      </div>
    </div>
  );
}
