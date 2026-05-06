import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export default function Card({ glow, className, children, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line/30 bg-surface/40 backdrop-blur-sm p-6",
        glow && "shadow-glow",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
