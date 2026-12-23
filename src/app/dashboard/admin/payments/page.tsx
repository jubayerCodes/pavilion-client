"use client";

import { Suspense } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { useRouter } from "next/navigation";
import { Clock, CreditCard, RotateCcw, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { formatBDT, formatDate } from "@/lib/format";
import { allPayments, stats } from "@/mocks/data";

type PaymentRow = (typeof allPayments)[number];

function AdminPaymentsContent() {
  const router = useRouter();
  const state = usePreviewState();

  const columns: Column<PaymentRow>[] = [
    { key: "date", header: "Date", cell: (p) => formatDate(p.paidAt ?? p.booking.createdAt) },
    { key: "tran", header: "Transaction ID", cell: (p) => <span className="font-mono text-xs">{p.tranId}</span> },
    { key: "player", header: "Player", cell: (p) => p.booking.playerName },
    { key: "turf", header: "Turf", cell: (p) => p.booking.turf.name },
    { key: "amount", header: "Amount", cell: (p) => <span className="font-medium tabular-nums">{formatBDT(p.amount)}</span> },
    { key: "method", header: "Method", cell: (p) => p.method ?? "—" },
    { key: "status", header: "Status", cell: (p) => <StatusBadge kind="payment" status={p.status} /> },
    {
      key: "actions",
      header: "Refund",
      className: "text-right",
      cell: (p) =>
        p.status === "REFUND_FAILED" ? (
          <Button
            size="xs"
            variant="outline"
            onClick={() => toast.success(`Retried refund for ${p.tranId} (UI preview)`)}
          >
            <RotateCcw className="size-3.5" /> Retry refund
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments ledger"
        description="Every SSLCommerz transaction and automated refund status across Pavilion."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total collected" value={formatBDT(stats.admin.collected)} icon={Wallet} loading={state === "loading"} />
        <StatCard label="Refunded" value={formatBDT(stats.admin.refunded)} icon={RotateCcw} loading={state === "loading"} />
        <StatCard label="Refund pending" value={formatBDT(stats.admin.refundPending)} icon={Clock} loading={state === "loading"} />
      </div>

      <DataTable
        columns={columns}
        data={allPayments}
        rowKey={(p) => p.id}
        state={state}
        onRetry={() => router.refresh()}
        emptyState={
          <EmptyState
            icon={CreditCard}
            title="No payments yet"
            description="SSLCommerz transactions will appear in this ledger."
          />
        }
      />
    </div>
  );
}

export default function AdminPaymentsPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <AdminPaymentsContent />
    </Suspense>
  );
}
