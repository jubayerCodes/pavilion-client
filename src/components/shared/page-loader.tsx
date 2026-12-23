import { LogoMark } from "@/components/shared/logo";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface PavilionLoaderProps {
  /** Contextual status message shown beneath the logo mark. */
  label?: string;
  /** Optional secondary hint line. */
  description?: string;
  /** Fill the full viewport height (used for root app/loading.tsx). */
  fullScreen?: boolean;
  className?: string;
}

/**
 * Clean, centered loading screen for Pavilion.
 * Shows the Pavilion mark inside a subtle rotating emerald ring with a slim progress bar.
 */
export function PavilionLoader({
  label = "Loading...",
  description,
  fullScreen = false,
  className,
}: PavilionLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex w-full flex-col items-center justify-center bg-background px-4 py-16 text-foreground",
        fullScreen ? "min-h-screen" : "min-h-[65vh]",
        className,
      )}
    >
      <div className="flex flex-col items-center text-center">
        {/* Centered brand mark with subtle rotating emerald ring */}
        <div className="relative flex size-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-secondary border-t-primary motion-safe:animate-spin"
          />
          <LogoMark className="size-9 rounded-[10px] shadow-xs" />
        </div>

        <p className="mt-5 font-heading text-sm font-semibold tracking-tight text-foreground">{label}</p>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}

        {/* Slim emerald indeterminate progress bar */}
        <div aria-hidden="true" className="mt-4 h-1 w-36 overflow-hidden rounded-full bg-secondary">
          <div className="animate-pavilion-sweep h-full w-2/5 rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}

/**
 * Landing-page loading handler.
 */
export function LandingSkeleton() {
  return (
    <PavilionLoader
      label="Loading Pavilion..."
      description="Finding verified turfs near you"
    />
  );
}

/**
 * Dashboard content-area skeleton (used inside the dashboard shell and non-shell RoleGuard pages).
 */
export function DashboardPageSkeleton({ label = "Loading dashboard..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      className="mx-auto w-full max-w-6xl space-y-6"
    >
      {/* Page header row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-52 rounded-lg" />
          <Skeleton className="h-4 w-72 max-w-[70vw] rounded-md" />
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>

      {/* 4 KPI cards matching the real dashboard stat card geometry */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="flex-row items-center gap-3.5 p-5 shadow-none">
            <Skeleton className="size-10 shrink-0 rounded-lg bg-secondary" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3.5 w-20 rounded" />
              <Skeleton className="h-6 w-14 rounded" />
            </div>
          </Card>
        ))}
      </div>

      {/* Main 2-column content panels matching overview layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="space-y-4 p-6 shadow-none lg:col-span-3">
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-40 rounded" />
            <Skeleton className="h-3.5 w-56 rounded" />
          </div>
          <Skeleton className="h-52 w-full rounded-xl" />
        </Card>
        <Card className="space-y-4 p-6 shadow-none lg:col-span-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-32 rounded" />
            <Skeleton className="h-4 w-14 rounded" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg border border-border/60 p-3">
                <Skeleton className="size-9 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-3/4 rounded" />
                  <Skeleton className="h-3 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/**
 * Full dashboard app-shell skeleton matching DashboardShell (sidebar + top bar + main content).
 * Prevents a jarring empty screen while session verification or route transitions complete.
 */
export function DashboardShellSkeleton({ label = "Loading dashboard..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      className="relative flex min-h-screen bg-background"
    >
      {/* Subtle top-edge progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-secondary"
      >
        <div className="animate-pavilion-sweep h-full w-1/3 bg-primary" />
      </div>

      {/* Sidebar skeleton */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-sidebar lg:block">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-border px-5">
            <div className="flex items-center gap-2.5">
              <LogoMark className="size-8" />
              <span className="font-heading text-lg font-extrabold tracking-tight text-foreground">Pavilion</span>
            </div>
            <Skeleton className="h-5 w-14 rounded-full bg-secondary" />
          </div>

          <div className="flex-1 space-y-1.5 p-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5",
                  i === 0 ? "bg-sidebar-accent/70" : "",
                )}
              >
                <Skeleton className="size-5 shrink-0 rounded-md" />
                <Skeleton className={cn("h-4 rounded", i === 0 ? "w-24" : i % 2 === 0 ? "w-28" : "w-20")} />
              </div>
            ))}
          </div>

          <div className="border-t border-border p-3">
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Skeleton className="size-8 rounded-lg lg:hidden" />
            <Skeleton className="h-4 w-28 rounded lg:hidden" />
          </div>
          <Skeleton className="size-8 rounded-full" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <DashboardPageSkeleton label={label} />
        </main>
      </div>
    </div>
  );
}

/**
 * Auth card loading skeleton matching /login and /register.
 */
export function AuthPageSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading authentication form"
      className="flex min-h-[70vh] items-center justify-center px-4 py-12"
    >
      <Card className="w-full max-w-md space-y-5 overflow-hidden p-8">
        <div
          aria-hidden="true"
          className="h-1.5 w-full overflow-hidden rounded-full bg-secondary ring-1 ring-primary/15"
        >
          <div className="animate-pavilion-sweep h-full w-2/5 rounded-full bg-primary" />
        </div>
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl border border-primary/20 bg-secondary">
            <LogoMark className="size-7" />
          </div>
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
      </Card>
    </div>
  );
}
