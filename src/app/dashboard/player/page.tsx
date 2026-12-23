"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarCheck, CalendarClock, CheckCircle2, CreditCard, MapPin, Ticket, Wallet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { useAuth } from "@/features/auth/auth-provider";
import { fetchPlayerStats } from "@/features/stats/api";
import { TurfImage } from "@/features/turfs/components/turf-card";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import type { Booking, ViewState } from "@/lib/types";

function PlayerOverviewContent() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["stats", "player"],
    queryFn: fetchPlayerStats,
  });

  const summary = data?.summary;
  const nextBooking = data?.nextBooking ?? null;
  const recentBookings = data?.recentBookings ?? [];

  const tableState: ViewState = isLoading
    ? "loading"
    : isError
      ? "error"
      : recentBookings.length === 0
        ? "empty"
        : "ready";

  const firstName = user?.name?.split(" ")[0] ?? "Player";

  const columns: Column<Booking>[] = [
    {
      key: "turf",
      header: "Turf",
      cell: (b) => (
        <div className="flex items-center gap-3">
          <div className="size-10 shrink-0 overflow-hidden rounded-lg border bg-muted">
            <TurfImage src={b.turf.imageUrl} alt={b.turf.name} className="size-full" />
          </div>
          <div>
            <p className="font-medium">{b.turf.name}</p>
            <p className="text-xs text-muted-foreground">{b.turf.city}</p>
          </div>
        </div>
      ),
    },
    { key: "date", header: "Date", cell: (b) => formatDate(b.startsAt) },
    { key: "time", header: "Time", cell: (b) => formatTimeRange(b.startsAt, b.endsAt) },
    { key: "total", header: "Total", cell: (b) => <span className="font-medium tabular-nums">{formatBDT(b.totalPrice)}</span> },
    { key: "status", header: "Booking", cell: (b) => <StatusBadge kind="booking" status={b.status} /> },
    {
      key: "payment",
      header: "Payment",
      cell: (b) => (b.payment ? <StatusBadge kind="payment" status={b.payment.status} /> : "—"),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Here's a summary of your upcoming matches and payments."
        actions={
          <Link href="/turfs" className={buttonVariants()}>
            Browse turfs
          </Link>
        }
      />

      <StatGrid>
        <StatCard label="Total bookings" value={summary?.total ?? 0} icon={CalendarCheck} loading={isLoading} />
        <StatCard label="Upcoming" value={summary?.upcoming ?? 0} icon={CalendarClock} loading={isLoading} />
        <StatCard label="Completed" value={summary?.completed ?? 0} icon={CheckCircle2} loading={isLoading} />
        <StatCard label="Total spent" value={formatBDT(summary?.spent ?? 0)} icon={Wallet} loading={isLoading} />
      </StatGrid>

      {isLoading && (
        <Card className="p-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-3 h-20 w-full rounded-xl" />
        </Card>
      )}
      {isError && <ErrorState message="Could not load your upcoming match." onRetry={() => void refetch()} />}
      {!isLoading && !isError && nextBooking && (
        <Card className="flex flex-col justify-between gap-4 border-emerald-200 bg-secondary/50 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="size-16 shrink-0 overflow-hidden rounded-xl border bg-muted">
              <TurfImage src={nextBooking.turf.imageUrl} alt={nextBooking.turf.name} className="size-full" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Next booking</p>
              <h2 className="font-heading text-lg font-semibold">{nextBooking.turf.name}</h2>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" /> {nextBooking.turf.city}
                </span>
                <span>{formatDate(nextBooking.startsAt)}</span>
                <span>{formatTimeRange(nextBooking.startsAt, nextBooking.endsAt)}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge kind="booking" status={nextBooking.status} />
            <Link href={`/bookings/${nextBooking.id}/pass`} className={buttonVariants({ size: "sm" })}>
              <Ticket className="size-4" /> Entry Pass
            </Link>
            <Link href={`/bookings/${nextBooking.id}/receipt`} className={buttonVariants({ variant: "outline", size: "sm" })}>
              Receipt
            </Link>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">Recent bookings</h2>
          <Link href="/dashboard/player/bookings" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View all <ArrowRight className="size-4" />
          </Link>
        </div>
        <DataTable
          columns={columns}
          data={recentBookings}
          rowKey={(b) => b.id}
          state={tableState}
          onRetry={() => void refetch()}
          emptyState={
            <EmptyState
              icon={CreditCard}
              title="No bookings yet"
              description="Find a turf and book your first game."
              action={
                <Link href="/turfs" className={buttonVariants()}>
                  Browse turfs
                </Link>
              }
            />
          }
        />
      </div>
    </div>
  );
}

export default function PlayerOverviewPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <PlayerOverviewContent />
    </Suspense>
  );
}
