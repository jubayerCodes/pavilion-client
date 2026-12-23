import { apiFetch } from "@/lib/api";
import type { Booking, PaymentStatus } from "@/lib/types";

export interface RevenuePoint {
  date: string;
  revenue: number;
}

export interface StatusBreakdownPoint {
  status: string;
  value: number;
  fill: string;
}

export interface StatsPaymentRow {
  id: string;
  tranId: string;
  amount: number;
  currency: string;
  method?: string | null;
  status: PaymentStatus;
  paidAt?: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string };
  booking: {
    id: string;
    startsAt: string;
    endsAt: string;
    hours: number;
    status: string;
    createdAt: string;
    turf: { id: string; name: string; city: string; sportType: string };
  };
}

export interface PlayerStatsResponse {
  summary: {
    total: number;
    upcoming: number;
    completed: number;
    spent: number;
  };
  nextBooking: Booking | null;
  recentBookings: Booking[];
}

export interface OwnerStatsResponse {
  summary: {
    turfs: number;
    pendingApprovals: number;
    monthBookings: number;
    monthRevenue: number;
    totalRevenue: number;
    paidBookings: number;
  };
  revenueSeries: RevenuePoint[];
  pendingRequests: Booking[];
  paidPayments: StatsPaymentRow[];
}

export interface AdminStatsResponse {
  summary: {
    users: number;
    turfs: number;
    bookings: number;
    revenue: number;
  };
  bookingsByStatus: StatusBreakdownPoint[];
  revenueSeries: RevenuePoint[];
  latestPayments: StatsPaymentRow[];
}

export const fetchPlayerStats = async (): Promise<PlayerStatsResponse> => {
  const res = await apiFetch<PlayerStatsResponse>("/api/stats/player");
  return res.data;
};

export const fetchOwnerStats = async (): Promise<OwnerStatsResponse> => {
  const res = await apiFetch<OwnerStatsResponse>("/api/stats/owner");
  return res.data;
};

export const fetchAdminStats = async (): Promise<AdminStatsResponse> => {
  const res = await apiFetch<AdminStatsResponse>("/api/stats/admin");
  return res.data;
};
