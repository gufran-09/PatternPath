"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DATA_STRUCTURES } from "@/lib/taxonomy";
import { computeSummary } from "@/lib/catalog";
import { useUserState } from "@/lib/user-store";
import { ProgressBar } from "@/components/ui/progress-bar";
import { DataStructureIcon } from "@/components/taxonomy-icons";

export function DataStructuresClient() {
  const { state } = useUserState();
  const summary = computeSummary(state.progress);
  const statsBySlug = new Map(summary.dataStructureStats.map((item) => [item.slug, item]));

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
          Explore Data Structures
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Choose a data structure to discover every related problem across Smart Interviews Basic and Primary.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DATA_STRUCTURES.map((ds) => {
          const stat = statsBySlug.get(ds.slug) ?? {
            total: 0,
            solved: 0,
            completionPct: 0,
          };

          return (
            <Link
              key={ds.slug}
              href={`/problems?dataStructure=${encodeURIComponent(ds.slug)}`}
              className="group block h-full"
            >
              <div className="surface-card-interactive rounded-xl p-5 h-full flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="h-9 w-9 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                      <DataStructureIcon slug={ds.slug} className="h-[18px] w-[18px]" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {ds.name}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {ds.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[var(--border)]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)] tabular-nums">
                        {stat.total}
                      </strong>{" "}
                      problem{stat.total === 1 ? "" : "s"}
                    </span>
                    <span className="text-[var(--text-muted)] tabular-nums">
                      {stat.solved} solved ({stat.completionPct.toFixed(0)}%)
                    </span>
                  </div>
                  <ProgressBar value={stat.solved} max={stat.total} tone="accent" size="xs" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
