"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchAdminBookings, updateBookingStatus } from "@/features/bookings/api";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { ApiError } from "@/lib/api";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import type { Booking, BookingStatus, ViewState } from "@/lib/types";

export default function AdminBookingsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const { data: items = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["bookings", "admin", statusFilter],
    queryFn: () => fetchAdminBookings(statusFilter),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => updateBookingStatus(id, "CANCELLED"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["payments"] });
      toast.success("Booking cancelled and automated refund triggered.");
      setCancelTarget(null);
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not cancel booking.");
      setCancelTarget(null);
    },
  });

  const viewState: ViewState = isLoading ? "loading" : isError ? "error" : items.length === 0 ? "empty" : "ready";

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
            Cancel &amp; refund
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
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter((v as BookingStatus | "all") ?? "all")}>
            <SelectTrigger className="w-44">
              <SelectValue>{statusFilter === "all" ? "All statuses" : statusFilter}</SelectValue>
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
        data={items}
        rowKey={(b) => b.id}
        state={viewState}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyState={<EmptyState icon={CalendarCheck} title="No bookings found" description="Try another status filter." />}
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
        loading={cancelMutation.isPending}
        onConfirm={() => {
          if (cancelTarget) cancelMutation.mutate(cancelTarget.id);
        }}
      />
    </div>
  );
}
