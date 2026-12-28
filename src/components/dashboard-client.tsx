"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Download,
  Layers,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatCard } from "@/components/ui/stat-card";
import { DataStructureIcon, PatternIcon } from "@/components/taxonomy-icons";
import { computeSummary, getCatalog } from "@/lib/catalog";
import { downloadJson, useUserState } from "@/lib/user-store";
import { formatPercent } from "@/lib/utils";

export function DashboardClient() {
  const { state, exportSnapshot, importSnapshot } = useUserState();
  const [notice, setNotice] = React.useState<string | null>(null);
  const catalog = React.useMemo(() => getCatalog(), []);
  const summary = React.useMemo(
    () => computeSummary(state.progress),
    [state.progress]
  );

  const topDs = summary.dataStructureStats
    .filter((d) => d.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const topPatterns = summary.patternStats
    .filter((p) => p.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const json = JSON.parse(await file.text()) as unknown;
      importSnapshot(json);
      setNotice("Backup restored into this browser.");
    } catch {
      setNotice("Invalid backup JSON file.");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
            Your DSA Journey
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Explore Smart Interviews Basic &amp; Primary problems by data structure and algorithmic pattern.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">
            Static Catalog · {catalog.totalProblems} Problems
          </Badge>
          <Link href="/problems">
            <Button variant="primary" size="sm">
              Explore Problems
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-medium text-[var(--accent)]">
          {notice}
        </div>
      )}

      {/* KPI Grid */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <StatCard
          label="Total Problems"
          value={summary.totalProblems}
          detail={`${summary.basicCount} Basic · ${summary.primaryCount} Primary`}
          icon={<Layers className="h-4 w-4" />}
          tone="default"
        />
        <StatCard
          label="Solved"
          value={summary.solvedCount}
          detail={`${formatPercent(summary.overallCompletionPct)} overall completion`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="success"
        />
        <StatCard
          label="In Progress"
          value={summary.attemptedCount}
          detail="Attempted and waiting to be completed"
          icon={<Clock className="h-4 w-4" />}
          tone="info"
        />
        <StatCard
          label="Needs Revision"
          value={summary.needsRevisionCount}
          detail="Flagged for a follow-up practice pass"
          icon={<RotateCcw className="h-4 w-4" />}
          tone="warning"
        />
      </section>

      {/* Practice Progress + Backup */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle>Practice Progress</CardTitle>
              <CardDescription>
                Saved locally in your browser — fast, private, and free.
              </CardDescription>
            </div>
            <Link
              href="/practice"
              className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              My Practice
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <ProgressMetricRow
              label="Solved"
              current={summary.solvedCount}
              total={summary.totalProblems}
              tone="success"
            />
            <ProgressMetricRow
              label="Attempted"
              current={summary.attemptedCount}
              total={summary.totalProblems}
              tone="info"
            />
            <ProgressMetricRow
              label="Needs Revision"
              current={summary.needsRevisionCount}
              total={summary.totalProblems}
              tone="warning"
            />
            <ProgressMetricRow
              label="Not Started"
              current={summary.notStartedCount}
              total={summary.totalProblems}
              tone="muted"
            />

            <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <Bookmark className="h-3.5 w-3.5 text-[var(--accent)]" />
                <strong className="text-[var(--text-primary)] tabular-nums">
                  {summary.bookmarkedCount}
                </strong>{" "}
                bookmarked problem{summary.bookmarkedCount === 1 ? "" : "s"}
              </span>
              <Link
                href="/bookmarks"
                className="font-medium text-[var(--accent)] hover:underline"
              >
                View bookmarks
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-secondary)]" />
              Catalog &amp; Backup
            </CardTitle>
            <CardDescription>
              Zero-database static mode. Export your progress anytime to move between devices.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ProgressMetricRow
              label="Tag-Classified Problems"
              current={summary.classifiedCount}
              total={summary.totalProblems}
              tone="accent"
            />
            <div className="pt-3 border-t border-[var(--border)] flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  downloadJson("dsa-explorer-progress-backup.json", exportSnapshot())
                }
              >
                <Download className="h-3.5 w-3.5" /> Backup Progress
              </Button>
              <label className="inline-block">
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImport}
                  className="hidden"
                />
                <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" /> Restore Backup
                </span>
              </label>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Topic Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle>Data Structure Progress</CardTitle>
              <CardDescription>Click a structure to practice matching problems</CardDescription>
            </div>
            <Link
              href="/data-structures"
              className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {topDs.map((ds) => {
                const pct = ds.total > 0 ? Math.round((ds.solved / ds.total) * 100) : 0;
                return (
                  <Link
                    key={ds.slug}
                    href={`/problems?dataStructure=${encodeURIComponent(ds.slug)}`}
                    className="group flex items-center gap-3 rounded-lg px-2.5 py-2 -mx-2.5 hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    <div className="h-8 w-8 rounded-lg bg-[var(--surface-muted)] text-[var(--text-secondary)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)] flex items-center justify-center shrink-0 transition-colors">
                      <DataStructureIcon slug={ds.slug} className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate transition-colors">
                          {ds.name}
                        </span>
                        <span className="text-[var(--text-muted)] tabular-nums shrink-0">
                          {ds.solved}/{ds.total} ({pct}%)
                        </span>
                      </div>
                      <ProgressBar value={ds.solved} max={ds.total} tone="accent" size="xs" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle>Algorithm Pattern Progress</CardTitle>
              <CardDescription>Most frequent problem-solving techniques</CardDescription>
            </div>
            <Link
              href="/patterns"
              className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {topPatterns.map((pat) => {
                const pct = pat.total > 0 ? Math.round((pat.solved / pat.total) * 100) : 0;
                return (
                  <Link
                    key={pat.slug}
                    href={`/problems?pattern=${encodeURIComponent(pat.slug)}`}
                    className="group flex items-center gap-3 rounded-lg px-2.5 py-2 -mx-2.5 hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    <div className="h-8 w-8 rounded-lg bg-[var(--surface-muted)] text-[var(--text-secondary)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)] flex items-center justify-center shrink-0 transition-colors">
                      <PatternIcon slug={pat.slug} className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate transition-colors">
                          {pat.name}
                        </span>
                        <span className="text-[var(--text-muted)] tabular-nums shrink-0">
                          {pat.solved}/{pat.total} ({pct}%)
                        </span>
                      </div>
                      <ProgressBar value={pat.solved} max={pat.total} tone="info" size="xs" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProgressMetricRow({
  label,
  current,
  total,
  tone,
}: {
  label: string;
  current: number;
  total: number;
  tone: "accent" | "success" | "warning" | "info" | "muted";
}) {
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[var(--text-primary)]">{label}</span>
        <span className="text-[var(--text-secondary)] tabular-nums">
          {current} / {total} ({pct}%)
        </span>
      </div>
      <ProgressBar value={current} max={total} tone={tone} size="sm" />
    </div>
  );
}
