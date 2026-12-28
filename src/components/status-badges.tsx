import { Badge } from "@/components/ui/badge";
import type {
  ClassificationSource,
  Difficulty,
  PracticeStatus,
} from "@/lib/types";

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  switch (difficulty) {
    case "Easy":
      return <Badge variant="emerald">Easy</Badge>;
    case "Medium":
      return <Badge variant="amber">Medium</Badge>;
    case "Hard":
      return <Badge variant="rose">Hard</Badge>;
    default:
      return <Badge variant="subtle">Unknown</Badge>;
  }
}

export function StatusBadge({ status }: { status: PracticeStatus }) {
  switch (status) {
    case "Solved":
      return <Badge variant="emerald">Solved</Badge>;
    case "Attempted":
      return <Badge variant="info">Attempted</Badge>;
    case "Needs Revision":
      return <Badge variant="amber">Needs Revision</Badge>;
    default:
      return <Badge variant="outline">Not Started</Badge>;
  }
}

export function ContestBadge({ contestSlug }: { contestSlug: string }) {
  if (contestSlug === "smart-interviews-basic") {
    return <Badge variant="info">Basic</Badge>;
  }
  if (contestSlug === "smart-interviews-primary") {
    return <Badge variant="blue">Primary</Badge>;
  }
  return <Badge variant="default">{contestSlug}</Badge>;
}

export function SourceBadge({
  source,
  verified,
}: {
  source: ClassificationSource;
  verified?: boolean;
}) {
  if (source === "manual") {
    return <Badge variant="emerald">{verified ? "Verified" : "Manual"}</Badge>;
  }
  if (source === "ai") {
    return <Badge variant="violet">{verified ? "AI · Verified" : "AI Classified"}</Badge>;
  }
  if (source === "platform_tag") {
    return <Badge variant="amber">Tag-based</Badge>;
  }
  return <Badge variant="outline">Unclassified</Badge>;
}
