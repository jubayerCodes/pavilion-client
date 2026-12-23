"use client";

import { Suspense, use } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Logo } from "@/components/shared/logo";
import { PavilionLoader } from "@/components/shared/page-loader";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import { bookings } from "@/mocks/data";

function ReceiptContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const booking = bookings.find((b) => b.id === id) ?? bookings[0];

  return (
    <div className="min-h-screen bg-background px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-2xl">
        <div className="print-hidden mb-5 flex items-center justify-between">
          <Link
            href="/dashboard/player/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-4" /> Back to bookings
          </Link>
          <Button onClick={() => window.print()}>
            <Printer className="size-4" /> Print / Save as PDF
          </Button>
        </div>

        <Card className="p-8 print:border-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Logo />
              <p className="mt-1 text-xs text-muted-foreground">Official booking payment receipt</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-muted-foreground">Receipt / Transaction ID</p>
              <p className="font-mono text-sm font-semibold">{booking.payment?.tranId ?? "PAV1001"}</p>
              <div className="mt-1.5">
                <StatusBadge kind="payment" status={booking.payment?.status ?? "PAID"} />
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Player</p>
              <p className="mt-1 font-medium">{booking.playerName}</p>
              <p className="text-muted-foreground">{booking.playerEmail}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Venue</p>
              <p className="mt-1 font-medium">{booking.turf.name}</p>
              <p className="text-muted-foreground">{booking.turf.city}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Match schedule</p>
              <p className="mt-1 font-medium">{formatDate(booking.startsAt)}</p>
              <p className="text-muted-foreground">{formatTimeRange(booking.startsAt, booking.endsAt)}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Payment details</p>
              <p className="mt-1 font-medium">{booking.payment?.method ?? "SSLCommerz"}</p>
              <p className="text-muted-foreground">
                Paid on {formatDate(booking.payment?.paidAt ?? booking.createdAt)}
              </p>
            </div>
          </div>

          <Separator className="my-6" />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Turf booking ({booking.hours} {booking.hours === 1 ? "hour" : "hours"} ×{" "}
                {formatBDT(Math.round(booking.totalPrice / booking.hours))})
              </span>
              <span className="tabular-nums">{formatBDT(booking.totalPrice)}</span>
            </div>
            <div className="flex justify-between border-t pt-3 text-base font-bold">
              <span>Total paid</span>
              <span className="font-heading text-lg tabular-nums">{formatBDT(booking.totalPrice)}</span>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Thank you for booking with Pavilion. Present this receipt at the arena counter if requested.
          </p>
        </Card>
      </div>
    </div>
  );
}

export default function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PavilionLoader fullScreen label="Loading receipt..." />}>
      <ReceiptContent params={params} />
    </Suspense>
  );
}
