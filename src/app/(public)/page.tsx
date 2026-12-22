"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, CheckCircle2, MapPin, Search, ShieldCheck, Trophy } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TurfCard, TurfCardSkeleton } from "@/components/shared/turf-card";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { CITIES, SPORTS, turfs } from "@/mocks/data";

function LandingContent() {
  const router = useRouter();
  const state = usePreviewState();
  const [city, setCity] = useState("all");
  const [sport, setSport] = useState("all");
  const [date, setDate] = useState("2026-12-26");

  const featured = turfs.filter((t) => t.isActive).slice(0, 4);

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
      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-emerald-50/90 to-background">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-medium text-secondary-foreground">
              <Trophy className="size-3.5 text-primary" /> Sports arenas across Bangladesh
            </span>
            <h1 className="mt-5 font-heading text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Book your game, not the hassle.
            </h1>
            <p className="mt-4 text-base text-muted-foreground md:text-lg">
              Browse verified football, cricket, futsal, badminton and tennis arenas. Pick 1 to 3 consecutive hours and
              pay online with instant confirmation.
            </p>
          </div>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 max-w-4xl rounded-2xl border bg-card p-3 shadow-sm sm:p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">City</label>
                <Select value={city} onValueChange={(v) => setCity(v ?? "all")}>
                  <SelectTrigger className="h-10 w-full">
                    <SelectValue placeholder="All cities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All cities</SelectItem>
                    {CITIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Sport</label>
                <Select value={sport} onValueChange={(v) => setSport(v ?? "all")}>
                  <SelectTrigger className="h-10 w-full">
                    <SelectValue placeholder="All sports" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All sports</SelectItem>
                    {SPORTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="hero-date" className="mb-1 block text-xs font-medium text-muted-foreground">
                  Date
                </label>
                <Input
                  id="hero-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" size="lg" className="h-10 w-full px-6">
                  <Search className="size-4" /> Search
                </Button>
              </div>
            </div>
          </form>

          {/* Sport category chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {SPORTS.map((s) => (
              <Link
                key={s}
                href={`/turfs?sport=${encodeURIComponent(s)}`}
                className="rounded-full border bg-card px-4 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-secondary hover:text-secondary-foreground"
              >
                {s}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured turfs */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">Featured turfs</h2>
            <p className="mt-1 text-sm text-muted-foreground">Popular venues ready for your next match.</p>
          </div>
          <Link href="/turfs" className={buttonVariants({ variant: "outline", size: "sm" })}>
            View all <ArrowRight className="size-4" />
          </Link>
        </div>

        {state === "loading" && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <TurfCardSkeleton key={i} />
            ))}
          </div>
        )}
        {state === "empty" && (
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
        {state === "error" && (
          <ErrorState message="Could not load featured turfs." onRetry={() => router.refresh()} />
        )}
        {state === "ready" && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((t) => (
              <TurfCard key={t.id} turf={t} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-bold tracking-tight">How it works</h2>
            <p className="mt-1 text-sm text-muted-foreground">Three simple steps from finding a pitch to kickoff.</p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: MapPin,
                step: "01",
                title: "Find a turf",
                desc: "Filter by city, sport, price and amenities. See real hourly availability.",
              },
              {
                icon: CalendarDays,
                step: "02",
                title: "Pick your hours & pay",
                desc: "Select 1 to 3 consecutive hours. Your slot is held for 10 minutes while you pay via SSLCommerz.",
              },
              {
                icon: CheckCircle2,
                step: "03",
                title: "Show up and play",
                desc: "The turf owner approves your booking. Automatic refunds apply if a booking is declined.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Icon className="size-5" />
                    </div>
                    <span className="font-heading text-sm font-bold text-muted-foreground tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{item.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border bg-card p-6 text-center md:grid-cols-4 md:p-8">
          {[
            { value: "24+", label: "Verified arenas" },
            { value: "5", label: "Cities covered" },
            { value: "1,200+", label: "Hours booked" },
            { value: "100%", label: "Overlap-free slots" },
          ].map((s) => (
            <div key={s.label}>
              <p className="font-heading text-3xl font-bold text-primary tabular-nums">{s.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Owner CTA band */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-emerald-200 bg-secondary p-8 md:flex-row md:items-center md:p-10">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <ShieldCheck className="size-4" /> For turf owners
            </span>
            <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground">
              Own a turf? List it on Pavilion
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Manage your hourly slots, approve paid requests and track earnings from one dashboard — with zero double
              bookings.
            </p>
          </div>
          <Link href="/register?role=OWNER" className={buttonVariants({ size: "lg" })}>
            List my turf <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function LandingPage() {
  return (
    <Suspense fallback={null}>
      <LandingContent />
    </Suspense>
  );
}
