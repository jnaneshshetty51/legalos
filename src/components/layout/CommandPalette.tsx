"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, CornerDownLeft, FileText, LayoutGrid, Sparkles, Shield, Folder, Settings, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CommandItem {
  kind: "Navigate" | "Contract";
  label: string;
  sub?: string;
  icon: LucideIcon;
  run: () => void;
}

const NAV_ITEMS: Array<{ label: string; icon: LucideIcon; href: string }> = [
  { label: "Dashboard", icon: LayoutGrid, href: "/" },
  { label: "Contracts", icon: FileText, href: "/contracts" },
  { label: "AI Assistant", icon: Sparkles, href: "/chat" },
  { label: "Compliance", icon: Shield, href: "/compliance" },
  { label: "Document Vault", icon: Folder, href: "/vault" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

// Mock contracts data for command palette
const MOCK_CONTRACTS = [
  { id: "C-2041", name: "Master Services Agreement", party: "TechNova Solutions Pvt Ltd" },
  { id: "C-2039", name: "Mutual Non-Disclosure Agreement", party: "BluePeak Logistics" },
  { id: "C-2036", name: "SaaS Subscription Agreement", party: "AstraVeda Healthcare" },
  { id: "C-2034", name: "Vendor Supply Agreement", party: "Kaveri Textiles" },
  { id: "C-2030", name: "Share Subscription Agreement", party: "Meridian Capital Advisors" },
  { id: "C-2028", name: "Employment Agreement", party: "Rohan Mehta — Sr. Engineer" },
  { id: "C-2025", name: "Founders' Agreement", party: "BrandMonk Technologies" },
  { id: "C-2019", name: "Commercial Lease Deed", party: "Indus Mobility (Landlord)" },
];

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Focus input when open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQ("");
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navItems: CommandItem[] = NAV_ITEMS.map((n) => ({
    kind: "Navigate",
    label: n.label,
    icon: n.icon,
    run: () => {
      router.push(n.href);
      onClose();
    },
  }));

  const contractItems: CommandItem[] = MOCK_CONTRACTS.map((c) => ({
    kind: "Contract",
    label: c.name,
    sub: c.party,
    icon: FileText,
    run: () => {
      router.push(`/contracts?id=${c.id}`);
      onClose();
    },
  }));

  const allItems = [...navItems, ...contractItems];

  const filteredItems = allItems.filter((item) => {
    const labelMatch = item.label.toLowerCase().includes(q.toLowerCase());
    const subMatch = item.sub?.toLowerCase().includes(q.toLowerCase()) ?? false;
    return labelMatch || subMatch;
  });

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-start pt-[14vh] z-50 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] mx-4 bg-card border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200"
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
          <Search size={18} className="text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search contracts, pages, actions…"
            className="flex-1 bg-transparent border-none outline-none text-foreground text-sm placeholder-muted-foreground focus:ring-0"
          />
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-border bg-muted text-[10px] font-medium font-mono text-muted-foreground">
            esc
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-[340px] overflow-y-auto p-2 space-y-0.5">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground text-sm">
              No results for &ldquo;{q}&rdquo;
            </div>
          ) : (
            filteredItems.slice(0, 7).map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={item.run}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent transition-all text-left group focus:outline-none focus:bg-accent"
                >
                  <Icon size={16} className="text-muted-foreground shrink-0 group-hover:text-foreground" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">{item.label}</div>
                    {item.sub && <div className="text-xs text-muted-foreground truncate">{item.sub}</div>}
                  </div>
                  <span className="text-[10px] font-semibold text-muted-foreground bg-muted border border-border px-2 py-0.5 rounded uppercase tracking-wider shrink-0">
                    {item.kind}
                  </span>
                  <CornerDownLeft size={13} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
