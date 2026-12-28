export type PracticeStatus =
  | "Not Started"
  | "Attempted"
  | "Solved"
  | "Needs Revision";

export type Difficulty = "Easy" | "Medium" | "Hard" | "Unknown";

export type ClassificationSource =
  | "unclassified"
  | "manual"
  | "ai"
  | "platform_tag";

export interface ClassificationLabel {
  slug: string;
  name: string;
  isPrimary: boolean;
}

export interface CatalogProblem {
  id: string;
  contestSlug: string;
  contestTitle: string;
  slug: string;
  title: string;
  orderIndex: number;
  maxScore: number | null;
  successRate: number | null;
  usersTried: number | null;
  platformTags: string[];
  externalUrl: string;
  difficulty: Difficulty;
  dataStructures: ClassificationLabel[];
  patterns: ClassificationLabel[];
  classificationExplanation: string | null;
  classificationSource: ClassificationSource;
}

export interface CatalogData {
  generatedAt: string;
  contests: {
    basic: number;
    primary: number;
  };
  totalProblems: number;
  problems: CatalogProblem[];
}

export interface UserProgressEntry {
  status: PracticeStatus;
  isBookmarked: boolean;
  attemptsCount: number;
  completedAt: string | null;
  lastRevisedAt: string | null;
  updatedAt: string;
}

export interface UserClassificationOverride {
  primaryDataStructure: string | null;
  secondaryDataStructures: string[];
  primaryPattern: string | null;
  secondaryPatterns: string[];
  difficulty: Difficulty;
  explanation: string | null;
  updatedAt: string;
}

export interface UserStateSnapshot {
  version: 1;
  exportedAt: string;
  progress: Record<string, UserProgressEntry>;
  notes: Record<string, string>;
  overrides: Record<string, UserClassificationOverride>;
}
