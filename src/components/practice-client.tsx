"use client";

import * as React from "react";
import { CheckCircle2, Clock, Layers, RotateCcw } from "lucide-react";
import { ProblemsExplorer } from "@/components/problems-explorer";
import { StatCard } from "@/components/ui/stat-card";
import { computeSummary } from "@/lib/catalog";
import { useUserState } from "@/lib/user-store";
import { formatPercent } from "@/lib/utils";

export function PracticeClient() {
  const { state } = useUserState();
  const summary = React.useMemo(
    () => computeSummary(state.progress),
    [state.progress]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Problems"
          value={summary.totalProblems}
          detail={`${summary.basicCount} Basic · ${summary.primaryCount} Primary`}
          icon={<Layers className="h-4 w-4" />}
        />
        <StatCard
          label="Solved"
          value={summary.solvedCount}
          detail={`${formatPercent(summary.overallCompletionPct)} completion`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="success"
        />
        <StatCard
          label="In Progress"
          value={summary.attemptedCount}
          detail="Currently attempted"
          icon={<Clock className="h-4 w-4" />}
          tone="info"
        />
        <StatCard
          label="Needs Revision"
          value={summary.needsRevisionCount}
          detail="Scheduled for review"
          icon={<RotateCcw className="h-4 w-4" />}
          tone="warning"
        />
      </div>

      <React.Suspense
        fallback={
          <div className="p-8 text-sm text-[var(--text-secondary)]">
            Loading practice queue...
          </div>
        }
      >
        <ProblemsExplorer
          title="My Practice"
          description="Track your progress, update problem statuses, and focus on unsolved or revision problems."
        />
      </React.Suspense>
    </div>
  );
}
