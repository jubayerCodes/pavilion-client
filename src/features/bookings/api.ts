import { apiFetch } from "@/lib/api";
import type { Booking, BookingStatus, PaymentStatus, SportType } from "@/lib/types";

export interface EntryPass {
  bookingId: string;
  gateCode: string;
  signature: string;
  verifyPath: string;
  status: BookingStatus;
  startsAt: string;
  endsAt: string;
  hours: 1 | 2 | 3;
  totalPrice: number;
  playerName: string;
  playerEmail: string;
  turf: {
    id: string;
    name: string;
    city: string;
    address: string;
    sportType: SportType;
    surface: string;
    imageUrl: string;
  };
  payment: {
    tranId: string;
    amount: number;
    method?: string;
    status: PaymentStatus;
    paidAt?: string;
  };
}

export interface VerifyPassResult {
  valid: boolean;
  reason: string;
  pass: EntryPass | null;
}

export interface CreateBookingPayload {
  turfId: string;
  date: string; // YYYY-MM-DD
  startHour: number;
  hours: number;
  notes?: string;
}

export const createBooking = async (payload: CreateBookingPayload): Promise<Booking> => {
  const res = await apiFetch<Booking>("/api/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
};

export const fetchBookingById = async (id: string): Promise<Booking> => {
  const res = await apiFetch<Booking>(`/api/bookings/${encodeURIComponent(id)}`);
  return res.data;
};

export const fetchMyBookings = async (): Promise<Booking[]> => {
  const res = await apiFetch<Booking[]>("/api/bookings/me");
  return res.data;
};

export const fetchOwnerBookings = async (): Promise<Booking[]> => {
  const res = await apiFetch<Booking[]>("/api/bookings/owner");
  return res.data;
};

export const fetchAdminBookings = async (status?: BookingStatus | "all"): Promise<Booking[]> => {
  const qs = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  const res = await apiFetch<Booking[]>(`/api/bookings${qs}`);
  return res.data;
};

export const updateBookingNotes = async (id: string, notes: string): Promise<Booking> => {
  const res = await apiFetch<Booking>(`/api/bookings/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ notes }),
  });
  return res.data;
};

export const updateBookingStatus = async (
  id: string,
  status: "APPROVED" | "COMPLETED" | "CANCELLED",
): Promise<Booking> => {
  const res = await apiFetch<Booking>(`/api/bookings/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return res.data;
};

export const deleteBooking = async (id: string): Promise<{ id: string }> => {
  const res = await apiFetch<{ id: string }>(`/api/bookings/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return res.data;
};

export const fetchBookingPass = async (id: string): Promise<EntryPass> => {
  const res = await apiFetch<EntryPass>(`/api/bookings/${encodeURIComponent(id)}/pass`);
  return res.data;
};

export const verifyBookingPass = async (id: string, sig: string): Promise<VerifyPassResult> => {
  const qs = new URLSearchParams({ sig });
  const res = await apiFetch<VerifyPassResult>(
    `/api/bookings/${encodeURIComponent(id)}/verify-pass?${qs.toString()}`,
  );
  return res.data;
};
