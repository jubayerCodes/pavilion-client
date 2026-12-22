"use client";

import { ErrorState } from "@/components/shared/states";

export default function TurfsError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <ErrorState message={error.message || "Something went wrong. Please try again."} onRetry={reset} />
    </div>
  );
}
