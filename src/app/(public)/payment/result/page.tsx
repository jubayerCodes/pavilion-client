"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, FileText, RotateCcw, Ticket, XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { BookingSummary } from "@/features/bookings/components/booking-summary";
import { fetchPaymentStatus } from "@/features/payments/api";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/states";
import { cn } from "@/lib/utils";

function PaymentResultContent() {
  const params = useSearchParams();
  const tranId = params.get("tranId") ?? "";

  // Always fetch verified status from the server — never trust URL query params (PRD F4)
  const { data: payment, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["payments", "status", tranId],
    queryFn: () => fetchPaymentStatus(tranId),
    enabled: !!tranId,
    refetchInterval: (query) => (query.state.data?.status === "PENDING" ? 2000 : false),
  });

  if (!tranId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <ErrorState message="Missing transaction reference." />
      </div>
    );
  }

  if (isLoading) {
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

  if (isError || !payment) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <ErrorState
          message={error instanceof Error ? error.message : "We couldn't verify your payment right now."}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const booking = payment.booking;
  const isPaid = payment.status === "PAID";
  const isRefunded =
    payment.status === "REFUNDED" || payment.status === "REFUND_PENDING" || payment.status === "REFUND_FAILED";
  const isFailed = payment.status === "FAILED";
  const isCancelled = payment.status === "CANCELLED";

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Card className="p-6 sm:p-8">
        {isPaid && (
          <>
            <div className="text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-primary">
                <CheckCircle2 className="size-9" />
              </div>
              <h1 className="mt-4 font-heading text-2xl font-bold">Payment successful</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Your payment is verified by the server. Waiting for the turf owner&apos;s approval.
              </p>
              <div className="mt-3 flex justify-center gap-2">
                <StatusBadge kind="booking" status={booking.status} />
                <StatusBadge kind="payment" status={payment.status} />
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
              <Link href={`/bookings/${booking.id}/pass`} className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
                <Ticket className="size-4" /> View Entry Pass
              </Link>
              <Link
                href={`/bookings/${booking.id}/receipt`}
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1")}
              >
                <FileText className="size-4" /> Download receipt
              </Link>
            </div>
            <div className="mt-2.5 text-center">
              <Link href="/dashboard/player/bookings" className="text-xs font-medium text-primary hover:underline">
                Go to my bookings →
              </Link>
            </div>
          </>
        )}

        {payment.status === "PENDING" && (
          <div className="text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-50 text-amber-700">
              <Clock className="size-9" />
            </div>
            <h1 className="mt-4 font-heading text-2xl font-bold">Verifying payment…</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Waiting for SSLCommerz confirmation. This page refreshes automatically.
            </p>
          </div>
        )}

        {isFailed && (
          <div className="text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-50 text-destructive">
              <XCircle className="size-9" />
            </div>
            <h1 className="mt-4 font-heading text-2xl font-bold">Payment failed</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              The gateway declined the transaction. Your slot is still held if the 10-minute timer hasn&apos;t ended.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href={`/checkout/${booking.id}`} className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
                Try again
              </Link>
              <Link href="/turfs" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1")}>
                Back to turfs
              </Link>
            </div>
          </div>
        )}

        {isCancelled && (
          <div className="text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-stone-100 text-stone-600">
              <XCircle className="size-9" />
            </div>
            <h1 className="mt-4 font-heading text-2xl font-bold">Payment cancelled</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              You cancelled the checkout on SSLCommerz. No money was charged.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href={`/checkout/${booking.id}`} className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
                Try again
              </Link>
              <Link
                href="/dashboard/player/bookings"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1")}
              >
                View my bookings
              </Link>
            </div>
          </div>
        )}

        {isRefunded && (
          <div className="text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-violet-50 text-violet-700">
              <RotateCcw className="size-8" />
            </div>
            <h1 className="mt-4 font-heading text-2xl font-bold">Automatic refund triggered</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {payment.refundReason || "Your payment is being refunded automatically."}
            </p>
            <div className="mt-3 flex justify-center">
              <StatusBadge kind="payment" status={payment.status} />
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/turfs" className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
                Book another time
              </Link>
              <Link
                href="/dashboard/player/payments"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1")}
              >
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
    <RoleGuard>
      <Suspense fallback={null}>
        <PaymentResultContent />
      </Suspense>
    </RoleGuard>
  );
}
