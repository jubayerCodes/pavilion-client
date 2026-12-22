"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Pencil, Plus, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { TurfCardSkeleton, TurfImage } from "@/components/shared/turf-card";
import { formatBDT, formatHour } from "@/lib/format";
import type { Turf } from "@/lib/types";
import { turfs as mockTurfs } from "@/mocks/data";

function OwnerTurfsContent() {
  const router = useRouter();
  const state = usePreviewState();
  const [items, setItems] = useState<Turf[]>(() => mockTurfs.filter((t) => t.ownerId === "u-owner1"));
  const [deleteTarget, setDeleteTarget] = useState<Turf | null>(null);

  const toggleActive = (id: string, checked: boolean) => {
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, isActive: checked } : t)));
    toast.success(checked ? "Turf activated (UI preview)" : "Turf deactivated (UI preview)");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My turfs"
        description="Manage your sports arenas, pricing, and availability."
        actions={
          <Link href="/dashboard/owner/turfs/new" className={buttonVariants()}>
            <Plus className="size-4" /> Add turf
          </Link>
        }
      />

      {state === "loading" && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <TurfCardSkeleton key={i} />
          ))}
        </div>
      )}

      {state === "error" && <ErrorState message="Could not load your turfs." onRetry={() => router.refresh()} />}

      {(state === "empty" || (state === "ready" && items.length === 0)) && (
        <Card>
          <EmptyState
            icon={Trophy}
            title="You haven't listed a turf"
            description="Add your first turf to start receiving bookings."
            action={
              <Link href="/dashboard/owner/turfs/new" className={buttonVariants()}>
                <Plus className="size-4" /> Add turf
              </Link>
            }
          />
        </Card>
      )}

      {state === "ready" && items.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => (
            <Card key={t.id} className="gap-0 overflow-hidden p-0">
              <div className="relative aspect-[16/10] bg-muted">
                <TurfImage src={t.imageUrl} alt={t.name} className="size-full" />
                <Badge className="absolute left-3 top-3 border-0 bg-white/95 text-foreground shadow-sm">
                  {t.sportType}
                </Badge>
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate font-heading text-base font-semibold">{t.name}</h2>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" /> {t.city} · {formatHour(t.openHour)}–{formatHour(t.closeHour)}
                    </p>
                  </div>
                  <Switch
                    checked={t.isActive}
                    onCheckedChange={(v) => toggleActive(t.id, v)}
                    aria-label={`Toggle ${t.name} active`}
                  />
                </div>
                <p className="font-heading text-lg font-bold tabular-nums">
                  {formatBDT(t.pricePerHour)} <span className="text-xs font-normal text-muted-foreground">/ hr</span>
                </p>
                <div className="flex gap-2 border-t pt-3">
                  <Link
                    href={`/dashboard/owner/turfs/${t.id}/edit`}
                    className={buttonVariants({ variant: "outline", size: "sm", className: "flex-1" })}
                  >
                    <Pencil className="size-3.5" /> Edit
                  </Link>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    onClick={() => setDeleteTarget(t)}
                  >
                    <Trash2 className="size-3.5" /> Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : "Delete turf?"}
        description="Delete this turf? This can't be undone. Turfs with active bookings must be deactivated instead."
        confirmLabel="Delete turf"
        destructive
        onConfirm={() => {
          if (deleteTarget) setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
          toast.success("Turf deleted (UI preview)");
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export default function OwnerTurfsPage() {
  return (
    <Suspense fallback={null}>
      <OwnerTurfsContent />
    </Suspense>
  );
}
