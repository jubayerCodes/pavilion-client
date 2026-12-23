"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, CheckCircle2, Search, Trophy } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TurfCard, TurfCardSkeleton } from "@/features/turfs/components/turf-card";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { LandingSkeleton } from "@/components/shared/page-loader";
import { usePreviewState } from "@/components/shared/state-preview";
import { useTurfMeta } from "@/hooks/use-turf-meta";
import { fetchTurfs } from "@/features/turfs/api";
import { cn } from "@/lib/utils";

const HERO_TURF_BG = "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=1800&q=80";

function LandingContent() {
  const router = useRouter();
  const previewState = usePreviewState();
  const { activeCities, sports } = useTurfMeta();
  const [city, setCity] = useState("all");
  const [sport, setSport] = useState("all");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["turfs", "featured"],
    queryFn: () => fetchTurfs({ limit: 4, sort: "newest" }),
  });

  if (previewState === "loading") {
    return <LandingSkeleton />;
  }

  const featured = data?.data ?? [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (city !== "all") qs.set("city", city);
    if (sport !== "all") qs.set("sport", sport);
    if (date) qs.set("date", date);
    router.push(`/turfs${qs.toString() ? `?${qs.toString()}` : ""}`);
  };

  return (
    <div>
      {/* Full-bleed Turf Background Hero with Glossy Glassmorphism Controls */}
      <section className="relative overflow-hidden bg-stone-950">
        <div
          aria-hidden="true"
          className="absolute inset-0 scale-105 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${HERO_TURF_BG})` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#022c22]/85 via-stone-950/70 to-[#064e3b]/80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/10 to-transparent"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 md:pb-24 md:pt-36 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-xs font-semibold tracking-wide text-white shadow-sm backdrop-blur-md">
              <Trophy className="size-3.5 text-emerald-300" />
              Verified sports arenas across Bangladesh
            </span>

            <h1 className="mt-6 font-heading text-4xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl md:text-6xl md:leading-[1.1]">
              Book your game, not the hassle.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              Compare verified football, cricket, futsal, badminton, and tennis turfs across Dhaka, Chattogram, and
              Sylhet. Pick 1 to 3 consecutive hours and confirm online.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-10 grid max-w-4xl grid-cols-1 items-end gap-3 rounded-2xl border border-white/30 bg-white/15 p-4 shadow-2xl ring-1 ring-white/20 backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <label className="mb-1.5 block px-1 text-left text-xs font-semibold text-white/90">City</label>
              <Select value={city} onValueChange={(v) => setCity(v ?? "all")}>
                <SelectTrigger className="h-11 w-full border-white/30 bg-white/20 text-white backdrop-blur-md hover:bg-white/25 focus-visible:border-emerald-300 focus-visible:ring-emerald-300/40 [&_svg]:text-white/80">
                  <SelectValue>{city === "all" ? "All cities" : city}</SelectValue>
                </SelectTrigger>
                <SelectContent className="border-white/50 bg-white/85 shadow-xl backdrop-blur-xl">
                  <SelectItem value="all">All cities</SelectItem>
                  {activeCities.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-3">
              <label className="mb-1.5 block px-1 text-left text-xs font-semibold text-white/90">Sport</label>
              <Select value={sport} onValueChange={(v) => setSport(v ?? "all")}>
                <SelectTrigger className="h-11 w-full border-white/30 bg-white/20 text-white backdrop-blur-md hover:bg-white/25 focus-visible:border-emerald-300 focus-visible:ring-emerald-300/40 [&_svg]:text-white/80">
                  <SelectValue>{sport === "all" ? "All sports" : sport}</SelectValue>
                </SelectTrigger>
                <SelectContent className="border-white/50 bg-white/85 shadow-xl backdrop-blur-xl">
                  <SelectItem value="all">All sports</SelectItem>
                  {sports.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="hero-date" className="mb-1.5 block px-1 text-left text-xs font-semibold text-white/90">
                Date
              </label>
              <Input
                id="hero-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-11 border-white/30 bg-white/20 text-white tabular-nums backdrop-blur-md hover:bg-white/25 focus-visible:border-emerald-300 focus-visible:ring-emerald-300/40 [color-scheme:dark]"
              />
            </div>

            <div className="lg:col-span-2">
              <Button
                type="submit"
                size="lg"
                className="h-11 w-full bg-[#059669] text-white shadow-lg shadow-emerald-950/30 hover:bg-[#047857]"
              >
                <Search className="size-4" /> Search
              </Button>
            </div>
          </form>

          <div
            className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
            role="group"
            aria-label="Sport categories"
          >
            {sports.map((s, idx) => (
              <Link
                key={s}
                href={`/turfs?sport=${encodeURIComponent(s)}`}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold text-white shadow-sm backdrop-blur-md transition-all duration-150",
                  idx === 0
                    ? "border-emerald-300/70 bg-emerald-500/35 hover:bg-emerald-500/50"
                    : "border-white/25 bg-white/12 hover:border-white/50 hover:bg-white/25",
                )}
              >
                {s}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Turfs */}
      <section id="featured-turfs" className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">Featured turfs</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Top-rated pitches with live hourly availability across Bangladesh.
              </p>
            </div>
            <Link
              href="/turfs"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-secondary-foreground"
            >
              Browse all turfs <ArrowRight className="size-4" />
            </Link>
          </div>

          {isLoading && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <TurfCardSkeleton key={i} />
              ))}
            </div>
          )}
          {isError && <ErrorState message="Could not load featured turfs." onRetry={() => void refetch()} />}
          {!isLoading && !isError && featured.length === 0 && (
            <Card>
              <EmptyState
                icon={Trophy}
                title="No featured turfs yet"
                description="Check back soon or browse all available arenas."
                action={
                  <Link href="/turfs" className={buttonVariants()}>
                    Browse turfs
                  </Link>
                }
              />
            </Card>
          )}
          {!isLoading && !isError && featured.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((t) => (
                <TurfCard key={t.id} turf={t} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">How it works</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              From finding a pitch to kick-off in three straightforward steps.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: "Find a turf",
                desc: "Filter verified venues by city, sport, surface quality, and hourly rate.",
              },
              {
                icon: CalendarDays,
                title: "Pick your hours and pay",
                desc: "Select 1 to 3 consecutive hours from the live schedule and pay securely via SSLCommerz.",
              },
              {
                icon: CheckCircle2,
                title: "Show up and play",
                desc: "Your slot is locked in with the venue manager. Automatic refunds apply if declined.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="gap-4 p-6">
                  <div className="flex size-11 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
          <div>
            <p className="font-heading text-3xl font-bold text-foreground tabular-nums">{data?.meta.total ?? 10}+</p>
            <p className="mt-1 text-sm text-muted-foreground">Verified turfs &amp; courts</p>
          </div>
          <div>
            <p className="font-heading text-3xl font-bold text-foreground tabular-nums">{activeCities.length || 5}</p>
            <p className="mt-1 text-sm text-muted-foreground">Cities across Bangladesh</p>
          </div>
          <div>
            <p className="font-heading text-3xl font-bold text-foreground tabular-nums">1–3 hrs</p>
            <p className="mt-1 text-sm text-muted-foreground">Flexible consecutive booking</p>
          </div>
          <div>
            <p className="font-heading text-3xl font-bold text-[#059669] tabular-nums">100%</p>
            <p className="mt-1 text-sm text-muted-foreground">Overlap-free slot protection</p>
          </div>
        </div>
      </section>

      {/* Owner CTA Band */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-[#059669] bg-secondary p-8 md:flex-row md:items-center md:p-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-secondary-foreground sm:text-3xl">
              Own a turf? List it on Pavilion
            </h2>
            <p className="text-base text-secondary-foreground/90">
              Accept online bookings, track payouts in real time, and prevent double bookings with automated slot holds.
            </p>
          </div>
          <Link href="/register?role=OWNER" className={buttonVariants({ size: "lg", className: "shrink-0" })}>
            List your turf <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function LandingPage() {
  return (
    <Suspense fallback={<LandingSkeleton />}>
      <LandingContent />
    </Suspense>
  );
}
