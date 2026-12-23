"use client";

import { Suspense } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, FileText } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { formatBDT, formatDate } from "@/lib/format";
import { allPayments } from "@/mocks/data";

type PaymentRow = (typeof allPayments)[number];

function PlayerPaymentsContent() {
  const router = useRouter();
  const state = usePreviewState();
  const rows = allPayments.filter((p) => p.booking.playerEmail === "tanvir@example.com");

  const columns: Column<PaymentRow>[] = [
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
        state={state}
        onRetry={() => router.refresh()}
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

export default function PlayerPaymentsPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <PlayerPaymentsContent />
    </Suspense>
  );
}
