"use client";

import { Suspense, use, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { toPng } from "html-to-image";
import { ArrowLeft, Download, FileText, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/states";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { fetchBookingPass } from "@/features/bookings/api";
import { EntryPassCard } from "@/features/bookings/components/entry-pass-card";

function EntryPassContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const passRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const { data: pass, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["bookings", "pass", id],
    queryFn: () => fetchBookingPass(id),
  });

  const handleDownloadPng = async () => {
    if (!passRef.current || !pass) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(passRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#fafaf9",
      });
      const link = document.createElement("a");
      link.download = `Pavilion-Pass-${pass.gateCode}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Entry pass saved as PNG!");
    } catch {
      toast.error("Could not generate pass image. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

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
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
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
            <Button size="sm" disabled={downloading} onClick={handleDownloadPng}>
              {downloading ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
              {downloading ? "Saving PNG..." : "Download Pass (PNG)"}
            </Button>
          </div>
        </div>

        {/* Padded wrapper so rounded corners and colors export cleanly into the PNG image */}
        <div ref={passRef} className="rounded-3xl bg-background p-3 sm:p-4">
          <EntryPassCard pass={pass} />
        </div>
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
