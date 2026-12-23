"use client";

import { Suspense, useState } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { TurfImage } from "@/components/shared/turf-card";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { bookings } from "@/mocks/data";

function PlayerBookingsContent() {
  const router = useRouter();
  const state = usePreviewState();
  const [tab, setTab] = useState("all");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const playerBookings = bookings.filter((b) => b.playerEmail === "tanvir@example.com");
  const filtered = playerBookings.filter((b) => {
    if (tab === "upcoming") return b.status === "PENDING" || b.status === "PAID" || b.status === "APPROVED";
    if (tab === "past") return b.status === "COMPLETED";
    if (tab === "cancelled") return b.status === "CANCELLED";
    return true;
  });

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
        <div className="flex flex-wrap justify-end gap-1.5">
          {b.status === "PENDING" && (
            <>
              <Link href={`/checkout/${b.id}`} className={buttonVariants({ size: "xs" })}>
                Pay now
              </Link>
              <Button size="xs" variant="outline" onClick={() => setCancelTarget(b)}>
                Cancel
              </Button>
            </>
          )}
          {(b.status === "PAID" || b.status === "APPROVED") && (
            <>
              <Link href={`/bookings/${b.id}/receipt`} className={buttonVariants({ size: "xs", variant: "outline" })}>
                <FileText className="size-3.5" /> Receipt
              </Link>
              <Button size="xs" variant="destructive" onClick={() => setCancelTarget(b)}>
                Cancel
              </Button>
            </>
          )}
          {b.status === "COMPLETED" && (
            <Link href={`/bookings/${b.id}/receipt`} className={buttonVariants({ size: "xs", variant: "outline" })}>
              <FileText className="size-3.5" /> Receipt
            </Link>
          )}
          {b.status === "CANCELLED" && (
            <Button size="xs" variant="ghost" onClick={() => toast.success("Removed from history (UI preview)")}>
              Delete
            </Button>
          )}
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
        state={state}
        onRetry={() => router.refresh()}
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
        onConfirm={() => {
          toast.success("Booking cancelled (UI preview)");
          setCancelTarget(null);
        }}
      />
    </div>
  );
}

export default function PlayerBookingsPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <PlayerBookingsContent />
    </Suspense>
  );
}
