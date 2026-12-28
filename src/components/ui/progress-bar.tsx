import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  max,
  tone = "accent",
  size = "sm",
  className,
}: {
  value: number;
  max: number;
  tone?: "accent" | "success" | "warning" | "info" | "muted";
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  const toneClass = {
    accent: "bg-[var(--accent)]",
    success: "bg-[var(--success)]",
    warning: "bg-[var(--warning)]",
    info: "bg-[var(--info)]",
    muted: "bg-[var(--text-muted)]",
  }[tone];

  const heightClass = {
    xs: "h-1",
    sm: "h-1.5",
    md: "h-2",
  }[size];

  return (
    <div
      className={cn(
        "w-full rounded-full bg-[var(--surface-muted)] overflow-hidden",
        heightClass,
        className
      )}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn("h-full rounded-full transition-all duration-300 ease-out", toneClass)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
