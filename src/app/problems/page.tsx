import * as React from "react";
import { ProblemsExplorer } from "@/components/problems-explorer";

export default function ProblemsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-sm text-[var(--text-secondary)]">
          Loading problem explorer...
        </div>
      }
    >
      <ProblemsExplorer />
    </React.Suspense>
  );
}
