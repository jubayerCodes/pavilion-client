"use client";

import { Suspense, useState } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { useRouter } from "next/navigation";
import { CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { bookings } from "@/mocks/data";

function AdminBookingsContent() {
  const router = useRouter();
  const state = usePreviewState();
  const [statusFilter, setStatusFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const filtered = statusFilter === "all" ? bookings : bookings.filter((b) => b.status === statusFilter);

  const columns: Column<Booking>[] = [
    {
      key: "player",
      header: "Player",
      cell: (b) => (
        <div>
          <p className="font-medium">{b.playerName}</p>
          <p className="text-xs text-muted-foreground">{b.playerEmail}</p>
        </div>
      ),
    },
    { key: "turf", header: "Turf", cell: (b) => b.turf.name },
    { key: "date", header: "Date", cell: (b) => formatDate(b.startsAt) },
    { key: "time", header: "Time", cell: (b) => formatTimeRange(b.startsAt, b.endsAt) },
    { key: "total", header: "Total", cell: (b) => <span className="font-medium tabular-nums">{formatBDT(b.totalPrice)}</span> },
    { key: "status", header: "Status", cell: (b) => <StatusBadge kind="booking" status={b.status} /> },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (b) =>
        b.status === "PAID" || b.status === "APPROVED" ? (
          <Button size="xs" variant="destructive" onClick={() => setCancelTarget(b)}>
            Cancel & refund
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="All bookings"
        description="Oversee bookings across all arenas and intervene when needed."
        actions={
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "all")}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="PENDING">Pending payment</SelectItem>
              <SelectItem value="PAID">Awaiting approval</SelectItem>
              <SelectItem value="APPROVED">Approved</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(b) => b.id}
        state={state}
        onRetry={() => router.refresh()}
        emptyState={
          <EmptyState icon={CalendarCheck} title="No bookings found" description="Try another status filter." />
        }
      />

      <ConfirmDialog
        open={!!cancelTarget}
        onOpenChange={(o) => !o && setCancelTarget(null)}
        title="Cancel booking and refund player?"
        description={
          cancelTarget
            ? `Cancel ${cancelTarget.playerName}'s booking at ${cancelTarget.turf.name}? ${formatBDT(cancelTarget.totalPrice)} will be refunded automatically.`
            : ""
        }
        confirmLabel="Cancel & refund"
        destructive
        onConfirm={() => {
          toast.success("Booking cancelled and refund triggered (UI preview)");
          setCancelTarget(null);
        }}
      />
    </div>
  );
}

export default function AdminBookingsPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <AdminBookingsContent />
    </Suspense>
  );
}
