import { apiFetch } from "@/lib/api";
import type { Paginated, SlotInfo, SportType, Turf } from "@/lib/types";

export interface TurfMeta {
  cities: string[];
  activeCities: string[];
  sports: SportType[];
  amenities: string[];
}

export interface TurfQueryParams {
  search?: string;
  city?: string;
  sport?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface TurfMutationPayload {
  name: string;
  description: string;
  city: string;
  address: string;
  sportType: Turf["sportType"];
  surface: string;
  pricePerHour: number;
  openHour: number;
  closeHour: number;
  amenities: string[];
  imageUrl: string;
  images: string[];
  isActive: boolean;
}

const buildTurfQueryString = (params: TurfQueryParams = {}): string => {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.city && params.city !== "all") qs.set("city", params.city);
  if (params.sport && params.sport !== "all") qs.set("sport", params.sport);
  if (params.minPrice !== undefined && params.minPrice !== "") qs.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined && params.maxPrice !== "") qs.set("maxPrice", String(params.maxPrice));
  if (params.sort) qs.set("sort", params.sort);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const str = qs.toString();
  return str ? `?${str}` : "";
};

export const fetchTurfMeta = async (): Promise<TurfMeta> => {
  const res = await apiFetch<TurfMeta>("/api/turfs/meta");
  return res.data;
};

export const fetchTurfs = async (params: TurfQueryParams = {}): Promise<Paginated<Turf>> => {
  const res = await apiFetch<Turf[], Paginated<Turf>["meta"]>(`/api/turfs${buildTurfQueryString(params)}`);
  return {
    data: res.data,
    meta: res.meta ?? { page: 1, limit: 12, total: res.data.length, totalPages: 1 },
  };
};

export const fetchAdminTurfs = async (params: TurfQueryParams = {}): Promise<Paginated<Turf>> => {
  const res = await apiFetch<Turf[], Paginated<Turf>["meta"]>(`/api/turfs/admin/all${buildTurfQueryString(params)}`);
  return {
    data: res.data,
    meta: res.meta ?? { page: 1, limit: 50, total: res.data.length, totalPages: 1 },
  };
};

export const fetchMyTurfs = async (): Promise<Turf[]> => {
  const res = await apiFetch<Turf[]>("/api/turfs/mine");
  return res.data;
};

export const fetchTurfById = async (id: string): Promise<Turf> => {
  const res = await apiFetch<Turf>(`/api/turfs/${encodeURIComponent(id)}`);
  return res.data;
};

export const fetchTurfSlots = async (
  id: string,
  date: string,
): Promise<{ turfId: string; date: string; slots: SlotInfo[] }> => {
  const res = await apiFetch<{ turfId: string; date: string; slots: SlotInfo[] }>(
    `/api/turfs/${encodeURIComponent(id)}/slots?date=${encodeURIComponent(date)}`,
  );
  return res.data;
};

export const createTurf = async (payload: TurfMutationPayload): Promise<Turf> => {
  const res = await apiFetch<Turf>("/api/turfs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
};

export const updateTurf = async (id: string, payload: Partial<TurfMutationPayload>): Promise<Turf> => {
  const res = await apiFetch<Turf>(`/api/turfs/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
};

export const deleteTurf = async (id: string): Promise<{ id: string }> => {
  const res = await apiFetch<{ id: string }>(`/api/turfs/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return res.data;
};
