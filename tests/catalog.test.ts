import { describe, expect, it } from "vitest";
import { computeSummary, getAllProblems, getCatalog } from "@/lib/catalog";

describe("static catalog", () => {
  it("contains all 362 Basic and Primary problems", () => {
    const catalog = getCatalog();
    expect(catalog.totalProblems).toBe(362);
    expect(catalog.contests.basic).toBe(112);
    expect(catalog.contests.primary).toBe(250);
    expect(catalog.problems).toHaveLength(362);
  });

  it("uses unique IDs and valid plural Smart Interviews Hive URLs", () => {
    const problems = getAllProblems();
    const ids = new Set<string>();
    for (const p of problems) {
      expect(ids.has(p.id)).toBe(false);
      ids.add(p.id);
      expect(p.externalUrl).toMatch(
        /^https:\/\/hive\.smartinterviews\.in\/contests\/smart-interviews-(basic|primary)\/problems\/.+/
      );
    }
  });

  it("computes practice progress accurately", () => {
    const problems = getAllProblems();
    const first = problems[0];
    const second = problems[1];
    const summary = computeSummary({
      [first.id]: {
        status: "Solved",
        isBookmarked: true,
        attemptsCount: 1,
        completedAt: "2026-01-01T00:00:00.000Z",
        lastRevisedAt: null,
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
      [second.id]: {
        status: "Attempted",
        isBookmarked: false,
        attemptsCount: 2,
        completedAt: null,
        lastRevisedAt: null,
        updatedAt: "2026-01-02T00:00:00.000Z",
      },
    });

    expect(summary.solvedCount).toBe(1);
    expect(summary.attemptedCount).toBe(1);
    expect(summary.bookmarkedCount).toBe(1);
    expect(summary.notStartedCount).toBe(360);
  });
});
