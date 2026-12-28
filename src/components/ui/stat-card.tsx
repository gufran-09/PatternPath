import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  detail,
  icon,
  tone = "default",
  className,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: React.ReactNode;
  tone?: "default" | "accent" | "success" | "warning" | "info";
  className?: string;
}) {
  const iconWrapClass = {
    default: "bg-[var(--surface-muted)] text-[var(--text-secondary)]",
    accent: "bg-[var(--accent-soft)] text-[var(--accent)]",
    success: "bg-[var(--success-soft)] text-[var(--success)]",
    warning: "bg-[var(--warning-soft)] text-[var(--warning)]",
    info: "bg-[var(--info-soft)] text-[var(--info)]",
  }[tone];

  return (
    <Card className={cn("h-full", className)}>
      <CardContent className="p-5 flex flex-col justify-between h-full">
        <div className="flex items-start justify-between gap-3">
          <span className="text-[13px] font-medium text-[var(--text-secondary)]">
            {label}
          </span>
          <div
            className={cn(
              "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
              iconWrapClass
            )}
          >
            {icon}
          </div>
        </div>
        <div className="mt-3">
          <div className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] leading-none tabular-nums">
            {value}
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)] leading-snug">{detail}</p>
        </div>
      </CardContent>
    </Card>
  );
}
