"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Clock, Lightbulb, Loader2, MapPin, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-provider";
import { createBooking } from "@/features/bookings/api";
import { BookingSummary } from "@/features/bookings/components/booking-summary";
import { ApiError } from "@/lib/api";
import { PavilionLoader } from "@/components/shared/page-loader";
import { SlotGrid, SlotGridSkeleton, type SlotSelection } from "@/features/turfs/components/slot-grid";
import { ErrorState } from "@/components/shared/states";
import { AMENITY_ICONS, TurfImage } from "@/features/turfs/components/turf-card";
import { formatBDT, formatHour, formatTimeRange } from "@/lib/format";
import { fetchTurfById, fetchTurfSlots } from "@/features/turfs/api";

const todayDateStr = () => new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
const maxDateStr = () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

function TurfDetailsContent({ id }: { id: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [date, setDate] = useState(todayDateStr);
  const [selection, setSelection] = useState<SlotSelection | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const turfQuery = useQuery({
    queryKey: ["turfs", "detail", id],
    queryFn: () => fetchTurfById(id),
  });

  const slotsQuery = useQuery({
    queryKey: ["turfs", "slots", id, date],
    queryFn: () => fetchTurfSlots(id, date),
    enabled: !!turfQuery.data,
  });

  const bookMutation = useMutation({
    mutationFn: createBooking,
    onSuccess: (booking) => {
      void queryClient.invalidateQueries({ queryKey: ["turfs", "slots", id, date] });
      toast.success("Slot held for 10 minutes! Complete payment at checkout.");
      router.push(`/checkout/${booking.id}`);
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 409) {
        toast.error("That time was just taken. Please pick another.");
        setSelection(null);
        void slotsQuery.refetch();
      } else {
        toast.error(err instanceof ApiError ? err.message : "Could not create booking.");
      }
    },
  });

  if (turfQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8" aria-busy="true">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="aspect-[16/9] w-full rounded-2xl md:aspect-[21/9]" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
          <Card className="space-y-4 p-5">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-10 w-full" />
            <SlotGridSkeleton />
            <Skeleton className="h-10 w-full" />
          </Card>
        </div>
      </div>
    );
  }

  if (turfQuery.isError || !turfQuery.data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          message={turfQuery.error instanceof Error ? turfQuery.error.message : "Could not load turf details."}
          onRetry={() => void turfQuery.refetch()}
        />
      </div>
    );
  }

  const turf = turfQuery.data;
  const gallery = turf.images.length ? turf.images : [turf.imageUrl];
  const activePhoto = selectedPhoto ?? turf.imageUrl;
  const slots = slotsQuery.data?.slots ?? [];
  const isOwnerOfTurf = user?.id === turf.ownerId;
  const total = selection ? turf.pricePerHour * selection.hours : 0;

  const handleLimit = (reason: "max" | "blocked") => {
    if (reason === "max") toast.info("You can book up to 3 hours at a time.");
    else toast.info("Hours must be consecutive and available.");
  };

  const handleBook = () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/turfs/${turf.id}`)}`);
      return;
    }
    if (!selection) {
      toast.error("Please select at least 1 hour slot first.");
      return;
    }
    bookMutation.mutate({
      turfId: turf.id,
      date,
      startHour: selection.start,
      hours: selection.hours,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:pb-12">
      <Link
        href="/turfs"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" /> Back to turfs
      </Link>

      {/* Photo gallery (featured image + clickable thumbnails) */}
      <div className="space-y-3">
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border bg-muted md:aspect-[21/9]">
          <TurfImage src={activePhoto} alt={turf.name} className="size-full" />
          {activePhoto === turf.imageUrl && (
            <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur-sm">
              Featured photo
            </span>
          )}
        </div>
        {gallery.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {gallery.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setSelectedPhoto(url)}
                aria-label={`View photo ${idx + 1}`}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border transition-all ${
                  activePhoto === url
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-border opacity-75 hover:opacity-100"
                }`}
              >
                <TurfImage src={url} alt={`${turf.name} photo ${idx + 1}`} className="size-full" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Header */}
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="rounded-full">{turf.sportType}</Badge>
            <Badge variant="secondary" className="rounded-full">
              {turf.surface}
            </Badge>
            {!turf.isActive && (
              <Badge variant="destructive" className="rounded-full">
                Inactive
              </Badge>
            )}
          </div>
          <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight md:text-3xl">{turf.name}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0 text-primary" /> {turf.address}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="font-heading text-2xl font-bold tabular-nums">
            {formatBDT(turf.pricePerHour)}
            <span className="text-sm font-normal text-muted-foreground"> / hr</span>
          </p>
          <p className="text-xs text-muted-foreground">Managed by {turf.ownerName}</p>
        </div>
      </div>

      {/* 2-column content + sticky booking card */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="font-heading text-lg font-semibold">About this arena</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{turf.description}</p>
          </Card>

          <Card className="p-6">
            <h2 className="font-heading text-lg font-semibold">Amenities</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {turf.amenities.map((a) => {
                const Icon = AMENITY_ICONS[a] ?? Lightbulb;
                return (
                  <div key={a} className="flex items-center gap-2.5 rounded-lg border bg-background p-3 text-sm">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
                      <Icon className="size-4" />
                    </div>
                    <span className="font-medium">{a}</span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-heading text-lg font-semibold">Opening hours &amp; booking rules</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 size-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Daily hours</p>
                  <p className="text-sm text-muted-foreground">
                    {formatHour(turf.openHour)} – {formatHour(turf.closeHour)} (Asia/Dhaka)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Multi-hour booking</p>
                  <p className="text-sm text-muted-foreground">
                    Book 1 to 3 consecutive hours. Bookings close 30 minutes before start.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div>
          <Card className="sticky top-24 space-y-5 p-5">
            <div>
              <h2 className="font-heading text-lg font-semibold">Book your slot</h2>
              <p className="text-xs text-muted-foreground">Pick a date and click 1 to 3 consecutive free hours.</p>
            </div>

            {!turf.isActive && (
              <Alert variant="destructive">
                <ShieldAlert className="size-4" />
                <AlertTitle>Turf unavailable</AlertTitle>
                <AlertDescription>This venue is not accepting bookings right now.</AlertDescription>
              </Alert>
            )}

            <div>
              <Label htmlFor="booking-date" className="mb-1.5 block text-sm">
                Date
              </Label>
              <Input
                id="booking-date"
                type="date"
                value={date}
                min={todayDateStr()}
                max={maxDateStr()}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSelection(null);
                }}
              />
            </div>

            <div>
              <Label className="mb-2 block text-sm">Available hours</Label>
              {slotsQuery.isLoading ? (
                <SlotGridSkeleton />
              ) : slotsQuery.isError ? (
                <ErrorState message="Could not load slots." onRetry={() => void slotsQuery.refetch()} className="py-6" />
              ) : (
                <SlotGrid slots={slots} value={selection} onChange={setSelection} maxHours={3} onLimit={handleLimit} />
              )}
            </div>

            {selection ? (
              <div className="rounded-xl border bg-background p-4">
                <p className="mb-3 text-xs font-semibold text-primary">
                  {selection.hours} {selection.hours === 1 ? "hour" : "hours"} selected ·{" "}
                  {formatTimeRange(selection.start, selection.start + selection.hours)}
                </p>
                <BookingSummary
                  turfName={turf.name}
                  date={date}
                  startsAt={selection.start}
                  endsAt={selection.start + selection.hours}
                  hours={selection.hours}
                  pricePerHour={turf.pricePerHour}
                />
              </div>
            ) : (
              <p className="rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground">
                Select a free hour above to see the price breakdown.
              </p>
            )}

            <Separator />

            {isOwnerOfTurf ? (
              <div className="rounded-lg border bg-muted p-3 text-center text-sm font-medium text-muted-foreground">
                You own this turf
              </div>
            ) : (
              <Button
                size="lg"
                className="h-11 w-full"
                disabled={!turf.isActive || !selection || bookMutation.isPending}
                onClick={handleBook}
              >
                {bookMutation.isPending && <Loader2 className="animate-spin" />}
                {selection ? `Book & Pay · ${formatBDT(total)}` : "Select a time slot"}
              </Button>
            )}
            <p className="text-center text-xs text-muted-foreground">Your slot is held for 10 minutes at checkout.</p>
          </Card>
        </div>
      </div>

      {/* Mobile sticky bottom booking bar */}
      {!isOwnerOfTurf && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t bg-card px-4 py-3 shadow-lg lg:hidden">
          <div>
            <p className="text-xs text-muted-foreground">
              {selection
                ? `${selection.hours}h · ${formatTimeRange(selection.start, selection.start + selection.hours)}`
                : "Per hour"}
            </p>
            <p className="font-heading text-lg font-bold tabular-nums">
              {formatBDT(selection ? total : turf.pricePerHour)}
            </p>
          </div>
          <Button size="lg" disabled={!turf.isActive || !selection || bookMutation.isPending} onClick={handleBook}>
            {bookMutation.isPending && <Loader2 className="animate-spin" />}
            Book &amp; Pay
          </Button>
        </div>
      )}
    </div>
  );
}

function TurfDetailsWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <TurfDetailsContent id={id} />;
}

export default function TurfDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PavilionLoader label="Loading turf details..." />}>
      <TurfDetailsWrapper params={params} />
    </Suspense>
  );
}
