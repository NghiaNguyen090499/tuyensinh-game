import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  highlight?: boolean;
  className?: string;
}

export default function Stat({ label, value, icon, highlight, className }: StatProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line/30 bg-bg-elevated/50 px-4 py-3",
        "min-w-[110px] text-center",
        highlight && "border-accent/60 shadow-glow",
        className
      )}
    >
      <div className="flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider text-ink-subtle">
        {icon}
        {label}
      </div>
      <div className="mt-1 font-display text-2xl font-semibold text-ink">{value}</div>
    </div>
  );
}
