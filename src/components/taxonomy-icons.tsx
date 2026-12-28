import * as React from "react";
import {
  ArrowLeftRight,
  Binary,
  Blocks,
  Boxes,
  Calculator,
  Compass,
  Cpu,
  GitBranch,
  GitFork,
  Grid3x3,
  Hash,
  Layers,
  Link2,
  List,
  ListOrdered,
  Network,
  Repeat,
  Route,
  Search,
  Sigma,
  SlidersHorizontal,
  Split,
  TrendingUp,
  Undo2,
  Waypoints,
  Workflow,
  Zap,
} from "lucide-react";

const DS_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  arrays: List,
  strings: Hash,
  "linked-lists": Link2,
  stacks: Layers,
  queues: ListOrdered,
  deques: ArrowLeftRight,
  "hash-maps": Boxes,
  "hash-sets": Blocks,
  trees: GitBranch,
  "binary-search-trees": GitFork,
  heaps: TrendingUp,
  "priority-queues": SlidersHorizontal,
  graphs: Network,
  tries: Waypoints,
  "disjoint-set-union": Workflow,
  matrices: Grid3x3,
  recursion: Repeat,
  backtracking: Undo2,
};

const PATTERN_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "two-pointers": ArrowLeftRight,
  "sliding-window": SlidersHorizontal,
  "prefix-sum": Sigma,
  "suffix-sum": Sigma,
  "binary-search": Search,
  sorting: ListOrdered,
  hashing: Hash,
  "frequency-counting": Blocks,
  "monotonic-stack": Layers,
  "monotonic-queue": ListOrdered,
  "next-greater-element": TrendingUp,
  "next-smaller-element": TrendingUp,
  bfs: Compass,
  dfs: Route,
  "tree-traversal": GitBranch,
  "topological-sorting": Workflow,
  "shortest-path": Route,
  greedy: Zap,
  "dynamic-programming": Cpu,
  "divide-and-conquer": Split,
  backtracking: Undo2,
  "bit-manipulation": Binary,
  "mathematical-algorithms": Calculator,
  "fast-and-slow-pointers": ArrowLeftRight,
  "kadanes-algorithm": TrendingUp,
  "interval-problems": SlidersHorizontal,
};

export function DataStructureIcon({
  slug,
  className = "h-4 w-4",
}: {
  slug: string;
  className?: string;
}) {
  const Icon = DS_ICON_MAP[slug] ?? Blocks;
  return <Icon className={className} />;
}

export function PatternIcon({
  slug,
  className = "h-4 w-4",
}: {
  slug: string;
  className?: string;
}) {
  const Icon = PATTERN_ICON_MAP[slug] ?? GitBranch;
  return <Icon className={className} />;
}
