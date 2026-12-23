"use client";

import { Suspense } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { useRouter } from "next/navigation";
import { CalendarCheck, TrendingUp, Wallet } from "lucide-react";
import { ChartCard, RevenueAreaChart } from "@/components/shared/chart-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { formatBDT, formatDate } from "@/lib/format";
import { allPayments, revenueSeries, stats } from "@/mocks/data";

type PaymentRow = (typeof allPayments)[number];

function OwnerEarningsContent() {
  const router = useRouter();
  const state = usePreviewState();
  const paidRows = allPayments.filter((p) => p.status === "PAID");

  const columns: Column<PaymentRow>[] = [
    { key: "date", header: "Date", cell: (p) => formatDate(p.paidAt ?? p.booking.createdAt) },
    { key: "turf", header: "Turf", cell: (p) => <span className="font-medium">{p.booking.turf.name}</span> },
    { key: "player", header: "Player", cell: (p) => p.booking.playerName },
    { key: "method", header: "Method", cell: (p) => p.method ?? "—" },
    { key: "amount", header: "Amount", cell: (p) => <span className="font-medium tabular-nums">{formatBDT(p.amount)}</span> },
    { key: "status", header: "Status", cell: (p) => <StatusBadge kind="payment" status={p.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Earnings" description="Revenue from verified bookings across your arenas." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Revenue this month" value={formatBDT(stats.owner.monthRevenue)} icon={Wallet} loading={state === "loading"} />
        <StatCard label="All-time revenue" value={formatBDT(stats.owner.totalRevenue)} icon={TrendingUp} loading={state === "loading"} />
        <StatCard label="Paid bookings" value={stats.owner.monthBookings} icon={CalendarCheck} loading={state === "loading"} />
      </div>

      <ChartCard title="Revenue, last 14 days" state={state} onRetry={() => router.refresh()}>
        <RevenueAreaChart data={revenueSeries} />
      </ChartCard>

      <DataTable
        columns={columns}
        data={paidRows}
        rowKey={(p) => p.id}
        state={state}
        onRetry={() => router.refresh()}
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
