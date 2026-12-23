"use client";

import { Suspense, use } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { TurfForm } from "@/features/turfs/components/turf-form";
import { ErrorState } from "@/components/shared/states";
import { fetchTurfById } from "@/features/turfs/api";

function EditTurfInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["turfs", "detail", id],
    queryFn: () => fetchTurfById(id),
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "Could not load turf."}
        onRetry={() => void refetch()}
      />
    );
  }

  return <TurfForm initial={data} />;
}

export default function OwnerEditTurfPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <EditTurfInner params={params} />
    </Suspense>
  );
}
