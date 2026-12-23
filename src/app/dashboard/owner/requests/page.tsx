"use client";

import { Suspense, useState } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Inbox, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { bookings } from "@/mocks/data";

function OwnerRequestsContent() {
  const router = useRouter();
  const state = usePreviewState();
  const [tab, setTab] = useState("PAID");
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);

  const filtered = bookings.filter((b) => b.status === tab);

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
      cell: (b) => (
        <div className="flex flex-wrap justify-end gap-1.5">
          {b.status === "PAID" && (
            <>
              <Button size="xs" onClick={() => toast.success("Booking approved (UI preview)")}>
                <Check className="size-3.5" /> Approve
              </Button>
              <Button size="xs" variant="destructive" onClick={() => setDeclineTarget(b)}>
                <X className="size-3.5" /> Decline
              </Button>
            </>
          )}
          {b.status === "APPROVED" && (
            <Button size="xs" variant="outline" onClick={() => toast.success("Marked completed (UI preview)")}>
              <CheckCircle2 className="size-3.5" /> Mark completed
            </Button>
          )}
          {(b.status === "COMPLETED" || b.status === "CANCELLED") && (
            <span className="text-xs text-muted-foreground">—</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Booking requests" description="Approve paid bookings, mark matches completed, or decline with automatic refund." />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="PAID">Needs approval</TabsTrigger>
          <TabsTrigger value="APPROVED">Approved</TabsTrigger>
          <TabsTrigger value="COMPLETED">Completed</TabsTrigger>
          <TabsTrigger value="CANCELLED">Cancelled</TabsTrigger>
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
            icon={Inbox}
            title="No requests right now"
            description="New paid bookings will appear here."
          />
        }
      />

      <ConfirmDialog
        open={!!declineTarget}
        onOpenChange={(o) => !o && setDeclineTarget(null)}
        title="Decline this booking?"
        description="Decline this booking? The player will be refunded automatically."
        confirmLabel="Decline & refund"
        destructive
        onConfirm={() => {
          toast.success("Booking declined and refund triggered (UI preview)");
          setDeclineTarget(null);
        }}
      />
    </div>
  );
}

export default function OwnerRequestsPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <OwnerRequestsContent />
    </Suspense>
  );
}
