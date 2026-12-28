import { notFound } from "next/navigation";
import { ProblemDetailClient } from "@/components/problem-detail-client";
import { getAllProblems, getProblemById } from "@/lib/catalog";

export function generateStaticParams() {
  return getAllProblems().map((problem) => ({ id: problem.slug }));
}

export default async function ProblemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const problem = getProblemById(id);

  if (!problem) {
    notFound();
  }

  return <ProblemDetailClient problem={problem} />;
}
