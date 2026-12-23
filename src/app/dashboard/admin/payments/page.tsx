"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, CreditCard, RotateCcw, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fetchAdminPayments, retryPaymentRefund, type PaymentWithBooking } from "@/features/payments/api";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { ApiError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { ViewState } from "@/lib/types";

export default function AdminPaymentsPage() {
  const queryClient = useQueryClient();

  const { data: rows = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["payments", "admin"],
    queryFn: fetchAdminPayments,
  });

  const retryMutation = useMutation({
    mutationFn: retryPaymentRefund,
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["payments"] });
      toast.success(`Refund status for ${updated.tranId}: ${updated.status}`);
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not retry refund."),
  });

  const collected = rows.filter((p) => p.status === "PAID").reduce((sum, p) => sum + p.amount, 0);
  const refunded = rows.filter((p) => p.status === "REFUNDED").reduce((sum, p) => sum + p.amount, 0);
  const refundPending = rows
    .filter((p) => p.status === "REFUND_PENDING" || p.status === "REFUND_FAILED")
    .reduce((sum, p) => sum + p.amount, 0);

  const viewState: ViewState = isLoading ? "loading" : isError ? "error" : rows.length === 0 ? "empty" : "ready";

  const columns: Column<PaymentWithBooking>[] = [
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
            disabled={retryMutation.isPending}
            onClick={() => retryMutation.mutate(p.id)}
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
        <StatCard label="Total collected" value={formatBDT(collected)} icon={Wallet} loading={isLoading} />
        <StatCard label="Refunded" value={formatBDT(refunded)} icon={RotateCcw} loading={isLoading} />
        <StatCard label="Refund pending / failed" value={formatBDT(refundPending)} icon={Clock} loading={isLoading} />
      </div>

      <DataTable
        columns={columns}
        data={rows}
        rowKey={(p) => p.id}
        state={viewState}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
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
