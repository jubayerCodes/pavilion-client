"use client";

import { Suspense, useMemo, useState } from "react";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { useRouter } from "next/navigation";
import { Search, ShieldBan, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/states";
import { usePreviewState } from "@/components/shared/state-preview";
import { formatDate, initials } from "@/lib/format";
import type { Role, User } from "@/lib/types";
import { currentUsers, users as mockUsers } from "@/mocks/data";

function AdminUsersContent() {
  const router = useRouter();
  const state = usePreviewState();
  const selfId = currentUsers.ADMIN.id;

  const [list, setList] = useState<User[]>(mockUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [roleChange, setRoleChange] = useState<{ user: User; nextRole: Role } | null>(null);
  const [blockTarget, setBlockTarget] = useState<User | null>(null);

  const filtered = useMemo(() => {
    return list.filter((u) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      }
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter === "active" && u.isBlocked) return false;
      if (statusFilter === "blocked" && !u.isBlocked) return false;
      return true;
    });
  }, [list, search, roleFilter, statusFilter]);

  const columns: Column<User>[] = [
    {
      key: "user",
      header: "User",
      cell: (u) => (
        <div className="flex items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback className="bg-secondary text-xs font-semibold text-primary">
              {initials(u.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">
              {u.name} {u.id === selfId && <span className="text-xs text-muted-foreground">(You)</span>}
            </p>
            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      cell: (u) => {
        const isSelf = u.id === selfId;
        const select = (
          <Select
            value={u.role}
            disabled={isSelf}
            onValueChange={(v) => v && v !== u.role && setRoleChange({ user: u, nextRole: v as Role })}
          >
            <SelectTrigger className="h-8 w-28 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PLAYER">Player</SelectItem>
              <SelectItem value="OWNER">Owner</SelectItem>
              <SelectItem value="ADMIN">Admin</SelectItem>
            </SelectContent>
          </Select>
        );
        return isSelf ? (
          <Tooltip>
            <TooltipTrigger render={<span className="inline-block" tabIndex={0} />}>{select}</TooltipTrigger>
            <TooltipContent>You can&apos;t change your own account</TooltipContent>
          </Tooltip>
        ) : (
          select
        );
      },
    },
    {
      key: "status",
      header: "Status",
      cell: (u) =>
        u.isBlocked ? (
          <Badge className="rounded-full border border-red-200 bg-red-50 text-red-700">Blocked</Badge>
        ) : (
          <Badge className="rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">Active</Badge>
        ),
    },
    { key: "joined", header: "Joined", cell: (u) => formatDate(u.createdAt) },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (u) => {
        const isSelf = u.id === selfId;
        const btn = (
          <Button
            size="xs"
            variant={u.isBlocked ? "outline" : "destructive"}
            disabled={isSelf}
            onClick={() => setBlockTarget(u)}
          >
            {u.isBlocked ? (
              <>
                <ShieldCheck className="size-3.5" /> Unblock
              </>
            ) : (
              <>
                <ShieldBan className="size-3.5" /> Block
              </>
            )}
          </Button>
        );
        return isSelf ? (
          <Tooltip>
            <TooltipTrigger render={<span className="inline-block" tabIndex={0} />}>{btn}</TooltipTrigger>
            <TooltipContent>You can&apos;t change your own account</TooltipContent>
          </Tooltip>
        ) : (
          btn
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description="Manage platform accounts, assign roles, and block or unblock access." />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v ?? "all")}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="PLAYER">Player</SelectItem>
            <SelectItem value="OWNER">Owner</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "all")}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(u) => u.id}
        state={state}
        onRetry={() => router.refresh()}
        emptyState={
          <EmptyState
            icon={Users}
            title="No users match your search"
            description="Try clearing the search or role filter."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setRoleFilter("all");
                  setStatusFilter("all");
                }}
              >
                Clear filters
              </Button>
            }
          />
        }
      />

      <ConfirmDialog
        open={!!roleChange}
        onOpenChange={(o) => !o && setRoleChange(null)}
        title="Change user role?"
        description={
          roleChange ? `Change ${roleChange.user.name}'s role to ${roleChange.nextRole}? This takes effect immediately.` : ""
        }
        confirmLabel="Change role"
        onConfirm={() => {
          if (roleChange) {
            setList((prev) =>
              prev.map((u) => (u.id === roleChange.user.id ? { ...u, role: roleChange.nextRole } : u)),
            );
            toast.success("User role updated (UI preview)");
          }
          setRoleChange(null);
        }}
      />

      <ConfirmDialog
        open={!!blockTarget}
        onOpenChange={(o) => !o && setBlockTarget(null)}
        title={blockTarget?.isBlocked ? `Unblock ${blockTarget.name}?` : `Block ${blockTarget?.name}?`}
        description={
          blockTarget?.isBlocked
            ? `${blockTarget.name} will be able to log in and use Pavilion again.`
            : `Block ${blockTarget?.name}? They won't be able to log in or book.`
        }
        confirmLabel={blockTarget?.isBlocked ? "Unblock user" : "Block user"}
        destructive={!blockTarget?.isBlocked}
        onConfirm={() => {
          if (blockTarget) {
            setList((prev) =>
              prev.map((u) => (u.id === blockTarget.id ? { ...u, isBlocked: !u.isBlocked } : u)),
            );
            toast.success(blockTarget.isBlocked ? "User unblocked (UI preview)" : "User blocked (UI preview)");
          }
          setBlockTarget(null);
        }}
      />
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <AdminUsersContent />
    </Suspense>
  );
}
