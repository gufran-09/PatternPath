import { ALGORITHM_PATTERNS } from "@/lib/taxonomy";
import { PatternsExplorerClient } from "@/components/patterns-explorer-client";

export default function PatternsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
          Explore Algorithm Patterns
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Build pattern recognition by grouping Smart Interviews problems around core problem-solving techniques.
        </p>
      </div>

      <PatternsExplorerClient patterns={ALGORITHM_PATTERNS} />
    </div>
  );
}
