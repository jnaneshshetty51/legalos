"use client";

import { Search, Bell, Command, LogOut, Gift, ChevronDown } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";

interface TopbarProps {
  onSearchClick: () => void;
}

export function Topbar({ onSearchClick }: TopbarProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);

  const getInitials = (name: string) =>
    name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="h-14 shrink-0 border-b border-border bg-card flex items-center px-5 gap-3 sticky top-0 z-40">

      {/* Search – stretches to fill available space */}
      <button
        onClick={onSearchClick}
        className="flex items-center gap-2.5 h-9 px-4 rounded-xl bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors flex-1 max-w-2xl text-left"
      >
        <Search className="w-4 h-4 shrink-0" />
        <span className="flex-1 text-sm">Search contracts, documents, clauses, templates...</span>
        <kbd className="hidden sm:flex items-center gap-0.5 text-[10px] font-mono text-muted-foreground/60 border border-border rounded px-1.5 py-0.5">
          <Command className="w-3 h-3" />K
        </kbd>
      </button>

      <div className="flex-1" />

      {/* Right icons */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Gift / referral */}
        <button className="w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Gift className="w-4 h-4" />
        </button>

        {/* Bell with badge */}
        <button className="relative w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center leading-none">
            3
          </span>
        </button>

        {/* User info + avatar */}
        {user && (
          <div className="relative ml-1">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-muted transition-colors"
            >
              <Avatar className="w-7 h-7">
                <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-bold">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start">
                <span className="text-[13px] font-semibold text-foreground leading-tight">
                  {user.name.split(" ")[0]}
                </span>
                <span className="text-[10px] text-muted-foreground leading-tight">Admin</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            </button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full mt-1 w-48 bg-card border border-border rounded-xl shadow-lg z-50 py-1 overflow-hidden">
                  <div className="px-3 py-2.5 border-b border-border">
                    <p className="text-xs font-semibold text-foreground">{user.name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
