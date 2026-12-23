"use client";

import { Suspense, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, ShieldBan, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
import { EmptyState } from "@/components/shared/states";
import { useAuth } from "@/features/auth/auth-provider";
import { useDebounce } from "@/hooks/use-debounce";
import { fetchAdminUsers, updateAdminUserBlock, updateAdminUserRole } from "@/features/users/api";
import { ApiError } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import type { Role, User, ViewState } from "@/lib/types";

function AdminUsersContent() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const selfId = currentUser?.id;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [roleFilter, setRoleFilter] = useState<Role | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"active" | "blocked" | "all">("all");

  const [roleChange, setRoleChange] = useState<{ user: User; nextRole: Role } | null>(null);
  const [blockTarget, setBlockTarget] = useState<User | null>(null);

  const { data: users = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "users", { search: debouncedSearch, roleFilter, statusFilter }],
    queryFn: () => fetchAdminUsers({ search: debouncedSearch, role: roleFilter, status: statusFilter }),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) => updateAdminUserRole(id, role),
    onSuccess: (updated) => {
      toast.success(`${updated.name}'s role updated to ${updated.role}.`);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "admin"] });
      setRoleChange(null);
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not update user role.");
    },
  });

  const blockMutation = useMutation({
    mutationFn: ({ id, isBlocked }: { id: string; isBlocked: boolean }) => updateAdminUserBlock(id, isBlocked),
    onSuccess: (updated) => {
      toast.success(updated.isBlocked ? `${updated.name} has been blocked.` : `${updated.name} has been unblocked.`);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "admin"] });
      setBlockTarget(null);
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not update user status.");
    },
  });

  const tableState: ViewState = isLoading ? "loading" : isError ? "error" : users.length === 0 ? "empty" : "ready";

  const columns: Column<User>[] = [
    {
      key: "user",
      header: "User",
      cell: (u) => (
        <div className="flex items-center gap-3">
          <Avatar className="size-9">
            <AvatarImage src={u.avatarUrl || undefined} alt={u.name} referrerPolicy="no-referrer" />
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
            disabled={isSelf || roleMutation.isPending}
            onValueChange={(v) => v && v !== u.role && setRoleChange({ user: u, nextRole: v as Role })}
          >
            <SelectTrigger className="h-8 w-28 text-xs">
              <SelectValue>{u.role === "PLAYER" ? "Player" : u.role === "OWNER" ? "Owner" : "Admin"}</SelectValue>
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
            disabled={isSelf || blockMutation.isPending}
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
        <Select value={roleFilter} onValueChange={(v) => setRoleFilter((v as Role | "all") ?? "all")}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue>
              {roleFilter === "all"
                ? "All roles"
                : roleFilter === "PLAYER"
                  ? "Player"
                  : roleFilter === "OWNER"
                    ? "Owner"
                    : "Admin"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="PLAYER">Player</SelectItem>
            <SelectItem value="OWNER">Owner</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter((v as "active" | "blocked" | "all") ?? "all")}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue>
              {statusFilter === "all" ? "All statuses" : statusFilter === "active" ? "Active" : "Blocked"}
            </SelectValue>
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
        data={users}
        rowKey={(u) => u.id}
        state={tableState}
        onRetry={() => void refetch()}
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
        onOpenChange={(o) => !o && !roleMutation.isPending && setRoleChange(null)}
        title="Change user role?"
        description={
          roleChange ? `Change ${roleChange.user.name}'s role to ${roleChange.nextRole}? This takes effect immediately.` : ""
        }
        confirmLabel={roleMutation.isPending ? "Updating..." : "Change role"}
        onConfirm={() => {
          if (roleChange) {
            roleMutation.mutate({ id: roleChange.user.id, role: roleChange.nextRole });
          }
        }}
      />

      <ConfirmDialog
        open={!!blockTarget}
        onOpenChange={(o) => !o && !blockMutation.isPending && setBlockTarget(null)}
        title={blockTarget?.isBlocked ? `Unblock ${blockTarget.name}?` : `Block ${blockTarget?.name}?`}
        description={
          blockTarget?.isBlocked
            ? `${blockTarget.name} will be able to log in and use Pavilion again.`
            : `Block ${blockTarget?.name}? They won't be able to log in or access private routes.`
        }
        confirmLabel={
          blockMutation.isPending
            ? "Saving..."
            : blockTarget?.isBlocked
              ? "Unblock user"
              : "Block user"
        }
        destructive={!blockTarget?.isBlocked}
        onConfirm={() => {
          if (blockTarget) {
            blockMutation.mutate({ id: blockTarget.id, isBlocked: !blockTarget.isBlocked });
          }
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
