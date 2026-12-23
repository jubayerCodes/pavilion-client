"use client";

import { Suspense } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarCheck, CreditCard, Trophy, Users, Wallet } from "lucide-react";
import { ChartCard, RevenueAreaChart, StatusDonutChart } from "@/components/shared/chart-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { formatBDT, formatDate } from "@/lib/format";
import { allPayments, bookingsByStatus, revenueSeries, stats } from "@/mocks/data";

type PaymentRow = (typeof allPayments)[number];

function AdminOverviewContent() {
  const router = useRouter();
  const state = usePreviewState();
  const latest = allPayments.slice(0, 5);

  const columns: Column<PaymentRow>[] = [
    { key: "date", header: "Date", cell: (p) => formatDate(p.paidAt ?? p.booking.createdAt) },
    { key: "tran", header: "Transaction ID", cell: (p) => <span className="font-mono text-xs">{p.tranId}</span> },
    { key: "player", header: "Player", cell: (p) => p.booking.playerName },
    { key: "turf", header: "Turf", cell: (p) => p.booking.turf.name },
    { key: "amount", header: "Amount", cell: (p) => <span className="font-medium tabular-nums">{formatBDT(p.amount)}</span> },
    { key: "status", header: "Status", cell: (p) => <StatusBadge kind="payment" status={p.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Admin overview" description="Platform-wide users, venues, bookings, and payment health." />

      <StatGrid>
        <StatCard label="Total users" value={stats.admin.users} icon={Users} loading={state === "loading"} />
        <StatCard label="Total turfs" value={stats.admin.turfs} icon={Trophy} loading={state === "loading"} />
        <StatCard label="Total bookings" value={stats.admin.bookings} icon={CalendarCheck} loading={state === "loading"} />
        <StatCard label="Total revenue" value={formatBDT(stats.admin.revenue)} icon={Wallet} loading={state === "loading"} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard title="Bookings by status" state={state} onRetry={() => router.refresh()}>
          <StatusDonutChart data={bookingsByStatus} />
        </ChartCard>
        <ChartCard title="Revenue, last 14 days" state={state} onRetry={() => router.refresh()}>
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
          state={state}
          onRetry={() => router.refresh()}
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
