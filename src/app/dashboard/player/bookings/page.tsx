"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, CreditCard, FileText, MoreHorizontal, Ticket, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { deleteBooking, fetchMyBookings, updateBookingStatus } from "@/features/bookings/api";
import { TurfImage } from "@/features/turfs/components/turf-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { ApiError } from "@/lib/api";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import type { Booking, ViewState } from "@/lib/types";

export default function PlayerBookingsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("all");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Booking | null>(null);

  const { data: items = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["bookings", "me"],
    queryFn: fetchMyBookings,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => updateBookingStatus(id, "CANCELLED"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["payments"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Booking cancelled.");
      setCancelTarget(null);
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not cancel booking.");
      setCancelTarget(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBooking(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Booking removed from history.");
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not delete booking.");
      setDeleteTarget(null);
    },
  });

  const filtered = items.filter((b) => {
    if (tab === "upcoming") return b.status === "PENDING" || b.status === "PAID" || b.status === "APPROVED";
    if (tab === "past") return b.status === "COMPLETED";
    if (tab === "cancelled") return b.status === "CANCELLED";
    return true;
  });

  const viewState: ViewState = isLoading ? "loading" : isError ? "error" : filtered.length === 0 ? "empty" : "ready";

  const columns: Column<Booking>[] = [
    {
      key: "turf",
      header: "Turf",
      cell: (b) => (
        <div className="flex items-center gap-3">
          <div className="size-10 shrink-0 overflow-hidden rounded-lg border bg-muted">
            <TurfImage src={b.turf.imageUrl} alt={b.turf.name} className="size-full" />
          </div>
          <div>
            <p className="font-medium">{b.turf.name}</p>
            <p className="text-xs text-muted-foreground">{b.turf.city}</p>
          </div>
        </div>
      ),
    },
    { key: "date", header: "Date", cell: (b) => formatDate(b.startsAt) },
    { key: "time", header: "Time", cell: (b) => formatTimeRange(b.startsAt, b.endsAt) },
    { key: "hours", header: "Hours", cell: (b) => `${b.hours}h` },
    { key: "total", header: "Total", cell: (b) => <span className="font-medium tabular-nums">{formatBDT(b.totalPrice)}</span> },
    { key: "status", header: "Booking", cell: (b) => <StatusBadge kind="booking" status={b.status} /> },
    {
      key: "payment",
      header: "Payment",
      cell: (b) => (b.payment ? <StatusBadge kind="payment" status={b.payment.status} /> : "—"),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (b) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm" aria-label="Booking actions">
                  <MoreHorizontal className="size-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuGroup>
                {b.status === "PENDING" && (
                  <DropdownMenuItem render={<Link href={`/checkout/${b.id}`} />}>
                    <CreditCard className="size-4" /> Pay now
                  </DropdownMenuItem>
                )}
                {(b.status === "PAID" || b.status === "APPROVED" || b.status === "COMPLETED") && (
                  <>
                    <DropdownMenuItem render={<Link href={`/bookings/${b.id}/pass`} />}>
                      <Ticket className="size-4" /> Entry Pass
                    </DropdownMenuItem>
                    <DropdownMenuItem render={<Link href={`/bookings/${b.id}/receipt`} />}>
                      <FileText className="size-4" /> View Receipt
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuGroup>

              {(b.status === "PENDING" || b.status === "PAID" || b.status === "APPROVED") && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => setCancelTarget(b)}>
                    <XCircle className="size-4" /> Cancel booking
                  </DropdownMenuItem>
                </>
              )}

              {b.status === "CANCELLED" && (
                <DropdownMenuItem variant="destructive" onClick={() => setDeleteTarget(b)}>
                  <Trash2 className="size-4" /> Delete from history
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My bookings"
        description="Track booking approvals, pay held slots, and download receipts."
        actions={
          <Link href="/turfs" className={buttonVariants()}>
            Book a turf
          </Link>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>
      </Tabs>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(b) => b.id}
        state={viewState}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyState={
          <EmptyState
            icon={CalendarCheck}
            title="No bookings yet"
            description="Find a turf and book your first game."
            action={
              <Link href="/turfs" className={buttonVariants()}>
                Browse turfs
              </Link>
            }
          />
        }
      />

      <ConfirmDialog
        open={!!cancelTarget}
        onOpenChange={(o) => !o && setCancelTarget(null)}
        title="Cancel this booking?"
        description={
          cancelTarget && cancelTarget.status !== "PENDING"
            ? `Cancel your booking at ${cancelTarget.turf.name}? Your payment of ${formatBDT(cancelTarget.totalPrice)} will be refunded automatically.`
            : "Your held slot will be released immediately."
        }
        confirmLabel="Cancel booking"
        destructive
        loading={cancelMutation.isPending}
        onConfirm={() => {
          if (cancelTarget) cancelMutation.mutate(cancelTarget.id);
        }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete booking from history?"
        description="This removes the cancelled booking record permanently."
        confirmLabel="Delete"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
}
