"use client";

import { Suspense, use } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Clock, MapPin, ShieldAlert, ShieldCheck, Ticket, User } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/shared/logo";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/states";
import { verifyBookingPass } from "@/features/bookings/api";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";

function VerifyPassContent({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = use(params);
  const searchParams = useSearchParams();
  const sig = searchParams.get("sig") ?? "";

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["bookings", "verify-pass", bookingId, sig],
    queryFn: () => verifyBookingPass(bookingId, sig),
    retry: false,
  });

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-lg space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Logo />
          </Link>
          <span className="rounded-full border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
            Arena Gate Verifier
          </span>
        </div>

        {isLoading && (
          <Card className="space-y-4 p-6" aria-busy="true">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </Card>
        )}

        {isError && (
          <ErrorState message="Could not reach the verification server." onRetry={() => void refetch()} />
        )}

        {!isLoading && !isError && data && (
          <Card className="overflow-hidden border-2">
            {/* Big Gate Verdict Banner */}
            <div
              className={
                data.valid
                  ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 p-6 text-white"
                  : "bg-gradient-to-r from-red-600 via-rose-600 to-red-500 p-6 text-white"
              }
            >
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                  {data.valid ? <ShieldCheck className="size-7" /> : <ShieldAlert className="size-7" />}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/85">
                    {data.valid ? "Authentic Pavilion Pass" : "Entry Denied"}
                  </p>
                  <h1 className="font-heading text-2xl font-extrabold">
                    {data.valid ? "Valid Entry Pass" : "Invalid Pass"}
                  </h1>
                </div>
              </div>
              <p className="mt-3 text-sm text-white/95">{data.reason}</p>
            </div>

            {data.pass ? (
              <div className="space-y-4 p-6 text-sm">
                <div className="flex items-center justify-between rounded-xl border bg-muted/40 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Gate Code</p>
                    <p className="font-mono text-base font-bold text-foreground">{data.pass.gateCode}</p>
                  </div>
                  <StatusBadge kind="booking" status={data.pass.status} />
                </div>

                <div className="space-y-3 rounded-xl border p-4">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">{data.pass.turf.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {data.pass.turf.address}, {data.pass.turf.city} · {data.pass.turf.sportType}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <CalendarDays className="size-4 shrink-0 text-primary" />
                    <span className="font-medium">{formatDate(data.pass.startsAt)}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="size-4 shrink-0 text-primary" />
                    <span className="font-medium tabular-nums">
                      {formatTimeRange(data.pass.startsAt, data.pass.endsAt)} ({data.pass.hours}h)
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <User className="size-4 shrink-0 text-primary" />
                    <span>
                      <span className="font-medium">{data.pass.playerName}</span>{" "}
                      <span className="text-xs text-muted-foreground">({data.pass.playerEmail})</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t pt-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Ticket className="size-3.5" /> {data.pass.payment.tranId}
                    </span>
                    <span className="font-heading font-bold text-emerald-700 tabular-nums">
                      {formatBDT(data.pass.payment.amount)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-sm text-muted-foreground">
                This QR code does not match a valid Pavilion signature. Ask the visitor to open their official pass
                inside their Pavilion account.
              </div>
            )}
          </Card>
        )}

        <div className="text-center">
          <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Go to Pavilion home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerifyPassPage({ params }: { params: Promise<{ bookingId: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-12">
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      }
    >
      <VerifyPassContent params={params} />
    </Suspense>
  );
}
