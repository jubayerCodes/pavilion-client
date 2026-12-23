"use client";

import Link from "next/link";
import { useState } from "react";
import { Droplets, Car, Lightbulb, MapPin, ShieldPlus, Shirt, Wifi, Coffee, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import type { Turf } from "@/lib/types";
import { cn } from "@/lib/utils";

export const AMENITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Floodlights: Lightbulb,
  Parking: Car,
  Washroom: Droplets,
  "Changing room": Shirt,
  "Drinking water": Droplets,
  Cafeteria: Coffee,
  "First aid": ShieldPlus,
  "Wi-Fi": Wifi,
};

/** Turf photo with a graceful fallback if the URL is missing or fails to load. */
export function TurfImage({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn("flex items-center justify-center bg-gradient-to-br from-emerald-100 to-emerald-50 text-primary/60", className)}
      >
        <Trophy className="size-10" aria-hidden="true" />
      </div>
    );
  }
  // Plain <img>: turf images come from owner-supplied URLs on any host.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cn("object-cover", className)} />;
}

export function TurfCard({ turf }: { turf: Turf }) {
  return (
    <Link href={`/turfs/${turf.id}`} className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
      <Card className="gap-0 overflow-hidden p-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md">
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          <TurfImage src={turf.imageUrl} alt={turf.name} className="size-full transition-transform duration-300 group-hover:scale-105" />
          <Badge className="absolute left-3 top-3 border-0 bg-white/95 text-foreground shadow-sm">{turf.sportType}</Badge>
        </div>
        <div className="space-y-3 p-4">
          <div>
            <h3 className="truncate font-heading text-base font-semibold">{turf.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{turf.city}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {turf.amenities.slice(0, 3).map((a) => {
              const Icon = AMENITY_ICONS[a] ?? Lightbulb;
              return (
                <span key={a} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  <Icon className="size-3" /> {a}
                </span>
              );
            })}
          </div>
          <div className="flex items-baseline justify-between border-t pt-3">
            <p>
              <span className="font-heading text-lg font-bold tabular-nums">{formatBDT(turf.pricePerHour)}</span>
              <span className="text-sm text-muted-foreground"> / hr</span>
            </p>
            <span className="text-sm font-medium text-primary">View</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function TurfCardSkeleton() {
  return (
    <Card className="gap-0 overflow-hidden p-0" aria-hidden="true">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-6 w-1/2" />
      </div>
    </Card>
  );
}
