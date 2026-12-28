import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors leading-4",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--surface-muted)] text-[var(--text-secondary)]",
        outline:
          "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]",
        blue:
          "bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/15",
        info:
          "bg-[var(--info-soft)] text-[var(--info)] border border-[var(--info)]/15",
        emerald:
          "bg-[var(--success-soft)] text-[var(--success)] border border-[var(--success)]/15",
        amber:
          "bg-[var(--warning-soft)] text-[var(--warning)] border border-[var(--warning)]/20",
        rose:
          "bg-[var(--error-soft)] text-[var(--error)] border border-[var(--error)]/15",
        violet:
          "bg-[var(--accent-soft)] text-[var(--accent-secondary)] border border-[var(--accent-secondary)]/18",
        subtle:
          "bg-transparent text-[var(--text-muted)] border border-dashed border-[var(--border-strong)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
