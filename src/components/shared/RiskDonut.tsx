"use client";

import React from "react";

export function RiskDonut() {
  const data: [string, number][] = [
    ["var(--success)", 5],
    ["var(--warning)", 2],
    ["var(--destructive)", 2],
  ];
  const total = 9;
  let acc = 0;
  const r = 52;
  const c = 2 * Math.PI * r;

  return (
    <div className="relative flex items-center justify-center w-[150px] h-[150px]">
      <svg width="150" height="150" viewBox="0 0 150 150" className="w-full h-full">
        <circle 
          cx="75" 
          cy="75" 
          r={r} 
          fill="none" 
          stroke="var(--track)" 
          strokeWidth="16" 
        />
        {data.map(([col, v], i) => {
          const len = (v / total) * c;
          const dash = `${len} ${c - len}`;
          const off = -(acc / total) * c;
          acc += v;
          return (
            <circle 
              key={i} 
              cx="75" 
              cy="75" 
              r={r} 
              fill="none" 
              stroke={col} 
              strokeWidth="16"
              strokeDasharray={dash} 
              strokeDashoffset={off} 
              transform="rotate(-90 75 75)" 
              className="transition-all duration-500 ease-out"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="text-3xl font-bold tracking-tight font-display text-foreground">9</div>
        <div className="text-xs text-muted-foreground font-medium">contracts</div>
      </div>
    </div>
  );
}
