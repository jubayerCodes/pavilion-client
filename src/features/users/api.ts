import { apiFetch } from "@/lib/api";
import type { Role, User } from "@/lib/types";

export interface ListUsersParams {
  search?: string;
  role?: Role | "all";
  status?: "active" | "blocked" | "all";
}

export const fetchAdminUsers = async (params: ListUsersParams = {}): Promise<User[]> => {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.role && params.role !== "all") qs.set("role", params.role);
  if (params.status && params.status !== "all") qs.set("status", params.status);

  const query = qs.toString();
  const res = await apiFetch<User[]>(`/api/users${query ? `?${query}` : ""}`);
  return res.data;
};

export const updateAdminUserRole = async (id: string, role: Role): Promise<User> => {
  const res = await apiFetch<User>(`/api/users/${encodeURIComponent(id)}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
  return res.data;
};

export const updateAdminUserBlock = async (id: string, isBlocked: boolean): Promise<User> => {
  const res = await apiFetch<User>(`/api/users/${encodeURIComponent(id)}/block`, {
    method: "PATCH",
    body: JSON.stringify({ isBlocked }),
  });
  return res.data;
};
