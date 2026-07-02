"use client";

import React from "react";
import { TrendingUp } from "lucide-react";

interface HealthGaugeProps {
  score: number;
}

export function HealthGauge({ score }: HealthGaugeProps) {
  const r = 78;
  const c = 2 * Math.PI * r;
  const off = c - (score / 100) * c;

  return (
    <div className="relative flex items-center justify-center w-[200px] h-[200px]">
      <svg width="200" height="200" viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--primary)" />
            <stop offset="100%" stopColor="var(--violet)" />
          </linearGradient>
        </defs>
        <circle 
          cx="100" 
          cy="100" 
          r={r} 
          fill="none" 
          stroke="var(--track)" 
          strokeWidth="14" 
        />
        <circle 
          cx="100" 
          cy="100" 
          r={r} 
          fill="none" 
          stroke="url(#hg)" 
          strokeWidth="14"
          strokeLinecap="round" 
          strokeDasharray={c} 
          strokeDashoffset={off}
          transform="rotate(-90 100 100)" 
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="text-4xl font-bold tracking-tight font-display text-foreground">{score}</div>
        <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">/ 100</div>
        <div className="flex items-center gap-1 mt-2 text-xs font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full">
          <TrendingUp size={12} />
          <span>+6 this month</span>
        </div>
      </div>
    </div>
  );
}
