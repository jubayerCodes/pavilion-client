"use client";

import { Suspense, use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, FileText, Printer, ShieldCheck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/states";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { fetchBookingPass } from "@/features/bookings/api";
import { EntryPassCard } from "@/features/bookings/components/entry-pass-card";

function EntryPassContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: pass, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["bookings", "pass", id],
    queryFn: () => fetchBookingPass(id),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12" aria-busy="true">
        <Skeleton className="h-[420px] w-full rounded-3xl" />
      </div>
    );
  }

  if (isError || !pass) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load your entry pass."}
          onRetry={() => void refetch()}
        />
        <div className="mt-4 text-center">
          <Link href="/dashboard/player/bookings" className={buttonVariants({ variant: "outline" })}>
            <ArrowLeft className="size-4" /> Back to my bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-4xl">
        <div className="print-hidden mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard/player/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-4" /> Back to bookings
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Link href={pass.verifyPath} className={buttonVariants({ variant: "outline", size: "sm" })}>
              <ShieldCheck className="size-4" /> Gate verification view
            </Link>
            <Link href={`/bookings/${pass.bookingId}/receipt`} className={buttonVariants({ variant: "outline", size: "sm" })}>
              <FileText className="size-4" /> Receipt
            </Link>
            <Button size="sm" onClick={() => window.print()}>
              <Printer className="size-4" /> Print / Save Pass
            </Button>
          </div>
        </div>

        <EntryPassCard pass={pass} />
      </div>
    </div>
  );
}

export default function BookingPassPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <RoleGuard>
      <Suspense fallback={null}>
        <EntryPassContent params={params} />
      </Suspense>
    </RoleGuard>
  );
}
