"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, RotateCcw, XCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingSummary } from "@/components/shared/booking-summary";
import { PavilionLoader } from "@/components/shared/page-loader";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { bookings } from "@/mocks/data";
import { cn } from "@/lib/utils";

type ResultVariant = "success" | "failed" | "cancelled" | "refunded";

function PaymentResultContent() {
  const router = useRouter();
  const state = usePreviewState();
  const [variant, setVariant] = useState<ResultVariant>("success");
  const booking = bookings[0];

  if (state === "loading") {
    return (
      <div className="mx-auto max-w-lg px-4 py-14" aria-busy="true">
        <Card className="space-y-4 p-8 text-center">
          <Skeleton className="mx-auto size-16 rounded-full" />
          <Skeleton className="mx-auto h-7 w-48" />
          <Skeleton className="mx-auto h-4 w-64" />
          <Skeleton className="h-36 w-full rounded-xl" />
        </Card>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <ErrorState message="We couldn't verify your payment right now." onRetry={() => router.refresh()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-12">
      {/* UI-phase variant previewer */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
        <span className="text-muted-foreground">Preview variant:</span>
        {(["success", "failed", "cancelled", "refunded"] as ResultVariant[]).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setVariant(v)}
            className={cn(
              "rounded-full border px-2.5 py-1 capitalize",
              variant === v ? "border-primary bg-secondary font-medium text-secondary-foreground" : "bg-card text-muted-foreground",
            )}
          >
            {v}
          </button>
        ))}
      </div>

      <Card className="p-6 sm:p-8">
        {variant === "success" && (
          <>
            <div className="text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-primary">
                <CheckCircle2 className="size-9" />
              </div>
              <h1 className="mt-4 font-heading text-2xl font-bold">Payment successful</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Your payment is verified. Waiting for the turf owner&apos;s approval.
              </p>
              <div className="mt-3 flex justify-center gap-2">
                <StatusBadge kind="booking" status="PAID" />
                <StatusBadge kind="payment" status="PAID" />
              </div>
            </div>
            <div className="mt-6 rounded-xl border bg-background p-4">
              <BookingSummary
                turfName={booking.turf.name}
                date={booking.startsAt}
                startsAt={booking.startsAt}
                endsAt={booking.endsAt}
                hours={booking.hours}
                pricePerHour={Math.round(booking.totalPrice / booking.hours)}
              />
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/dashboard/player/bookings" className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
                View my bookings
              </Link>
              <Link
                href={`/bookings/${booking.id}/receipt`}
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1")}
              >
                <FileText className="size-4" /> Download receipt
              </Link>
            </div>
          </>
        )}

        {variant === "failed" && (
          <div className="text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-50 text-destructive">
              <XCircle className="size-9" />
            </div>
            <h1 className="mt-4 font-heading text-2xl font-bold">Payment failed</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              The gateway declined the transaction. Your slot is still held if the 10-minute timer hasn&apos;t ended.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/checkout/b3" className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
                Try again
              </Link>
              <Link href="/turfs" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1")}>
                Back to turfs
              </Link>
            </div>
          </div>
        )}

        {variant === "cancelled" && (
          <div className="text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-stone-100 text-stone-600">
              <XCircle className="size-9" />
            </div>
            <h1 className="mt-4 font-heading text-2xl font-bold">Payment cancelled</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              You cancelled the checkout on SSLCommerz. No money was charged.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/checkout/b3" className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
                Try again
              </Link>
              <Link href="/dashboard/player/bookings" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1")}>
                View my bookings
              </Link>
            </div>
          </div>
        )}

        {variant === "refunded" && (
          <div className="text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-violet-50 text-violet-700">
              <RotateCcw className="size-8" />
            </div>
            <h1 className="mt-4 font-heading text-2xl font-bold">Payment refunded automatically</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your hold expired before confirmation and another player booked the slot. We triggered a 100% refund.
            </p>
            <div className="mt-3 flex justify-center">
              <StatusBadge kind="payment" status="REFUNDED" />
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/turfs" className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
                Book another time
              </Link>
              <Link href="/dashboard/player/payments" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1")}>
                View payments
              </Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense fallback={<PavilionLoader label="Verifying payment..." />}>
      <PaymentResultContent />
    </Suspense>
  );
}
