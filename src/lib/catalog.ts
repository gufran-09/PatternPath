import rawCatalog from "@/data/catalog.json";
import { ALGORITHM_PATTERNS, DATA_STRUCTURES } from "@/lib/taxonomy";
import type { CatalogData, CatalogProblem, UserProgressEntry } from "@/lib/types";

const catalog = rawCatalog as CatalogData;

export function getCatalog(): CatalogData {
  return catalog;
}

export function getAllProblems(): CatalogProblem[] {
  return catalog.problems;
}

export function getProblemById(id: string): CatalogProblem | undefined {
  return catalog.problems.find((p) => p.id === id || p.slug === id);
}

export function getAvailableTags(): string[] {
  const set = new Set<string>();
  for (const p of catalog.problems) {
    for (const t of p.platformTags) set.add(t);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export interface TopicStat {
  slug: string;
  name: string;
  categoryGroup?: string;
  total: number;
  solved: number;
  attempted: number;
  needsRevision: number;
  completionPct: number;
}

export interface ComputedSummary {
  totalProblems: number;
  basicCount: number;
  primaryCount: number;
  solvedCount: number;
  attemptedCount: number;
  needsRevisionCount: number;
  notStartedCount: number;
  bookmarkedCount: number;
  classifiedCount: number;
  overallCompletionPct: number;
  classificationPct: number;
  dataStructureStats: TopicStat[];
  patternStats: TopicStat[];
}

export function computeSummary(
  progressMap: Record<string, UserProgressEntry>
): ComputedSummary {
  const problems = catalog.problems;
  let solvedCount = 0;
  let attemptedCount = 0;
  let needsRevisionCount = 0;
  let bookmarkedCount = 0;
  let classifiedCount = 0;

  const dsMap = new Map<string, TopicStat>(
    DATA_STRUCTURES.map((d) => [
      d.slug,
      {
        slug: d.slug,
        name: d.name,
        total: 0,
        solved: 0,
        attempted: 0,
        needsRevision: 0,
        completionPct: 0,
      },
    ])
  );

  const patMap = new Map<string, TopicStat>(
    ALGORITHM_PATTERNS.map((p) => [
      p.slug,
      {
        slug: p.slug,
        name: p.name,
        categoryGroup: p.categoryGroup,
        total: 0,
        solved: 0,
        attempted: 0,
        needsRevision: 0,
        completionPct: 0,
      },
    ])
  );

  for (const problem of problems) {
    const entry = progressMap[problem.id];
    const status = entry?.status ?? "Not Started";
    if (status === "Solved") solvedCount += 1;
    else if (status === "Attempted") attemptedCount += 1;
    else if (status === "Needs Revision") needsRevisionCount += 1;
    if (entry?.isBookmarked) bookmarkedCount += 1;
    if (problem.classificationSource !== "unclassified") classifiedCount += 1;

    for (const ds of problem.dataStructures) {
      const stat = dsMap.get(ds.slug);
      if (!stat) continue;
      stat.total += 1;
      if (status === "Solved") stat.solved += 1;
      else if (status === "Attempted") stat.attempted += 1;
      else if (status === "Needs Revision") stat.needsRevision += 1;
    }

    for (const pat of problem.patterns) {
      const stat = patMap.get(pat.slug);
      if (!stat) continue;
      stat.total += 1;
      if (status === "Solved") stat.solved += 1;
      else if (status === "Attempted") stat.attempted += 1;
      else if (status === "Needs Revision") stat.needsRevision += 1;
    }
  }

  const finalize = (stat: TopicStat): TopicStat => ({
    ...stat,
    completionPct: stat.total > 0 ? (stat.solved / stat.total) * 100 : 0,
  });

  const totalProblems = problems.length;
  return {
    totalProblems,
    basicCount: catalog.contests.basic,
    primaryCount: catalog.contests.primary,
    solvedCount,
    attemptedCount,
    needsRevisionCount,
    notStartedCount: Math.max(
      0,
      totalProblems - solvedCount - attemptedCount - needsRevisionCount
    ),
    bookmarkedCount,
    classifiedCount,
    overallCompletionPct: totalProblems > 0 ? (solvedCount / totalProblems) * 100 : 0,
    classificationPct: totalProblems > 0 ? (classifiedCount / totalProblems) * 100 : 0,
    dataStructureStats: Array.from(dsMap.values()).map(finalize),
    patternStats: Array.from(patMap.values()).map(finalize),
  };
}
