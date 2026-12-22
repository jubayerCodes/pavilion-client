"use client";

import { ErrorState } from "@/components/shared/states";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <ErrorState message={error.message || "Something went wrong. Please try again."} onRetry={reset} />
      </div>
    </div>
  );
}
