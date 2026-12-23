"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CalendarCheck, Check, Inbox, Plus, Trophy, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartCard, RevenueAreaChart } from "@/components/shared/chart-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { updateBookingStatus } from "@/features/bookings/api";
import { fetchOwnerStats } from "@/features/stats/api";
import { ApiError } from "@/lib/api";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import type { Booking, ViewState } from "@/lib/types";

function OwnerOverviewContent() {
  const queryClient = useQueryClient();
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["stats", "owner"],
    queryFn: fetchOwnerStats,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "APPROVED" | "CANCELLED" }) => updateBookingStatus(id, status),
    onSuccess: (_booking, vars) => {
      toast.success(
        vars.status === "APPROVED"
          ? "Booking approved! The player's slot is confirmed."
          : "Booking declined and automated refund triggered.",
      );
      queryClient.invalidateQueries({ queryKey: ["stats", "owner"] });
      queryClient.invalidateQueries({ queryKey: ["bookings", "owner"] });
      setDeclineTarget(null);
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not update booking status.");
    },
  });

  const summary = data?.summary;
  const revenueSeries = data?.revenueSeries ?? [];
  const pending = data?.pendingRequests ?? [];

  const hasChartRevenue = revenueSeries.some((p) => p.revenue > 0);
  const chartState: ViewState = isLoading ? "loading" : isError ? "error" : hasChartRevenue ? "ready" : "empty";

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
        <StatCard label="My turfs" value={summary?.turfs ?? 0} icon={Trophy} loading={isLoading} />
        <StatCard label="Pending approvals" value={summary?.pendingApprovals ?? 0} icon={Inbox} loading={isLoading} />
        <StatCard label="Bookings this month" value={summary?.monthBookings ?? 0} icon={CalendarCheck} loading={isLoading} />
        <StatCard label="Revenue this month" value={formatBDT(summary?.monthRevenue ?? 0)} icon={Wallet} loading={isLoading} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard
            title="Revenue, last 14 days"
            description="Verified SSLCommerz bookings across your arenas"
            state={chartState}
            onRetry={() => void refetch()}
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

          {isLoading && (
            <div className="space-y-3" aria-busy="true">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          )}
          {isError && <ErrorState message="Could not load pending requests." onRetry={() => void refetch()} className="py-8" />}
          {!isLoading && !isError && pending.length === 0 && (
            <EmptyState
              icon={Inbox}
              title="No requests right now"
              description="New paid bookings will appear here."
              className="py-8"
            />
          )}
          {!isLoading && !isError && pending.length > 0 && (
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
                      disabled={statusMutation.isPending}
                      onClick={() => statusMutation.mutate({ id: b.id, status: "APPROVED" })}
                    >
                      <Check className="size-3.5" /> Approve
                    </Button>
                    <Button
                      size="xs"
                      variant="destructive"
                      className="flex-1"
                      disabled={statusMutation.isPending}
                      onClick={() => setDeclineTarget(b)}
                    >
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
        onOpenChange={(o) => !o && !statusMutation.isPending && setDeclineTarget(null)}
        title="Decline this booking?"
        description="Decline this booking? The player will be refunded automatically via SSLCommerz."
        confirmLabel={statusMutation.isPending ? "Declining..." : "Decline & refund"}
        destructive
        onConfirm={() => {
          if (declineTarget) {
            statusMutation.mutate({ id: declineTarget.id, status: "CANCELLED" });
          }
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
