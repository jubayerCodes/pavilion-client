// Shared domain types. They mirror the PRD data model so the UI can later be wired to the real API.

export type Role = "PLAYER" | "OWNER" | "ADMIN";
export type BookingStatus = "PENDING" | "PAID" | "APPROVED" | "COMPLETED" | "CANCELLED";
export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUND_PENDING"
  | "REFUNDED"
  | "REFUND_FAILED";
export type SportType = "Football" | "Cricket" | "Futsal" | "Badminton" | "Tennis";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: Role;
  isBlocked: boolean;
  createdAt: string;
}

export interface Turf {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  description: string;
  city: string;
  address: string;
  sportType: SportType;
  surface: string;
  pricePerHour: number;
  openHour: number;
  closeHour: number;
  amenities: string[];
  imageUrl: string;
  images: string[];
  isActive: boolean;
}

export interface Payment {
  id: string;
  tranId: string;
  amount: number;
  method?: string;
  status: PaymentStatus;
  paidAt?: string;
  refundedAt?: string;
  refundReason?: string;
}

export interface Booking {
  id: string;
  turf: Pick<Turf, "id" | "name" | "city" | "imageUrl">;
  playerName: string;
  playerEmail: string;
  startsAt: string; // ISO-8601 TIMESTAMPTZ (e.g. "2026-12-26T18:00:00+06:00")
  endsAt: string; // ISO-8601 TIMESTAMPTZ (e.g. "2026-12-26T20:00:00+06:00")
  hours: 1 | 2 | 3;
  totalPrice: number;
  status: BookingStatus;
  notes?: string;
  holdExpiresAt?: string;
  payment?: Payment;
  createdAt: string;
}

export type SlotState = "available" | "booked" | "held" | "past" | "closed";
export interface SlotInfo {
  hour: number;
  state: SlotState;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

/** The three UI data states every data view must handle. */
export type ViewState = "ready" | "loading" | "empty" | "error";
