"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Inbox, Loader2 } from "lucide-react";
import type { ViewState } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATES: ViewState[] = ["ready", "loading", "empty", "error"];

/**
 * UI-phase helper: reads ?state=loading|empty|error|ready from the URL so every
 * screen can be reviewed in each state. Remove once real API fetching is wired in.
 */
export function usePreviewState(): ViewState {
  const params = useSearchParams();
  const s = params.get("state");
  return STATES.includes(s as ViewState) ? (s as ViewState) : "ready";
}

const ICONS = { ready: CheckCircle2, loading: Loader2, empty: Inbox, error: AlertCircle };

function StatePreviewBarInner() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = usePreviewState();

  const set = (s: ViewState) => {
    const next = new URLSearchParams(params.toString());
    if (s === "ready") next.delete("state");
    else next.set("state", s);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div className="print-hidden fixed bottom-4 left-16 z-40 flex items-center gap-1 rounded-full border border-white/60 bg-white/85 p-1 text-xs shadow-lg backdrop-blur-xl">
      <span className="hidden pl-2 pr-1 font-medium text-muted-foreground sm:inline">UI state</span>
      {STATES.map((s) => {
        const Icon = ICONS[s];
        return (
          <button
            key={s}
            type="button"
            onClick={() => set(s)}
            aria-pressed={current === s}
            className={cn(
              "flex items-center gap-1 rounded-full px-2.5 py-1.5 capitalize transition-colors",
              current === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {s}
          </button>
        );
      })}
    </div>
  );
}

export function StatePreviewBar() {
  return (
    <Suspense fallback={null}>
      <StatePreviewBarInner />
    </Suspense>
  );
}
