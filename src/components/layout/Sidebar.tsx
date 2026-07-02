"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid, Sparkles, FileText, Folder, Shield,
  Building2, Users, Plus, Zap, ChevronDown, ArrowRight,
  Scale, Wand2, PenLine,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutGrid },
  { label: "AI Assistant", href: "/chat", icon: Sparkles, badge: "Beta" },
  { label: "Contracts", href: "/contracts", icon: FileText },
  { label: "E-Signature", href: "/esign", icon: PenLine },
  { label: "Documents", href: "/vault", icon: Folder },
  { label: "Compliance", href: "/compliance", icon: Shield },
  { label: "Legal Research", href: "/research", icon: Scale, badge: "New" },
  { label: "Policy Generator", href: "/policies", icon: Wand2, badge: "New" },
  { label: "Company", href: "/settings/company", icon: Building2 },
  { label: "Team", href: "/settings/team", icon: Users },
];

const BOOKMARKS = [
  "Employment Agreement",
  "NDA – Standard",
  "Vendor Agreement",
  "Privacy Policy",
];

export function Sidebar() {
  const pathname = usePathname();
  const active = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <aside className="w-[220px] h-screen sticky top-0 shrink-0 flex flex-col border-r border-border bg-card overflow-y-auto">

      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-border shrink-0">
        <div className="w-8 h-8 rounded-xl bg-[#6C47FF] flex items-center justify-center shrink-0 shadow-sm">
          <FileText className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-[15px] tracking-tight text-foreground">LegalOS</span>
      </div>

      {/* Workspace selector */}
      <button className="flex items-center gap-2.5 px-4 py-3 hover:bg-muted transition-colors border-b border-border text-left w-full shrink-0">
        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-[11px] shrink-0">
          B
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold text-foreground truncate leading-tight">BrandMonk Tech Pvt. Ltd.</p>
          <p className="text-[10px] text-muted-foreground leading-none mt-0.5">Workspace</p>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
      </button>

      {/* Navigation */}
      <nav className="px-2 pt-3 pb-2 space-y-0.5 shrink-0">
        {NAV.map((item) => {
          const Icon = item.icon;
          const on = active(item.href);
          return (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "flex items-center gap-2.5 px-3 py-[7px] rounded-lg text-[13px] transition-colors cursor-pointer",
                on
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}>
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-violet-500/15 text-violet-600 border border-violet-500/20">
                    {item.badge}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bookmarks */}
      <div className="px-4 py-3 border-t border-border shrink-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Bookmarks
          </span>
          <button className="text-muted-foreground hover:text-foreground transition-colors">
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-0.5">
          {BOOKMARKS.map((b) => (
            <div
              key={b}
              className="flex items-center gap-2 py-[5px] cursor-pointer text-muted-foreground hover:text-foreground group transition-colors"
            >
              <div className="w-1.5 h-1.5 rounded-sm bg-border group-hover:bg-primary/50 shrink-0 transition-colors" />
              <span className="text-xs truncate">{b}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1" />

      {/* Upgrade to Pro */}
      <div className="p-3 shrink-0">
        <div className="rounded-xl bg-gradient-to-br from-[#6C47FF] to-[#9B6DFF] p-4 text-white">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Zap className="w-3.5 h-3.5 text-yellow-300" />
            </div>
            <span className="text-sm font-bold">Upgrade to Pro</span>
          </div>
          <p className="text-[11px] opacity-75 mb-3 leading-relaxed">
            Unlock advanced AI features, custom templates and more.
          </p>
          <button className="w-full bg-white text-[#6C47FF] text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-white/95 transition-colors">
            Upgrade Now <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
