"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lightbulb,
  Plus,
  RotateCw,
  Save,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/input";
import {
  ContestBadge,
  DifficultyBadge,
  SourceBadge,
  StatusBadge,
} from "@/components/status-badges";
import {
  ALGORITHM_PATTERNS,
  DATA_STRUCTURES,
  DATA_STRUCTURE_BY_SLUG,
  DIFFICULTY_LEVELS,
  PATTERN_BY_SLUG,
  PRACTICE_STATUSES,
} from "@/lib/taxonomy";
import type { CatalogProblem, Difficulty, PracticeStatus } from "@/lib/types";
import { DEFAULT_PROGRESS, useUserState } from "@/lib/user-store";
import { cn, formatDate, formatPercent } from "@/lib/utils";

export function ProblemDetailClient({
  problem: baseProblem,
}: {
  problem: CatalogProblem;
}) {
  const { state, hydrated, updateProgress, saveNote, saveOverride } = useUserState();
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [noteContent, setNoteContent] = React.useState("");
  const [noteSaved, setNoteSaved] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const override = state.overrides[baseProblem.id];
  const problem: CatalogProblem = React.useMemo(() => {
    if (!override) return baseProblem;
    const dsSlugs = [
      ...(override.primaryDataStructure ? [override.primaryDataStructure] : []),
      ...override.secondaryDataStructures,
    ];
    const patSlugs = [
      ...(override.primaryPattern ? [override.primaryPattern] : []),
      ...override.secondaryPatterns,
    ];
    return {
      ...baseProblem,
      difficulty: override.difficulty,
      classificationExplanation:
        override.explanation ?? baseProblem.classificationExplanation,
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
  }, [baseProblem, override]);

  const progress = state.progress[baseProblem.id] ?? DEFAULT_PROGRESS;

  React.useEffect(() => {
    if (hydrated) {
      setNoteContent(state.notes[baseProblem.id] ?? "");
    }
  }, [hydrated, baseProblem.id, state.notes]);

  const [primaryDs, setPrimaryDs] = React.useState(
    problem.dataStructures.find((d) => d.isPrimary)?.slug ?? ""
  );
  const [secondaryDs, setSecondaryDs] = React.useState<string[]>(
    problem.dataStructures.filter((d) => !d.isPrimary).map((d) => d.slug)
  );
  const [primaryPat, setPrimaryPat] = React.useState(
    problem.patterns.find((p) => p.isPrimary)?.slug ?? ""
  );
  const [secondaryPat, setSecondaryPat] = React.useState<string[]>(
    problem.patterns.filter((p) => !p.isPrimary).map((p) => p.slug)
  );
  const [difficulty, setDifficulty] = React.useState<Difficulty>(problem.difficulty);
  const [explanation, setExplanation] = React.useState(
    problem.classificationExplanation ?? ""
  );

  React.useEffect(() => {
    setPrimaryDs(problem.dataStructures.find((d) => d.isPrimary)?.slug ?? "");
    setSecondaryDs(problem.dataStructures.filter((d) => !d.isPrimary).map((d) => d.slug));
    setPrimaryPat(problem.patterns.find((p) => p.isPrimary)?.slug ?? "");
    setSecondaryPat(problem.patterns.filter((p) => !p.isPrimary).map((p) => p.slug));
    setDifficulty(problem.difficulty);
    setExplanation(problem.classificationExplanation ?? "");
  }, [problem]);

  const handleSaveNote = () => {
    saveNote(baseProblem.id, noteContent);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1800);
  };

  const handleSaveClassification = () => {
    saveOverride(baseProblem.id, {
      primaryDataStructure: primaryDs || null,
      secondaryDataStructures: secondaryDs.filter((s) => s !== primaryDs),
      primaryPattern: primaryPat || null,
      secondaryPatterns: secondaryPat.filter((s) => s !== primaryPat),
      difficulty,
      explanation: explanation.trim() || null,
    });
    setFeedback("Saved your local classification override in this browser.");
  };

  const toggleMulti = (
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    slug: string
  ) => {
    setList((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  };

  const contestLabel =
    problem.contestSlug === "smart-interviews-basic" ? "Basic" : "Primary";

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumb
          items={[
            { label: "Problems", href: "/problems" },
            {
              label: contestLabel,
              href: `/problems?contest=${encodeURIComponent(problem.contestSlug)}`,
            },
            { label: problem.title },
          ]}
        />
        <a href={problem.externalUrl} target="_blank" rel="noopener noreferrer">
          <Button variant="primary" size="sm">
            Open on Smart Interviews
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </a>
      </div>

      {/* Problem Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <ContestBadge contestSlug={problem.contestSlug} />
          <DifficultyBadge difficulty={problem.difficulty} />
          <StatusBadge status={progress.status} />
          <SourceBadge
            source={problem.classificationSource}
            verified={problem.classificationSource === "manual"}
          />
        </div>
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
          {problem.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--text-secondary)] tabular-nums">
          <span>Problem #{problem.orderIndex}</span>
          <span>Success Rate: {formatPercent(problem.successRate)}</span>
          <span>Users Tried: {problem.usersTried ?? "—"}</span>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-soft)] px-4 py-3 text-xs font-medium text-[var(--accent)]">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-[var(--accent)]/20">
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div className="flex items-start gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle>Why this problem belongs to this pattern</CardTitle>
                  <CardDescription>
                    {problem.classificationSource === "manual"
                      ? "Customized locally in your browser."
                      : problem.classificationSource === "platform_tag"
                        ? "Inferred conservatively from Smart Interviews tags."
                        : "This problem has not been classified yet."}
                  </CardDescription>
                </div>
              </div>
              <SourceBadge
                source={problem.classificationSource}
                verified={problem.classificationSource === "manual"}
              />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Data Structures
                  </div>
                  {problem.dataStructures.length === 0 ? (
                    <span className="text-xs text-[var(--text-muted)]">None assigned</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {problem.dataStructures.map((ds) => (
                        <Link
                          key={ds.slug}
                          href={`/problems?dataStructure=${encodeURIComponent(ds.slug)}`}
                        >
                          <Badge
                            variant={ds.isPrimary ? "blue" : "outline"}
                            className="hover:opacity-80 cursor-pointer"
                          >
                            {ds.name}
                            {ds.isPrimary && " · Primary"}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Algorithm Patterns
                  </div>
                  {problem.patterns.length === 0 ? (
                    <span className="text-xs text-[var(--text-muted)]">None assigned</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {problem.patterns.map((pat) => (
                        <Link
                          key={pat.slug}
                          href={`/problems?pattern=${encodeURIComponent(pat.slug)}`}
                        >
                          <Badge
                            variant={pat.isPrimary ? "info" : "default"}
                            className="hover:opacity-80 cursor-pointer"
                          >
                            {pat.name}
                            {pat.isPrimary && " · Primary"}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {problem.classificationExplanation ? (
                <div className="rounded-lg bg-[var(--surface-muted)]/70 border border-[var(--border)] p-3.5 text-sm text-[var(--text-primary)] leading-relaxed">
                  {problem.classificationExplanation}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  No written rationale is saved yet. Open the editor below to add your own notes on the pattern.
                </p>
              )}

              {problem.platformTags.length > 0 && (
                <div className="pt-3 border-t border-[var(--border)] space-y-1.5">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">
                    Original Smart Interviews Hive Tags
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {problem.platformTags.map((t) => (
                      <Badge key={t} variant="subtle">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Problem Statement</CardTitle>
              <CardDescription>
                Full problem statements stay on Smart Interviews Hive to respect original content.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-lg">
                Open this problem directly on Smart Interviews Hive to read the full statement, constraints, examples, and submit your solution.
              </p>
              <a
                href={problem.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0"
              >
                <Button variant="outline" size="sm">
                  View on Hive <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </a>
            </CardContent>
          </Card>

          {/* Collapsible Local Classification Editor */}
          <Card>
            <button
              type="button"
              onClick={() => setEditorOpen((v) => !v)}
              className="w-full p-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              aria-expanded={editorOpen}
            >
              <div>
                <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                  Customize Classification (Local)
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Override data structures, patterns, difficulty, or notes in this browser.
                </p>
              </div>
              {editorOpen ? (
                <ChevronUp className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
              )}
            </button>

            {editorOpen && (
              <CardContent className="space-y-4 pt-4 border-t border-[var(--border)]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Primary Data Structure
                    </label>
                    <Select
                      value={primaryDs}
                      onChange={(e) => setPrimaryDs(e.target.value)}
                    >
                      <option value="">None</option>
                      {DATA_STRUCTURES.map((ds) => (
                        <option key={ds.slug} value={ds.slug}>
                          {ds.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Primary Pattern
                    </label>
                    <Select
                      value={primaryPat}
                      onChange={(e) => setPrimaryPat(e.target.value)}
                    >
                      <option value="">None</option>
                      {ALGORITHM_PATTERNS.map((pat) => (
                        <option key={pat.slug} value={pat.slug}>
                          {pat.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Difficulty
                    </label>
                    <Select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                    >
                      {DIFFICULTY_LEVELS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Secondary Data Structures
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {DATA_STRUCTURES.filter((d) => d.slug !== primaryDs).map((ds) => {
                      const selected = secondaryDs.includes(ds.slug);
                      return (
                        <button
                          key={ds.slug}
                          type="button"
                          onClick={() => toggleMulti(setSecondaryDs, ds.slug)}
                          className={cn(
                            "px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer",
                            selected
                              ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                              : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                          )}
                        >
                          {ds.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Secondary Patterns
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {ALGORITHM_PATTERNS.filter((p) => p.slug !== primaryPat).map((pat) => {
                      const selected = secondaryPat.includes(pat.slug);
                      return (
                        <button
                          key={pat.slug}
                          type="button"
                          onClick={() => toggleMulti(setSecondaryPat, pat.slug)}
                          className={cn(
                            "px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer",
                            selected
                              ? "bg-[var(--info)] text-white border-[var(--info)]"
                              : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                          )}
                        >
                          {pat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Explanation
                  </label>
                  <Textarea
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    rows={3}
                    placeholder="Why do these data structures and patterns apply?"
                  />
                </div>

                <div className="flex justify-end">
                  <Button variant="primary" size="sm" onClick={handleSaveClassification}>
                    <Save className="h-3.5 w-3.5" /> Save Override
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        </div>

        {/* Right Rail */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Practice Tracker</CardTitle>
              <CardDescription>Stored locally in your browser.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  Status
                </label>
                <Select
                  value={progress.status}
                  onChange={(e) =>
                    updateProgress(baseProblem.id, {
                      status: e.target.value as PracticeStatus,
                    })
                  }
                >
                  {PRACTICE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant={progress.isBookmarked ? "secondary" : "outline"}
                  size="sm"
                  onClick={() =>
                    updateProgress(baseProblem.id, {
                      isBookmarked: !progress.isBookmarked,
                    })
                  }
                >
                  <Bookmark
                    className={cn(
                      "h-3.5 w-3.5",
                      progress.isBookmarked &&
                        "fill-[var(--accent)] text-[var(--accent)]"
                    )}
                  />
                  {progress.isBookmarked ? "Bookmarked" : "Bookmark"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    updateProgress(baseProblem.id, { incrementAttempt: true })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Log Attempt
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    updateProgress(baseProblem.id, { markRevisedNow: true })
                  }
                >
                  <RotateCw className="h-3.5 w-3.5" /> Mark Revised
                </Button>
              </div>

              <div className="pt-3 border-t border-[var(--border)] space-y-2 text-xs">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Attempts</span>
                  <strong className="text-[var(--text-primary)] tabular-nums">
                    {progress.attemptsCount}
                  </strong>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Completed</span>
                  <span className="tabular-nums">{formatDate(progress.completedAt)}</span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Last revised</span>
                  <span className="tabular-nums">{formatDate(progress.lastRevisedAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Private Notes</CardTitle>
              <CardDescription>
                Capture intuition, edge cases, and time/space complexity.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                rows={9}
                placeholder="Write your approach, observations, and complexity analysis..."
              />
              <Button
                variant="primary"
                onClick={handleSaveNote}
                className="w-full"
                size="sm"
              >
                {noteSaved ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Saved
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" /> Save Notes
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
