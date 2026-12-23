"use client";

import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, TrendingUp, Wallet } from "lucide-react";
import { ChartCard, RevenueAreaChart } from "@/components/shared/chart-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { fetchOwnerStats, type StatsPaymentRow } from "@/features/stats/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { ViewState } from "@/lib/types";

function OwnerEarningsContent() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["stats", "owner"],
    queryFn: fetchOwnerStats,
  });

  const summary = data?.summary;
  const revenueSeries = data?.revenueSeries ?? [];
  const paidRows = data?.paidPayments ?? [];

  const hasChartRevenue = revenueSeries.some((p) => p.revenue > 0);
  const chartState: ViewState = isLoading ? "loading" : isError ? "error" : hasChartRevenue ? "ready" : "empty";
  const tableState: ViewState = isLoading ? "loading" : isError ? "error" : paidRows.length === 0 ? "empty" : "ready";

  const columns: Column<StatsPaymentRow>[] = [
    { key: "date", header: "Date", cell: (p) => formatDate(p.paidAt ?? p.createdAt) },
    { key: "turf", header: "Turf", cell: (p) => <span className="font-medium">{p.booking.turf.name}</span> },
    { key: "player", header: "Player", cell: (p) => p.user.name },
    { key: "method", header: "Method", cell: (p) => p.method ?? "—" },
    { key: "amount", header: "Amount", cell: (p) => <span className="font-medium tabular-nums">{formatBDT(p.amount)}</span> },
    { key: "status", header: "Status", cell: (p) => <StatusBadge kind="payment" status={p.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Earnings" description="Revenue from verified bookings across your arenas." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Revenue this month" value={formatBDT(summary?.monthRevenue ?? 0)} icon={Wallet} loading={isLoading} />
        <StatCard label="All-time revenue" value={formatBDT(summary?.totalRevenue ?? 0)} icon={TrendingUp} loading={isLoading} />
        <StatCard label="Paid bookings" value={summary?.paidBookings ?? 0} icon={CalendarCheck} loading={isLoading} />
      </div>

      <ChartCard title="Revenue, last 14 days" state={chartState} onRetry={() => void refetch()}>
        <RevenueAreaChart data={revenueSeries} />
      </ChartCard>

      <DataTable
        columns={columns}
        data={paidRows}
        rowKey={(p) => p.id}
        state={tableState}
        onRetry={() => void refetch()}
        emptyState={
          <EmptyState
            icon={Wallet}
            title="No earnings yet"
            description="Completed paid bookings will show up in this ledger."
          />
        }
      />
    </div>
  );
}

export default function OwnerEarningsPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <OwnerEarningsContent />
    </Suspense>
  );
}
