"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/states";
import { ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { deleteTurf, fetchAdminTurfs, updateTurf } from "@/features/turfs/api";
import type { Turf, ViewState } from "@/lib/types";

export default function AdminTurfsPage() {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Turf | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["turfs", "admin"],
    queryFn: () => fetchAdminTurfs({ limit: 50 }),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => updateTurf(id, { isActive }),
    onSuccess: (_res, vars) => {
      toast.success(vars.isActive ? "Turf activated." : "Turf deactivated.");
      void queryClient.invalidateQueries({ queryKey: ["turfs"] });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not update turf."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTurf(id),
    onSuccess: () => {
      toast.success("Turf deleted.");
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["turfs"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not delete turf.");
      setDeleteTarget(null);
    },
  });

  const list = data?.data ?? [];
  const viewState: ViewState = isLoading ? "loading" : isError ? "error" : list.length === 0 ? "empty" : "ready";

  const columns: Column<Turf>[] = [
    {
      key: "name",
      header: "Turf",
      cell: (t) => (
        <div>
          <p className="font-medium">{t.name}</p>
          <p className="text-xs text-muted-foreground">{t.sportType}</p>
        </div>
      ),
    },
    { key: "owner", header: "Owner", cell: (t) => t.ownerName },
    { key: "city", header: "City", cell: (t) => t.city },
    { key: "price", header: "Price / hr", cell: (t) => <span className="font-medium tabular-nums">{formatBDT(t.pricePerHour)}</span> },
    {
      key: "status",
      header: "Status",
      cell: (t) =>
        t.isActive ? (
          <Badge className="rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">Active</Badge>
        ) : (
          <Badge className="rounded-full border border-stone-200 bg-stone-100 text-stone-700">Inactive</Badge>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (t) => (
        <div className="flex justify-end gap-1.5">
          <Button
            size="xs"
            variant="outline"
            disabled={toggleMutation.isPending}
            onClick={() => toggleMutation.mutate({ id: t.id, isActive: !t.isActive })}
          >
            {t.isActive ? "Deactivate" : "Activate"}
          </Button>
          <Button size="xs" variant="destructive" onClick={() => setDeleteTarget(t)}>
            <Trash2 className="size-3.5" /> Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="All turfs" description="Review every venue listed on Pavilion." />
      <DataTable
        columns={columns}
        data={list}
        rowKey={(t) => t.id}
        state={viewState}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyState={
          <EmptyState icon={Trophy} title="No turfs listed yet" description="Turfs created by owners will appear here." />
        }
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : "Delete turf?"}
        description="Delete this turf? This can't be undone. Turfs with active bookings must be deactivated instead."
        confirmLabel="Delete turf"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
}
