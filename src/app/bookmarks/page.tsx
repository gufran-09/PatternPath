import * as React from "react";
import { ProblemsExplorer } from "@/components/problems-explorer";

export default function BookmarksPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-sm text-[var(--text-secondary)]">
          Loading bookmarked problems...
        </div>
      }
    >
      <ProblemsExplorer
        presetBookmarked
        title="Bookmarks"
        description="Problems you saved for quick revision and focused interview prep."
      />
    </React.Suspense>
  );
}
