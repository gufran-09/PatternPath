import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="py-24 text-center space-y-4">
      <div className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text-muted)]">
        404 · Not Found
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
        Page or problem not found
      </h1>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
        The resource you requested does not exist or may have been moved.
      </p>
      <div className="pt-2">
        <Link href="/">
          <Button variant="primary" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Overview
          </Button>
        </Link>
      </div>
    </div>
  );
}
