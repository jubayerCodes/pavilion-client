"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, FileText } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { fetchMyPayments, type PaymentWithBooking } from "@/features/payments/api";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { formatBDT, formatDate } from "@/lib/format";
import type { ViewState } from "@/lib/types";

export default function PlayerPaymentsPage() {
  const { data: rows = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["payments", "me"],
    queryFn: fetchMyPayments,
  });

  const viewState: ViewState = isLoading ? "loading" : isError ? "error" : rows.length === 0 ? "empty" : "ready";

  const columns: Column<PaymentWithBooking>[] = [
    { key: "date", header: "Date", cell: (p) => formatDate(p.paidAt ?? p.booking.createdAt) },
    { key: "tran", header: "Transaction ID", cell: (p) => <span className="font-mono text-xs">{p.tranId}</span> },
    { key: "turf", header: "Turf", cell: (p) => <span className="font-medium">{p.booking.turf.name}</span> },
    { key: "amount", header: "Amount", cell: (p) => <span className="font-medium tabular-nums">{formatBDT(p.amount)}</span> },
    { key: "method", header: "Method", cell: (p) => p.method ?? "—" },
    { key: "status", header: "Status", cell: (p) => <StatusBadge kind="payment" status={p.status} /> },
    {
      key: "receipt",
      header: "Receipt",
      className: "text-right",
      cell: (p) =>
        p.status === "PAID" ? (
          <Link href={`/bookings/${p.booking.id}/receipt`} className={buttonVariants({ size: "xs", variant: "outline" })}>
            <FileText className="size-3.5" /> View
          </Link>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Your SSLCommerz payment history and automatic refund statuses." />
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
            description="Your payments will appear here after you book."
            action={
              <Link href="/turfs" className={buttonVariants()}>
                Browse turfs
              </Link>
            }
          />
        }
      />
    </div>
  );
}
