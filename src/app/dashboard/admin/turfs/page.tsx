"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { formatBDT } from "@/lib/format";
import type { Turf } from "@/lib/types";
import { turfs as mockTurfs } from "@/mocks/data";

function AdminTurfsContent() {
  const router = useRouter();
  const state = usePreviewState();
  const [list, setList] = useState<Turf[]>(mockTurfs);
  const [deleteTarget, setDeleteTarget] = useState<Turf | null>(null);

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
            onClick={() => {
              setList((prev) => prev.map((x) => (x.id === t.id ? { ...x, isActive: !x.isActive } : x)));
              toast.success(t.isActive ? "Turf deactivated (UI preview)" : "Turf activated (UI preview)");
            }}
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
        state={state}
        onRetry={() => router.refresh()}
        emptyState={
          <EmptyState icon={Trophy} title="No turfs listed yet" description="Turfs created by owners will appear here." />
        }
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : "Delete turf?"}
        description="Delete this turf? This can't be undone."
        confirmLabel="Delete turf"
        destructive
        onConfirm={() => {
          if (deleteTarget) setList((prev) => prev.filter((x) => x.id !== deleteTarget.id));
          toast.success("Turf deleted (UI preview)");
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export default function AdminTurfsPage() {
  return (
    <Suspense fallback={null}>
      <AdminTurfsContent />
    </Suspense>
  );
}
