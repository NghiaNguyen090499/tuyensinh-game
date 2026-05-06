import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import PageHeader from "./PageHeader";

interface PageContainerProps {
  children: ReactNode;
  showHeader?: boolean;
  showNav?: boolean;
  className?: string;
  maxWidth?: "md" | "lg" | "xl" | "full";
}

const maxWidthMap = {
  md: "max-w-3xl",
  lg: "max-w-5xl",
  xl: "max-w-7xl",
  full: "max-w-full",
};

export default function PageContainer({
  children,
  showHeader = true,
  showNav = true,
  className,
  maxWidth = "lg",
}: PageContainerProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {showHeader && <PageHeader showNav={showNav} />}
      <main className={cn("flex-1 mx-auto w-full px-4 py-8", maxWidthMap[maxWidth], className)}>
        {children}
      </main>
    </div>
  );
}
