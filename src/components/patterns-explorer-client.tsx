"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress-bar";
import { PatternIcon } from "@/components/taxonomy-icons";
import { computeSummary } from "@/lib/catalog";
import type { TaxonomyItem } from "@/lib/taxonomy";
import { useUserState } from "@/lib/user-store";
import { cn } from "@/lib/utils";

export function PatternsExplorerClient({ patterns }: { patterns: TaxonomyItem[] }) {
  const { state } = useUserState();
  const [query, setQuery] = React.useState("");
  const [selectedGroup, setSelectedGroup] = React.useState<string>("All");

  const statsBySlug = React.useMemo(() => {
    const summary = computeSummary(state.progress);
    return new Map(summary.patternStats.map((item) => [item.slug, item]));
  }, [state.progress]);

  const groups = React.useMemo(() => {
    const unique = new Set<string>();
    for (const pat of patterns) {
      unique.add(pat.categoryGroup ?? "General");
    }
    return ["All", ...Array.from(unique)];
  }, [patterns]);

  const filteredGroups = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map<string, TaxonomyItem[]>();
    for (const pat of patterns) {
      const group = pat.categoryGroup ?? "General";
      if (selectedGroup !== "All" && group !== selectedGroup) continue;
      if (
        q &&
        !pat.name.toLowerCase().includes(q) &&
        !pat.description.toLowerCase().includes(q) &&
        !group.toLowerCase().includes(q)
      ) {
        continue;
      }
      const list = map.get(group) ?? [];
      list.push(pat);
      map.set(group, list);
    }
    return Array.from(map.entries());
  }, [patterns, query, selectedGroup]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative md:w-80">
          <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patterns..."
            className="pl-9 pr-8"
            aria-label="Search algorithm patterns"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear pattern search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setSelectedGroup(group)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer",
                selectedGroup === group
                  ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                  : "bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              )}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {filteredGroups.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center text-sm text-[var(--text-secondary)]">
          No patterns match &ldquo;{query}&rdquo;. Try another keyword.
        </div>
      ) : (
        <div className="space-y-8">
          {filteredGroups.map(([groupName, groupPatterns]) => (
            <section key={groupName} className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {groupName}
                </h2>
                <Badge variant="outline">{groupPatterns.length}</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupPatterns.map((pat) => {
                  const stat = statsBySlug.get(pat.slug) ?? {
                    total: 0,
                    solved: 0,
                    completionPct: 0,
                  };
                  return (
                    <Link
                      key={pat.slug}
                      href={`/problems?pattern=${encodeURIComponent(pat.slug)}`}
                      className="group block h-full"
                    >
                      <div className="surface-card-interactive rounded-xl p-5 h-full flex flex-col justify-between gap-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="h-9 w-9 rounded-lg bg-[var(--info-soft)] text-[var(--info)] flex items-center justify-center shrink-0">
                              <PatternIcon slug={pat.slug} className="h-[18px] w-[18px]" />
                            </div>
                            <ArrowRight className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all" />
                          </div>
                          <div>
                            <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                              {pat.name}
                            </h3>
                            <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                              {pat.description}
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
                          <ProgressBar
                            value={stat.solved}
                            max={stat.total}
                            tone="info"
                            size="xs"
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
