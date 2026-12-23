import { LogoMark } from "@/components/shared/logo";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const SPORTS_MOTIF = ["Football", "Cricket", "Futsal", "Badminton", "Tennis"] as const;

interface PavilionLoaderProps {
  /** Contextual status message shown under the turf arena. */
  label?: string;
  /** Optional secondary hint line. */
  description?: string;
  /** Fill the full viewport height (used for root app/loading.tsx). */
  fullScreen?: boolean;
  className?: string;
}

/** Crisp geometric football SVG used in the stadium kickoff loader. */
function TurfBallIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#ffffff" stroke="#065f46" strokeWidth="2.2" />
      {/* Center pentagon */}
      <polygon points="20,12 27,17 24.4,25 15.6,25 13,17" fill="#059669" />
      {/* Seam lines radiating to outer panels */}
      <line x1="20" y1="12" x2="20" y2="3" stroke="#065f46" strokeWidth="1.6" />
      <line x1="27" y1="17" x2="36" y2="14" stroke="#065f46" strokeWidth="1.6" />
      <line x1="24.4" y1="25" x2="31" y2="33" stroke="#065f46" strokeWidth="1.6" />
      <line x1="15.6" y1="25" x2="9" y2="33" stroke="#065f46" strokeWidth="1.6" />
      <line x1="13" y1="17" x2="4" y2="14" stroke="#065f46" strokeWidth="1.6" />
      {/* Subtle highlight arc */}
      <path d="M11 10.5A12.5 12.5 0 0 1 21 7.5" stroke="#d1fae5" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Energetic turf-motif loading screen for Pavilion.
 * Features a mowed-stripe emerald stadium pitch, overhead floodlights,
 * a bouncing kickoff football with turf impact ripples, and a live sprint progress bar.
 */
export function PavilionLoader({
  label = "Setting up the pitch...",
  description = "Locking in live turf slots across Bangladesh",
  fullScreen = false,
  className,
}: PavilionLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "relative flex w-full flex-col items-center justify-center overflow-hidden bg-stone-950 px-4 pb-16 pt-28 text-white",
        fullScreen ? "min-h-screen" : "min-h-[82vh]",
        className,
      )}
    >
      {/* Stadium turf gradient & mowed grass stripe texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-stone-950 to-emerald-900"
      />
      <div aria-hidden="true" className="turf-stripes absolute inset-0 opacity-60" />

      {/* Overhead stadium floodlight glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 size-96 rounded-full bg-emerald-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 size-96 rounded-full bg-emerald-500/15 blur-3xl"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        {/* Live stadium badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/35 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold tracking-wider text-emerald-200 uppercase backdrop-blur-md">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full rounded-full bg-emerald-300 opacity-75 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          Matchday Ready
        </div>

        {/* Illuminated Mini Turf Pitch + Bouncing Kickoff Ball */}
        <div className="relative mt-7 flex h-44 w-72 items-center justify-center overflow-hidden rounded-2xl border border-emerald-300/40 bg-emerald-800/80 shadow-2xl shadow-emerald-950/80 ring-1 ring-white/15 sm:w-80">
          {/* Mowed grass bands inside the pitch */}
          <div aria-hidden="true" className="turf-stripes absolute inset-0 opacity-100" />

          {/* Diagonal stadium floodlight sweep */}
          <div
            aria-hidden="true"
            className="animate-pavilion-sheen pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />

          {/* Crisp white chalk pitch markings */}
          <svg
            viewBox="0 0 320 176"
            fill="none"
            className="absolute inset-0 size-full p-3"
            aria-hidden="true"
          >
            {/* Outer touchline */}
            <rect x="4" y="4" width="312" height="168" rx="8" stroke="rgba(255,255,255,0.75)" strokeWidth="2" />
            {/* Halfway line */}
            <line x1="160" y1="4" x2="160" y2="172" stroke="rgba(167,243,208,0.65)" strokeWidth="2" />
            {/* Center circle */}
            <circle cx="160" cy="88" r="28" stroke="rgba(255,255,255,0.75)" strokeWidth="2" />
            <circle cx="160" cy="88" r="3" fill="rgba(255,255,255,0.9)" />
            {/* Left penalty & goal box */}
            <rect x="4" y="42" width="44" height="92" stroke="rgba(167,243,208,0.65)" strokeWidth="1.8" />
            <rect x="4" y="64" width="18" height="48" stroke="rgba(255,255,255,0.75)" strokeWidth="1.8" />
            {/* Right penalty & goal box */}
            <rect x="272" y="42" width="44" height="92" stroke="rgba(167,243,208,0.65)" strokeWidth="1.8" />
            <rect x="298" y="64" width="18" height="48" stroke="rgba(255,255,255,0.75)" strokeWidth="1.8" />
          </svg>

          {/* Expanding turf impact ripples at the center spot */}
          <span
            aria-hidden="true"
            className="animate-pavilion-ring pointer-events-none absolute top-[58%] size-14 rounded-full border-2 border-emerald-200/80"
          />

          {/* Dynamic turf shadow underneath the bouncing ball */}
          <span
            aria-hidden="true"
            className="animate-pavilion-shadow pointer-events-none absolute top-[67%] h-2.5 w-11 rounded-full bg-stone-950/75 blur-[2px]"
          />

          {/* Energetic bouncing & spinning kickoff ball */}
          <div className="animate-pavilion-bounce relative z-10 mt-5">
            <TurfBallIcon className="animate-pavilion-spin size-11 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]" />
          </div>
        </div>

        {/* Brand mark & energetic copy */}
        <div className="mt-7 flex items-center gap-2.5">
          <LogoMark className="size-8 ring-2 ring-white/25 rounded-[9px]" />
          <span className="font-heading text-2xl font-extrabold tracking-tight text-white">Pavilion</span>
        </div>

        <p className="mt-2 font-heading text-base font-semibold text-emerald-100">{label}</p>
        <p className="mt-1 text-xs text-white/70">{description}</p>

        {/* Continuous sprint progress bar */}
        <div
          aria-hidden="true"
          className="mt-5 h-2 w-56 overflow-hidden rounded-full bg-white/15 ring-1 ring-white/20"
        >
          <div className="animate-pavilion-sweep h-full w-2/5 rounded-full bg-gradient-to-r from-emerald-400 via-emerald-200 to-amber-300" />
        </div>

        {/* Staggered sport motif chips */}
        <div aria-hidden="true" className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {SPORTS_MOTIF.map((sport, idx) => (
            <span
              key={sport}
              style={{ animationDelay: `${idx * 160}ms` }}
              className="animate-pavilion-chip rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-sm"
            >
              {sport}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Landing-page loading handler: uses the energetic turf kickoff arena loader
 * so the user gets an immediate, stadium-aligned first impression on `/`.
 */
export function LandingSkeleton() {
  return (
    <PavilionLoader
      label="Setting up the pitch..."
      description="Loading verified football, cricket, futsal & badminton turfs"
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
