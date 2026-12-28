export interface TaxonomyItem {
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  categoryGroup?: string;
}

export const CONTEST_DEFINITIONS = [
  {
    slug: "smart-interviews-basic",
    title: "Smart Interviews Basic",
    description: "Foundational DSA problems from Smart Interviews Basic collection.",
  },
  {
    slug: "smart-interviews-primary",
    title: "Smart Interviews Primary",
    description: "Core interview-level DSA problems from Smart Interviews Primary collection.",
  },
] as const;

export type KnownContestSlug = (typeof CONTEST_DEFINITIONS)[number]["slug"];

export const DATA_STRUCTURES: TaxonomyItem[] = [
  { slug: "arrays", name: "Arrays", description: "Contiguous linear collections and index-based problems.", sortOrder: 1 },
  { slug: "strings", name: "Strings", description: "Character sequences, pattern matching, and manipulation.", sortOrder: 2 },
  { slug: "linked-lists", name: "Linked Lists", description: "Singly, doubly, and circular linked list structures.", sortOrder: 3 },
  { slug: "stacks", name: "Stacks", description: "LIFO structures, monotonic stacks, expression evaluation.", sortOrder: 4 },
  { slug: "queues", name: "Queues", description: "FIFO structures, circular queues, level-order processing.", sortOrder: 5 },
  { slug: "deques", name: "Deques", description: "Double-ended queues and sliding window extrema.", sortOrder: 6 },
  { slug: "hash-maps", name: "Hash Maps", description: "Key-value lookup tables and frequency mapping.", sortOrder: 7 },
  { slug: "hash-sets", name: "Hash Sets", description: "Unique membership testing and fast deduplication.", sortOrder: 8 },
  { slug: "trees", name: "Trees", description: "Hierarchical binary and n-ary tree structures.", sortOrder: 9 },
  { slug: "binary-search-trees", name: "Binary Search Trees", description: "Ordered binary trees with logarithmic search properties.", sortOrder: 10 },
  { slug: "heaps", name: "Heaps", description: "Binary heap structures for min/max extraction.", sortOrder: 11 },
  { slug: "priority-queues", name: "Priority Queues", description: "Priority-ordered queues for scheduling and top-K problems.", sortOrder: 12 },
  { slug: "graphs", name: "Graphs", description: "Vertices, edges, connectivity, and network problems.", sortOrder: 13 },
  { slug: "tries", name: "Tries", description: "Prefix trees for fast string and bitwise prefix queries.", sortOrder: 14 },
  { slug: "disjoint-set-union", name: "Disjoint Set Union", description: "Union-Find with path compression and union by rank.", sortOrder: 15 },
  { slug: "matrices", name: "Matrices", description: "2D grids, traversals, rotations, and dynamic programming grids.", sortOrder: 16 },
  { slug: "recursion", name: "Recursion", description: "Self-referential subproblem decomposition.", sortOrder: 17 },
  { slug: "backtracking", name: "Backtracking", description: "Incremental search with pruning over solution spaces.", sortOrder: 18 },
];

export const ALGORITHM_PATTERNS: TaxonomyItem[] = [
  { slug: "two-pointers", name: "Two Pointers", categoryGroup: "Linear", description: "Maintain two indices traversing a sequence together.", sortOrder: 1 },
  { slug: "sliding-window", name: "Sliding Window", categoryGroup: "Linear", description: "Maintain a dynamic contiguous window over a sequence.", sortOrder: 2 },
  { slug: "prefix-sum", name: "Prefix Sum", categoryGroup: "Linear", description: "Precompute cumulative sums for O(1) range queries.", sortOrder: 3 },
  { slug: "suffix-sum", name: "Suffix Sum", categoryGroup: "Linear", description: "Precompute cumulative sums from right to left.", sortOrder: 4 },
  { slug: "binary-search", name: "Binary Search", categoryGroup: "Search & Sort", description: "Halve the search space or binary search on the answer.", sortOrder: 5 },
  { slug: "sorting", name: "Sorting", categoryGroup: "Search & Sort", description: "Order elements to simplify matching, greedy, or grouping.", sortOrder: 6 },
  { slug: "hashing", name: "Hashing", categoryGroup: "Hashing", description: "Use hash functions for fast lookup or collision grouping.", sortOrder: 7 },
  { slug: "frequency-counting", name: "Frequency Counting", categoryGroup: "Hashing", description: "Count element occurrences using maps or count arrays.", sortOrder: 8 },
  { slug: "monotonic-stack", name: "Monotonic Stack", categoryGroup: "Stacks & Queues", description: "Maintain a strictly increasing or decreasing stack.", sortOrder: 9 },
  { slug: "monotonic-queue", name: "Monotonic Queue", categoryGroup: "Stacks & Queues", description: "Maintain a monotonic deque for window min/max.", sortOrder: 10 },
  { slug: "next-greater-element", name: "Next Greater Element", categoryGroup: "Stacks & Queues", description: "Find the nearest greater element to the left or right.", sortOrder: 11 },
  { slug: "next-smaller-element", name: "Next Smaller Element", categoryGroup: "Stacks & Queues", description: "Find the nearest smaller element to the left or right.", sortOrder: 12 },
  { slug: "bfs", name: "BFS", categoryGroup: "Trees & Graphs", description: "Breadth-first traversal using a queue.", sortOrder: 13 },
  { slug: "dfs", name: "DFS", categoryGroup: "Trees & Graphs", description: "Depth-first traversal using recursion or an explicit stack.", sortOrder: 14 },
  { slug: "tree-traversal", name: "Tree Traversal", categoryGroup: "Trees & Graphs", description: "Preorder, inorder, postorder, or vertical/level traversals.", sortOrder: 15 },
  { slug: "topological-sorting", name: "Topological Sorting", categoryGroup: "Trees & Graphs", description: "Order directed acyclic graph vertices by dependency.", sortOrder: 16 },
  { slug: "shortest-path", name: "Shortest Path", categoryGroup: "Trees & Graphs", description: "Find minimum-cost paths (BFS, Dijkstra, Bellman-Ford, Floyd-Warshall).", sortOrder: 17 },
  { slug: "greedy", name: "Greedy", categoryGroup: "Optimization", description: "Make locally optimal choices leading to a global optimum.", sortOrder: 18 },
  { slug: "dynamic-programming", name: "Dynamic Programming", categoryGroup: "Optimization", description: "Memoization or tabulation over overlapping subproblems.", sortOrder: 19 },
  { slug: "divide-and-conquer", name: "Divide and Conquer", categoryGroup: "Core Paradigms", description: "Split into independent subproblems, solve, and combine.", sortOrder: 20 },
  { slug: "backtracking", name: "Backtracking", categoryGroup: "Core Paradigms", description: "Explore candidates recursively and undo invalid branches.", sortOrder: 21 },
  { slug: "bit-manipulation", name: "Bit Manipulation", categoryGroup: "Math & Bits", description: "XOR, masks, shifts, and bit-counting techniques.", sortOrder: 22 },
  { slug: "mathematical-algorithms", name: "Mathematical Algorithms", categoryGroup: "Math & Bits", description: "Number theory, modular arithmetic, combinatorics, primes.", sortOrder: 23 },
  { slug: "fast-and-slow-pointers", name: "Fast and Slow Pointers", categoryGroup: "Linear", description: "Floyd cycle detection and midpoint discovery.", sortOrder: 24 },
  { slug: "kadanes-algorithm", name: "Kadane's Algorithm", categoryGroup: "Linear", description: "Optimal subarray sum via running maximum.", sortOrder: 25 },
  { slug: "interval-problems", name: "Interval Problems", categoryGroup: "Optimization", description: "Merge, schedule, or sweep-line overlapping intervals.", sortOrder: 26 },
];

export const DATA_STRUCTURE_BY_SLUG = new Map(DATA_STRUCTURES.map((d) => [d.slug, d]));
export const DATA_STRUCTURE_BY_NAME = new Map(DATA_STRUCTURES.map((d) => [d.name.toLowerCase(), d]));
export const PATTERN_BY_SLUG = new Map(ALGORITHM_PATTERNS.map((p) => [p.slug, p]));
export const PATTERN_BY_NAME = new Map(ALGORITHM_PATTERNS.map((p) => [p.name.toLowerCase(), p]));

export const PRACTICE_STATUSES = [
  "Not Started",
  "Attempted",
  "Solved",
  "Needs Revision",
] as const;

export const DIFFICULTY_LEVELS = ["Easy", "Medium", "Hard", "Unknown"] as const;

export const CLASSIFICATION_SOURCES = [
  "unclassified",
  "manual",
  "ai",
  "platform_tag",
] as const;
