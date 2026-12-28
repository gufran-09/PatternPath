"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  ExternalLink,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChip } from "@/components/ui/filter-chip";
import { Input, Select } from "@/components/ui/input";
import { ContestBadge, DifficultyBadge } from "@/components/status-badges";
import { getAllProblems, getAvailableTags } from "@/lib/catalog";
import {
  ALGORITHM_PATTERNS,
  DATA_STRUCTURES,
  DATA_STRUCTURE_BY_SLUG,
  DIFFICULTY_LEVELS,
  PATTERN_BY_SLUG,
  PRACTICE_STATUSES,
} from "@/lib/taxonomy";
import type { CatalogProblem, PracticeStatus } from "@/lib/types";
import { DEFAULT_PROGRESS, downloadJson, useUserState } from "@/lib/user-store";
import { cn, formatPercent, safeCsvCell } from "@/lib/utils";

interface ProblemsExplorerProps {
  title?: string;
  description?: string;
  presetBookmarked?: boolean;
  presetStatus?: string;
}

const DIFFICULTY_RANK: Record<string, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
  Unknown: 4,
};

const STATUS_RANK: Record<PracticeStatus, number> = {
  "Not Started": 0,
  Attempted: 1,
  "Needs Revision": 2,
  Solved: 3,
};

export function ProblemsExplorer({
  title = "Explore Problems",
  description,
  presetBookmarked = false,
  presetStatus,
}: ProblemsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchRef = React.useRef<HTMLInputElement>(null);
  const { state, updateProgress } = useUserState();

  const [showMoreFilters, setShowMoreFilters] = React.useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  const allProblems = React.useMemo(() => getAllProblems(), []);
  const availableTags = React.useMemo(() => getAvailableTags(), []);

  const search = searchParams.get("search") ?? "";
  const contest = searchParams.get("contest") ?? "all";
  const status = searchParams.get("status") ?? presetStatus ?? "";
  const dataStructure = searchParams.get("dataStructure") ?? "";
  const pattern = searchParams.get("pattern") ?? "";
  const difficulty = searchParams.get("difficulty") ?? "";
  const tag = searchParams.get("tag") ?? "";
  const bookmarked = searchParams.get("bookmarked") ?? (presetBookmarked ? "true" : "");
  const sort = searchParams.get("sort") ?? "order";
  const dir = searchParams.get("dir") ?? "asc";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const pageSize = Math.min(100, Math.max(10, Number(searchParams.get("pageSize") ?? "25") || 25));

  const [searchInput, setSearchInput] = React.useState(search);

  React.useEffect(() => {
    setSearchInput(search);
  }, [search]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (!v || v === "all") next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in updates)) next.delete("page");
      router.push(`${pathname}${next.toString() ? `?${next.toString()}` : ""}`);
    },
    [pathname, router, searchParams]
  );

  React.useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== search) {
        updateParams({ search: searchInput || null });
      }
    }, 180);
    return () => clearTimeout(t);
  }, [searchInput, search, updateParams]);

  // Apply any localStorage overrides so manual edits show up instantly
  const enrichedProblems = React.useMemo(() => {
    return allProblems.map((problem): CatalogProblem => {
      const override = state.overrides[problem.id];
      if (!override) return problem;
      const dsSlugs = [
        ...(override.primaryDataStructure ? [override.primaryDataStructure] : []),
        ...override.secondaryDataStructures,
      ];
      const patSlugs = [
        ...(override.primaryPattern ? [override.primaryPattern] : []),
        ...override.secondaryPatterns,
      ];
      return {
        ...problem,
        difficulty: override.difficulty,
        classificationExplanation: override.explanation ?? problem.classificationExplanation,
        classificationSource: "manual",
        dataStructures: dsSlugs
          .map((slug, idx) => {
            const meta = DATA_STRUCTURE_BY_SLUG.get(slug);
            return meta ? { slug: meta.slug, name: meta.name, isPrimary: idx === 0 } : null;
          })
          .filter((x): x is { slug: string; name: string; isPrimary: boolean } => x !== null),
        patterns: patSlugs
          .map((slug, idx) => {
            const meta = PATTERN_BY_SLUG.get(slug);
            return meta ? { slug: meta.slug, name: meta.name, isPrimary: idx === 0 } : null;
          })
          .filter((x): x is { slug: string; name: string; isPrimary: boolean } => x !== null),
      };
    });
  }, [allProblems, state.overrides]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enrichedProblems.filter((problem) => {
      const prog = state.progress[problem.id] ?? DEFAULT_PROGRESS;
      if (contest !== "all" && problem.contestSlug !== contest) return false;
      if (bookmarked === "true" && !prog.isBookmarked) return false;
      if (status) {
        if (status === "Unsolved") {
          if (prog.status === "Solved") return false;
        } else if (prog.status !== status) {
          return false;
        }
      }
      if (difficulty && problem.difficulty !== difficulty) return false;
      if (
        dataStructure &&
        !problem.dataStructures.some((d) => d.slug === dataStructure)
      ) {
        return false;
      }
      if (pattern && !problem.patterns.some((p) => p.slug === pattern)) {
        return false;
      }
      if (tag && !problem.platformTags.includes(tag)) return false;
      if (q) {
        const hay = [
          problem.title,
          problem.slug,
          ...problem.platformTags,
          ...problem.dataStructures.map((d) => d.name),
          ...problem.patterns.map((p) => p.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const factor = dir === "desc" ? -1 : 1;
    list.sort((a, b) => {
      const pa = state.progress[a.id] ?? DEFAULT_PROGRESS;
      const pb = state.progress[b.id] ?? DEFAULT_PROGRESS;
      switch (sort) {
        case "title":
          return a.title.localeCompare(b.title) * factor;
        case "difficulty":
          return (
            ((DIFFICULTY_RANK[a.difficulty] ?? 4) -
              (DIFFICULTY_RANK[b.difficulty] ?? 4)) *
            factor
          );
        case "successRate":
          return ((a.successRate ?? -1) - (b.successRate ?? -1)) * factor;
        case "usersTried":
          return ((a.usersTried ?? -1) - (b.usersTried ?? -1)) * factor;
        case "status":
          return (STATUS_RANK[pa.status] - STATUS_RANK[pb.status]) * factor;
        case "order":
        default:
          if (a.contestSlug !== b.contestSlug) {
            return a.contestSlug.localeCompare(b.contestSlug) * factor;
          }
          return (a.orderIndex - b.orderIndex) * factor;
      }
    });

    return list;
  }, [
    bookmarked,
    contest,
    dataStructure,
    difficulty,
    dir,
    enrichedProblems,
    pattern,
    search,
    sort,
    state.progress,
    status,
    tag,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const exportCsv = () => {
    const headers = [
      "Title",
      "Contest",
      "Data Structures",
      "Patterns",
      "Tags",
      "Difficulty",
      "Status",
      "Bookmarked",
      "Success Rate",
      "URL",
    ];
    const rows = filtered.map((p) => {
      const prog = state.progress[p.id] ?? DEFAULT_PROGRESS;
      return [
        p.title,
        p.contestTitle,
        p.dataStructures.map((d) => d.name).join("; "),
        p.patterns.map((x) => x.name).join("; "),
        p.platformTags.join("; "),
        p.difficulty,
        prog.status,
        prog.isBookmarked ? "Yes" : "No",
        p.successRate ?? "",
        p.externalUrl,
      ]
        .map((cell) => safeCsvCell(cell))
        .join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dsa-explorer-problems.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => {
    const payload = filtered.map((p) => ({
      ...p,
      progress: state.progress[p.id] ?? DEFAULT_PROGRESS,
      note: state.notes[p.id] ?? "",
    }));
    downloadJson("dsa-explorer-problems.json", payload);
  };

  const activeChips: Array<{ key: string; label: string; value: string; clear: () => void }> = [];
  if (contest !== "all") {
    activeChips.push({
      key: "contest",
      label: "Contest",
      value: contest === "smart-interviews-basic" ? "Basic" : "Primary",
      clear: () => updateParams({ contest: null }),
    });
  }
  if (dataStructure) {
    activeChips.push({
      key: "ds",
      label: "Data Structure",
      value: DATA_STRUCTURE_BY_SLUG.get(dataStructure)?.name ?? dataStructure,
      clear: () => updateParams({ dataStructure: null }),
    });
  }
  if (pattern) {
    activeChips.push({
      key: "pattern",
      label: "Pattern",
      value: PATTERN_BY_SLUG.get(pattern)?.name ?? pattern,
      clear: () => updateParams({ pattern: null }),
    });
  }
  if (difficulty) {
    activeChips.push({
      key: "difficulty",
      label: "Difficulty",
      value: difficulty,
      clear: () => updateParams({ difficulty: null }),
    });
  }
  if (status && status !== presetStatus) {
    activeChips.push({
      key: "status",
      label: "Status",
      value: status,
      clear: () => updateParams({ status: null }),
    });
  }
  if (tag) {
    activeChips.push({
      key: "tag",
      label: "Hive Tag",
      value: tag,
      clear: () => updateParams({ tag: null }),
    });
  }
  if (bookmarked === "true" && !presetBookmarked) {
    activeChips.push({
      key: "bookmarked",
      label: "Filter",
      value: "Bookmarked",
      clear: () => updateParams({ bookmarked: null }),
    });
  }

  const secondaryFilterCount = [tag, !presetBookmarked ? bookmarked : ""].filter(
    Boolean
  ).length;

  const statusPillClass = (s: PracticeStatus) => {
    switch (s) {
      case "Solved":
        return "border-[var(--success)]/30 bg-[var(--success-soft)] text-[var(--success)]";
      case "Attempted":
        return "border-[var(--info)]/30 bg-[var(--info-soft)] text-[var(--info)]";
      case "Needs Revision":
        return "border-[var(--warning)]/30 bg-[var(--warning-soft)] text-[var(--warning)]";
      default:
        return "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]";
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
            {title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {description ??
              `${filtered.length} problem${filtered.length === 1 ? "" : "s"} matching your criteria across Basic & Primary.`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={exportJson}>
            <Download className="h-3.5 w-3.5" /> JSON
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              ref={searchRef}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, tag, data structure, or pattern..."
              className="pl-9 pr-14 h-10 text-sm"
              aria-label="Search problems"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  updateParams({ search: null });
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-md flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex absolute right-2.5 top-1/2 -translate-y-1/2 items-center rounded border border-[var(--border)] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                /
              </kbd>
            )}
          </div>

          <Button
            variant="outline"
            size="default"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="md:hidden h-10 shrink-0"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeChips.length > 0 && (
              <span className="ml-1 rounded-full bg-[var(--accent)] text-white px-1.5 text-[10px] tabular-nums">
                {activeChips.length}
              </span>
            )}
          </Button>
        </div>

        {/* Desktop Primary Filters */}
        <div className="hidden md:grid md:grid-cols-5 gap-2.5">
          <Select
            value={contest}
            onChange={(e) => updateParams({ contest: e.target.value })}
            aria-label="Filter by contest"
          >
            <option value="all">All Contests</option>
            <option value="smart-interviews-basic">Basic</option>
            <option value="smart-interviews-primary">Primary</option>
          </Select>

          <Select
            value={dataStructure}
            onChange={(e) => updateParams({ dataStructure: e.target.value || null })}
            aria-label="Filter by data structure"
          >
            <option value="">All Data Structures</option>
            {DATA_STRUCTURES.map((ds) => (
              <option key={ds.slug} value={ds.slug}>
                {ds.name}
              </option>
            ))}
          </Select>

          <Select
            value={pattern}
            onChange={(e) => updateParams({ pattern: e.target.value || null })}
            aria-label="Filter by algorithmic pattern"
          >
            <option value="">All Patterns</option>
            {ALGORITHM_PATTERNS.map((pat) => (
              <option key={pat.slug} value={pat.slug}>
                {pat.name}
              </option>
            ))}
          </Select>

          <Select
            value={difficulty}
            onChange={(e) => updateParams({ difficulty: e.target.value || null })}
            aria-label="Filter by difficulty"
          >
            <option value="">All Difficulties</option>
            {DIFFICULTY_LEVELS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>

          <Select
            value={status}
            onChange={(e) => updateParams({ status: e.target.value || null })}
            aria-label="Filter by practice status"
            disabled={Boolean(presetStatus)}
          >
            <option value="">All Statuses</option>
            <option value="Unsolved">Unsolved</option>
            {PRACTICE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>

        <div className="hidden md:flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setShowMoreFilters((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {showMoreFilters ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            More filters
            {secondaryFilterCount > 0 && <Badge variant="blue">{secondaryFilterCount}</Badge>}
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Sort:</span>
            <Select
              value={`${sort}:${dir}`}
              onChange={(e) => {
                const [nextSort, nextDir] = e.target.value.split(":");
                updateParams({ sort: nextSort, dir: nextDir });
              }}
              aria-label="Sort problems"
              className="h-8 w-auto text-xs"
            >
              <option value="order:asc">Contest Order</option>
              <option value="title:asc">Title A–Z</option>
              <option value="difficulty:asc">Difficulty</option>
              <option value="successRate:desc">Success Rate ↓</option>
              <option value="usersTried:desc">Users Tried ↓</option>
              <option value="status:desc">Practice Status</option>
            </Select>
          </div>
        </div>

        {showMoreFilters && (
          <div className="hidden md:grid md:grid-cols-3 gap-2.5 pt-2 border-t border-[var(--border)]">
            <Select
              value={tag}
              onChange={(e) => updateParams({ tag: e.target.value || null })}
              aria-label="Filter by original Hive tag"
            >
              <option value="">All Original Hive Tags</option>
              {availableTags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>

            {!presetBookmarked && (
              <Select
                value={bookmarked === "true" ? "bookmarked" : ""}
                onChange={(e) =>
                  updateParams({
                    bookmarked: e.target.value === "bookmarked" ? "true" : null,
                  })
                }
                aria-label="Filter by bookmark"
              >
                <option value="">All Problems</option>
                <option value="bookmarked">Bookmarked Only</option>
              </Select>
            )}

            <Button
              variant="ghost"
              size="default"
              onClick={() => router.push(pathname)}
              className="justify-start text-xs text-[var(--text-secondary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset all filters
            </Button>
          </div>
        )}

        {mobileFiltersOpen && (
          <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-[var(--border)]">
            <Select
              value={contest}
              onChange={(e) => updateParams({ contest: e.target.value })}
            >
              <option value="all">All Contests</option>
              <option value="smart-interviews-basic">Basic</option>
              <option value="smart-interviews-primary">Primary</option>
            </Select>
            <Select
              value={difficulty}
              onChange={(e) => updateParams({ difficulty: e.target.value || null })}
            >
              <option value="">All Difficulties</option>
              {DIFFICULTY_LEVELS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
            <Select
              value={dataStructure}
              onChange={(e) => updateParams({ dataStructure: e.target.value || null })}
            >
              <option value="">All Data Structures</option>
              {DATA_STRUCTURES.map((ds) => (
                <option key={ds.slug} value={ds.slug}>
                  {ds.name}
                </option>
              ))}
            </Select>
            <Select
              value={pattern}
              onChange={(e) => updateParams({ pattern: e.target.value || null })}
            >
              <option value="">All Patterns</option>
              {ALGORITHM_PATTERNS.map((pat) => (
                <option key={pat.slug} value={pat.slug}>
                  {pat.name}
                </option>
              ))}
            </Select>
            <Select
              value={status}
              onChange={(e) => updateParams({ status: e.target.value || null })}
              disabled={Boolean(presetStatus)}
            >
              <option value="">All Statuses</option>
              <option value="Unsolved">Unsolved</option>
              {PRACTICE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
            <Select
              value={tag}
              onChange={(e) => updateParams({ tag: e.target.value || null })}
            >
              <option value="">All Hive Tags</option>
              {availableTags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
            <Select
              value={`${sort}:${dir}`}
              onChange={(e) => {
                const [nextSort, nextDir] = e.target.value.split(":");
                updateParams({ sort: nextSort, dir: nextDir });
              }}
            >
              <option value="order:asc">Sort: Contest Order</option>
              <option value="title:asc">Sort: Title A–Z</option>
              <option value="difficulty:asc">Sort: Difficulty</option>
              <option value="successRate:desc">Sort: Success Rate ↓</option>
              <option value="usersTried:desc">Sort: Users Tried ↓</option>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                router.push(pathname);
                setMobileFiltersOpen(false);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
          </div>
        )}

        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border)]">
            {activeChips.map((chip) => (
              <FilterChip
                key={chip.key}
                label={chip.label}
                value={chip.value}
                onRemove={chip.clear}
              />
            ))}
            <button
              type="button"
              onClick={() => router.push(pathname)}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] px-1.5 py-1 transition-colors cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}
      </Card>

      {/* Results Container */}
      <Card className="overflow-hidden">
        {pageItems.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-5 w-5" />}
            title="No problems match your filters"
            description={
              presetBookmarked
                ? "Bookmark any problem while exploring to keep it pinned here for quick revision."
                : "Try adjusting your search or clearing active filters."
            }
            action={
              <Button variant="outline" size="sm" onClick={() => router.push(pathname)}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset filters
              </Button>
            }
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-3 pl-4 pr-2 w-10">
                      <span className="sr-only">Bookmark</span>
                    </th>
                    <th className="py-3 px-3">Problem</th>
                    <th className="py-3 px-3">Contest</th>
                    <th className="py-3 px-3">Classification</th>
                    <th className="py-3 px-3">Difficulty</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Success</th>
                    <th className="py-3 pl-2 pr-4 text-right">
                      <span className="sr-only">External link</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] text-sm">
                  {pageItems.map((problem) => {
                    const prog = state.progress[problem.id] ?? DEFAULT_PROGRESS;
                    return (
                      <tr
                        key={problem.id}
                        className="group hover:bg-[var(--surface-hover)] transition-colors"
                      >
                        <td className="py-3.5 pl-4 pr-2 align-top">
                          <button
                            type="button"
                            onClick={() =>
                              updateProgress(problem.id, {
                                isBookmarked: !prog.isBookmarked,
                              })
                            }
                            aria-label={
                              prog.isBookmarked
                                ? `Remove bookmark from ${problem.title}`
                                : `Bookmark ${problem.title}`
                            }
                            className="mt-0.5 text-[var(--text-muted)] hover:text-[var(--warning)] transition-colors cursor-pointer"
                          >
                            <Bookmark
                              className={cn(
                                "h-4 w-4",
                                prog.isBookmarked &&
                                  "fill-[var(--warning)] text-[var(--warning)]"
                              )}
                            />
                          </button>
                        </td>

                        <td className="py-3.5 px-3 min-w-[240px] max-w-[380px]">
                          <Link
                            href={`/problems/${problem.slug}`}
                            className="font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug"
                          >
                            {problem.title}
                          </Link>
                          {problem.platformTags.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {problem.platformTags.slice(0, 3).map((t) => (
                                <span
                                  key={t}
                                  className="text-[10px] px-1.5 py-0.5 rounded border border-dashed border-[var(--border-strong)] text-[var(--text-muted)]"
                                  title="Original Smart Interviews Hive tag"
                                >
                                  {t}
                                </span>
                              ))}
                              {problem.platformTags.length > 3 && (
                                <span className="text-[10px] text-[var(--text-muted)] px-1 py-0.5">
                                  +{problem.platformTags.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-3 align-top">
                          <ContestBadge contestSlug={problem.contestSlug} />
                        </td>

                        <td className="py-3.5 px-3 align-top max-w-[260px]">
                          <div className="flex flex-wrap gap-1">
                            {problem.dataStructures.slice(0, 2).map((ds) => (
                              <Badge key={ds.slug} variant="outline">
                                {ds.name}
                              </Badge>
                            ))}
                            {problem.patterns.slice(0, 2).map((pat) => (
                              <Badge key={pat.slug} variant="default">
                                {pat.name}
                              </Badge>
                            ))}
                            {problem.dataStructures.length === 0 &&
                              problem.patterns.length === 0 && (
                                <span className="text-xs text-[var(--text-muted)]">
                                  Unclassified
                                </span>
                              )}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 align-top">
                          <DifficultyBadge difficulty={problem.difficulty} />
                        </td>

                        <td className="py-3.5 px-3 align-top">
                          <select
                            value={prog.status}
                            onChange={(e) =>
                              updateProgress(problem.id, {
                                status: e.target.value as PracticeStatus,
                              })
                            }
                            aria-label={`Practice status for ${problem.title}`}
                            className={cn(
                              "text-[11px] font-medium rounded-md border px-2 py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30",
                              statusPillClass(prog.status)
                            )}
                          >
                            {PRACTICE_STATUSES.map((s) => (
                              <option
                                key={s}
                                value={s}
                                className="bg-[var(--surface)] text-[var(--text-primary)]"
                              >
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-3.5 px-3 align-top text-right text-xs text-[var(--text-secondary)] tabular-nums">
                          {formatPercent(problem.successRate)}
                        </td>

                        <td className="py-3.5 pl-2 pr-4 align-top text-right">
                          <a
                            href={problem.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center h-7 w-7 rounded-md text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors"
                            title="Open on Smart Interviews"
                            aria-label={`Open ${problem.title} on Smart Interviews`}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-[var(--border)]">
              {pageItems.map((problem) => {
                const prog = state.progress[problem.id] ?? DEFAULT_PROGRESS;
                return (
                  <div key={problem.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/problems/${problem.slug}`}
                        className="text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent)] leading-snug"
                      >
                        {problem.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          updateProgress(problem.id, {
                            isBookmarked: !prog.isBookmarked,
                          })
                        }
                        aria-label="Toggle bookmark"
                        className="shrink-0 text-[var(--text-muted)] hover:text-[var(--warning)] cursor-pointer"
                      >
                        <Bookmark
                          className={cn(
                            "h-4 w-4",
                            prog.isBookmarked &&
                              "fill-[var(--warning)] text-[var(--warning)]"
                          )}
                        />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <ContestBadge contestSlug={problem.contestSlug} />
                      <DifficultyBadge difficulty={problem.difficulty} />
                      {problem.dataStructures.slice(0, 1).map((ds) => (
                        <Badge key={ds.slug} variant="outline">
                          {ds.name}
                        </Badge>
                      ))}
                      {problem.patterns.slice(0, 1).map((pat) => (
                        <Badge key={pat.slug} variant="default">
                          {pat.name}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <select
                        value={prog.status}
                        onChange={(e) =>
                          updateProgress(problem.id, {
                            status: e.target.value as PracticeStatus,
                          })
                        }
                        aria-label={`Practice status for ${problem.title}`}
                        className={cn(
                          "text-[11px] font-medium rounded-md border px-2 py-1 cursor-pointer",
                          statusPillClass(prog.status)
                        )}
                      >
                        {PRACTICE_STATUSES.map((s) => (
                          <option
                            key={s}
                            value={s}
                            className="bg-[var(--surface)] text-[var(--text-primary)]"
                          >
                            {s}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] tabular-nums">
                        <span>{formatPercent(problem.successRate)}</span>
                        <a
                          href={problem.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[var(--accent)]"
                        >
                          Hive <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {(totalPages > 1 || filtered.length > 25) && (
          <div className="px-4 py-3 border-t border-[var(--border)] bg-[var(--surface-muted)]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="tabular-nums">
                Page <strong className="text-[var(--text-primary)]">{safePage}</strong> of{" "}
                <strong className="text-[var(--text-primary)]">{totalPages}</strong> ·{" "}
                {filtered.length} total
              </span>
              <select
                value={pageSize}
                onChange={(e) => updateParams({ pageSize: e.target.value, page: "1" })}
                aria-label="Rows per page"
                className="text-xs rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text-primary)] cursor-pointer"
              >
                <option value="25">25 / page</option>
                <option value="50">50 / page</option>
                <option value="100">100 / page</option>
              </select>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => updateParams({ page: String(safePage - 1) })}
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => updateParams({ page: String(safePage + 1) })}
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
