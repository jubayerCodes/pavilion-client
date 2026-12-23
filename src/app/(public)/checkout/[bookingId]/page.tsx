"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { BookingSummary } from "@/components/shared/booking-summary";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { HoldCountdown } from "@/components/shared/hold-countdown";
import { PageHeader } from "@/components/shared/page-header";
import { PavilionLoader } from "@/components/shared/page-loader";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { TurfImage } from "@/components/shared/turf-card";
import { formatBDT, formatTimeRange } from "@/lib/format";
import { bookings } from "@/mocks/data";

function CheckoutContent({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const state = usePreviewState();
  const booking = bookings.find((b) => b.id === bookingId) ?? bookings[2];

  const [notes, setNotes] = useState(booking.notes ?? "");
  const [expired, setExpired] = useState(false);
  const [paying, setPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const pricePerHour = Math.round(booking.totalPrice / booking.hours);

  if (state === "loading") {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8" aria-busy="true">
        <Skeleton className="h-8 w-52" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <Card className="space-y-4 p-6 lg:col-span-3">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </Card>
          <Card className="space-y-4 p-6 lg:col-span-2">
            <Skeleton className="h-8 w-36 rounded-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-11 w-full" />
          </Card>
        </div>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState message="Could not load checkout details." onRetry={() => router.refresh()} />
      </div>
    );
  }

  if (state === "empty" || expired) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <Card>
          <EmptyState
            icon={Clock}
            title="Your hold expired"
            description="Your 10-minute hold ended before payment was completed. Choose a time again to re-book."
            action={
              <Link href={`/turfs/${booking.turf.id}`} className={buttonVariants()}>
                Choose another time
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const handlePay = () => {
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      router.push(`/payment/result?tranId=${booking.payment?.tranId ?? "PAV1003"}`);
    }, 600);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={`/turfs/${booking.turf.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" /> Back to turf
      </Link>

      <PageHeader title="Complete your booking" description="Review your time slot and pay securely via SSLCommerz." />

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Left: Order summary */}
        <Card className="space-y-6 p-6 lg:col-span-3">
          <div className="flex gap-4">
            <div className="size-20 shrink-0 overflow-hidden rounded-xl border bg-muted">
              <TurfImage src={booking.turf.imageUrl} alt={booking.turf.name} className="size-full" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-heading text-lg font-semibold">{booking.turf.name}</h2>
              <p className="text-sm text-muted-foreground">{booking.turf.city}</p>
              <p className="mt-1 text-sm font-medium text-primary">
                {formatTimeRange(booking.startsAt, booking.endsAt)} ({booking.hours}{" "}
                {booking.hours === 1 ? "hour" : "hours"})
              </p>
            </div>
          </div>

          <Separator />

          <BookingSummary
            turfName={booking.turf.name}
            date={booking.startsAt}
            startsAt={booking.startsAt}
            endsAt={booking.endsAt}
            hours={booking.hours}
            pricePerHour={pricePerHour}
          />

          <Separator />

          <div>
            <Label htmlFor="checkout-notes" className="mb-1.5 block">
              Notes for the turf owner (optional)
            </Label>
            <Textarea
              id="checkout-notes"
              maxLength={200}
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Need bibs or an extra match ball..."
            />
            <p className="mt-1 text-right text-xs text-muted-foreground tabular-nums">{notes.length}/200</p>
          </div>
        </Card>

        {/* Right: Payment card */}
        <Card className="flex flex-col justify-between space-y-5 p-6 lg:col-span-2">
          <div className="space-y-4">
            <HoldCountdown initialSeconds={582} onExpire={() => setExpired(true)} />
            <div>
              <h2 className="font-heading text-lg font-semibold">Pay with SSLCommerz</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your slot is held for you. Pay before the timer ends.
              </p>
            </div>

            <div className="rounded-xl border bg-background p-4 text-xs text-muted-foreground">
              <p className="flex items-center gap-2 font-medium text-foreground">
                <ShieldCheck className="size-4 text-primary" /> Verified on the server
              </p>
              <p className="mt-1.5 leading-relaxed">
                You&apos;ll be redirected to SSLCommerz. Pay with cards, bKash, Nagad, and more. Automatic refunds
                apply if the owner declines.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <Button size="lg" className="h-11 w-full" disabled={paying} onClick={handlePay}>
              {paying ? <Loader2 className="animate-spin" /> : <CreditCard className="size-4" />}
              {paying ? "Redirecting…" : `Pay ${formatBDT(booking.totalPrice)}`}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => setCancelOpen(true)}>
              Cancel booking
            </Button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this booking?"
        description="Your held slot will be released immediately so other players can book it."
        confirmLabel="Cancel booking"
        destructive
        onConfirm={() => {
          setCancelOpen(false);
          toast.success("Booking cancelled.");
          router.push("/dashboard/player/bookings");
        }}
      />
    </div>
  );
}

function CheckoutWrapper({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = use(params);
  return <CheckoutContent bookingId={bookingId} />;
}

export default function CheckoutPage({ params }: { params: Promise<{ bookingId: string }> }) {
  return (
    <Suspense fallback={<PavilionLoader label="Preparing checkout..." />}>
      <CheckoutWrapper params={params} />
    </Suspense>
  );
}
