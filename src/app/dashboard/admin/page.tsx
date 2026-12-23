"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarCheck, CreditCard, Trophy, Users, Wallet } from "lucide-react";
import { ChartCard, RevenueAreaChart, StatusDonutChart } from "@/components/shared/chart-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { fetchAdminStats, type StatsPaymentRow } from "@/features/stats/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { ViewState } from "@/lib/types";

function AdminOverviewContent() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["stats", "admin"],
    queryFn: fetchAdminStats,
  });

  const summary = data?.summary;
  const bookingsByStatus = data?.bookingsByStatus ?? [];
  const revenueSeries = data?.revenueSeries ?? [];
  const latest = data?.latestPayments ?? [];

  const hasStatusData = bookingsByStatus.some((s) => s.value > 0);
  const hasRevenueData = revenueSeries.some((p) => p.revenue > 0);
  const donutState: ViewState = isLoading ? "loading" : isError ? "error" : hasStatusData ? "ready" : "empty";
  const areaState: ViewState = isLoading ? "loading" : isError ? "error" : hasRevenueData ? "ready" : "empty";
  const tableState: ViewState = isLoading ? "loading" : isError ? "error" : latest.length === 0 ? "empty" : "ready";

  const columns: Column<StatsPaymentRow>[] = [
    { key: "date", header: "Date", cell: (p) => formatDate(p.paidAt ?? p.createdAt) },
    { key: "tran", header: "Transaction ID", cell: (p) => <span className="font-mono text-xs">{p.tranId}</span> },
    { key: "player", header: "Player", cell: (p) => p.user.name },
    { key: "turf", header: "Turf", cell: (p) => p.booking.turf.name },
    { key: "amount", header: "Amount", cell: (p) => <span className="font-medium tabular-nums">{formatBDT(p.amount)}</span> },
    { key: "status", header: "Status", cell: (p) => <StatusBadge kind="payment" status={p.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Admin overview" description="Platform-wide users, venues, bookings, and payment health." />

      <StatGrid>
        <StatCard label="Total users" value={summary?.users ?? 0} icon={Users} loading={isLoading} />
        <StatCard label="Total turfs" value={summary?.turfs ?? 0} icon={Trophy} loading={isLoading} />
        <StatCard label="Total bookings" value={summary?.bookings ?? 0} icon={CalendarCheck} loading={isLoading} />
        <StatCard label="Total revenue" value={formatBDT(summary?.revenue ?? 0)} icon={Wallet} loading={isLoading} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard title="Bookings by status" state={donutState} onRetry={() => void refetch()}>
          <StatusDonutChart data={bookingsByStatus} />
        </ChartCard>
        <ChartCard title="Revenue, last 14 days" state={areaState} onRetry={() => void refetch()}>
          <RevenueAreaChart data={revenueSeries} />
        </ChartCard>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">Latest payments</h2>
          <Link href="/dashboard/admin/payments" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View ledger <ArrowRight className="size-4" />
          </Link>
        </div>
        <DataTable
          columns={columns}
          data={latest}
          rowKey={(p) => p.id}
          state={tableState}
          onRetry={() => void refetch()}
          emptyState={
            <EmptyState
              icon={CreditCard}
              title="No payments yet"
              description="Verified transactions will appear here."
            />
          }
        />
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
