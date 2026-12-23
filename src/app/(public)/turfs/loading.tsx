import { Skeleton } from "@/components/ui/skeleton";
import { TurfCardSkeleton } from "@/features/turfs/components/turf-card";

export default function TurfsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-busy="true">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-2 h-4 w-72" />
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <Skeleton className="hidden h-96 rounded-xl lg:block" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <TurfCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
