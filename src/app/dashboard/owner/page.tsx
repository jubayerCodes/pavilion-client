"use client";

import { Suspense, useState } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarCheck, Check, Inbox, Plus, Trophy, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartCard, RevenueAreaChart } from "@/components/shared/chart-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { bookings, revenueSeries, stats } from "@/mocks/data";

function OwnerOverviewContent() {
  const router = useRouter();
  const state = usePreviewState();
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const pending = bookings.filter((b) => b.status === "PAID").slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Owner overview"
        description="Track turf performance, approve paid bookings, and monitor earnings."
        actions={
          <Link href="/dashboard/owner/turfs/new" className={buttonVariants()}>
            <Plus className="size-4" /> Add turf
          </Link>
        }
      />

      <StatGrid>
        <StatCard label="My turfs" value={stats.owner.turfs} icon={Trophy} loading={state === "loading"} />
        <StatCard label="Pending approvals" value={stats.owner.pending} icon={Inbox} loading={state === "loading"} />
        <StatCard label="Bookings this month" value={stats.owner.monthBookings} icon={CalendarCheck} loading={state === "loading"} />
        <StatCard label="Revenue this month" value={formatBDT(stats.owner.monthRevenue)} icon={Wallet} loading={state === "loading"} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard
            title="Revenue, last 14 days"
            description="Verified SSLCommerz bookings across your arenas"
            state={state}
            onRetry={() => router.refresh()}
          >
            <RevenueAreaChart data={revenueSeries} />
          </ChartCard>
        </div>

        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold">Pending approvals</h2>
            <Link href="/dashboard/owner/requests" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View all <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {state === "loading" && (
            <div className="space-y-3" aria-busy="true">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          )}
          {state === "error" && <ErrorState message="Could not load pending requests." onRetry={() => router.refresh()} className="py-8" />}
          {state === "empty" && (
            <EmptyState
              icon={Inbox}
              title="No requests right now"
              description="New paid bookings will appear here."
              className="py-8"
            />
          )}
          {state === "ready" && (
            <ul className="space-y-3">
              {pending.map((b) => (
                <li key={b.id} className="rounded-xl border bg-background p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{b.turf.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {b.playerName} · {formatDate(b.startsAt)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatTimeRange(b.startsAt, b.endsAt)} ·{" "}
                        <span className="font-medium text-foreground tabular-nums">{formatBDT(b.totalPrice)}</span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="xs"
                      className="flex-1"
                      onClick={() => toast.success(`Approved ${b.playerName}'s booking (UI preview)`)}
                    >
                      <Check className="size-3.5" /> Approve
                    </Button>
                    <Button size="xs" variant="destructive" className="flex-1" onClick={() => setDeclineTarget(b)}>
                      <X className="size-3.5" /> Decline
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={!!declineTarget}
        onOpenChange={(o) => !o && setDeclineTarget(null)}
        title="Decline this booking?"
        description="Decline this booking? The player will be refunded automatically."
        confirmLabel="Decline & refund"
        destructive
        onConfirm={() => {
          toast.success("Booking declined and refund triggered (UI preview)");
          setDeclineTarget(null);
        }}
      />
    </div>
  );
}

export default function OwnerOverviewPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <OwnerOverviewContent />
    </Suspense>
  );
}
