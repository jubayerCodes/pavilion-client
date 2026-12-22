// Fixture data for the UI-only phase (no backend yet). Shapes match src/lib/types.ts.
import type { Booking, Payment, Turf, User, SlotInfo } from "@/lib/types";

const IMG = {
  football: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=900&q=70",
  stadium: "https://images.unsplash.com/photo-1459865264687-595d652de67e?w=900&q=70",
  cricket: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=900&q=70",
  badminton: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=900&q=70",
  futsal: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=900&q=70",
  tennis: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=900&q=70",
};

export const CITIES = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"] as const;
export const SPORTS = ["Football", "Cricket", "Futsal", "Badminton", "Tennis"] as const;
export const AMENITIES = ["Floodlights", "Parking", "Washroom", "Changing room", "Drinking water", "Cafeteria", "First aid", "Wi-Fi"];

export const turfs: Turf[] = [
  { id: "t1", ownerId: "u-owner1", ownerName: "Rafiq Ahmed", name: "Green Valley Arena", description: "A full-size artificial grass pitch in the heart of Dhanmondi with professional floodlights, perfect for evening matches. Well-maintained turf, clean washrooms and plenty of parking.", city: "Dhaka", address: "Road 27, Dhanmondi, Dhaka", sportType: "Football", surface: "Artificial grass", pricePerHour: 1500, openHour: 6, closeHour: 23, amenities: ["Floodlights", "Parking", "Washroom", "Drinking water"], imageUrl: IMG.football, images: [IMG.football, IMG.stadium, IMG.futsal], isActive: true },
  { id: "t2", ownerId: "u-owner1", ownerName: "Rafiq Ahmed", name: "Banani Futsal Hub", description: "Fast-paced indoor futsal court with a shock-absorbing surface and air conditioning. Book it for 5-a-side matches.", city: "Dhaka", address: "Block C, Banani, Dhaka", sportType: "Futsal", surface: "Indoor mat", pricePerHour: 2200, openHour: 8, closeHour: 24, amenities: ["Changing room", "Washroom", "Cafeteria", "Wi-Fi"], imageUrl: IMG.futsal, images: [IMG.futsal, IMG.football, IMG.stadium], isActive: true },
  { id: "t3", ownerId: "u-owner2", ownerName: "Nasrin Sultana", name: "Port City Sports Ground", description: "Open-air ground near the port with a large cricket-ready outfield and a smooth synthetic wicket.", city: "Chattogram", address: "Agrabad C/A, Chattogram", sportType: "Cricket", surface: "Natural grass", pricePerHour: 1800, openHour: 6, closeHour: 21, amenities: ["Parking", "Washroom", "Drinking water", "First aid"], imageUrl: IMG.cricket, images: [IMG.cricket, IMG.stadium, IMG.football], isActive: true },
  { id: "t4", ownerId: "u-owner2", ownerName: "Nasrin Sultana", name: "Smash Badminton Court", description: "Two wooden-floor badminton courts with bright, glare-free lighting and spectator seating.", city: "Chattogram", address: "GEC Circle, Chattogram", sportType: "Badminton", surface: "Wooden floor", pricePerHour: 700, openHour: 7, closeHour: 23, amenities: ["Floodlights", "Washroom", "Drinking water"], imageUrl: IMG.badminton, images: [IMG.badminton, IMG.tennis], isActive: true },
  { id: "t5", ownerId: "u-owner1", ownerName: "Rafiq Ahmed", name: "Surma Turf", description: "Lively neighbourhood turf in Zindabazar with weekend tournaments and a friendly cafeteria.", city: "Sylhet", address: "Zindabazar, Sylhet", sportType: "Football", surface: "Artificial grass", pricePerHour: 1200, openHour: 6, closeHour: 23, amenities: ["Floodlights", "Cafeteria", "Parking"], imageUrl: IMG.stadium, images: [IMG.stadium, IMG.football, IMG.futsal], isActive: true },
  { id: "t6", ownerId: "u-owner2", ownerName: "Nasrin Sultana", name: "Padma Tennis Club", description: "Two hard courts with night lighting, coaching available on request.", city: "Rajshahi", address: "Shaheb Bazar, Rajshahi", sportType: "Tennis", surface: "Hard court", pricePerHour: 1000, openHour: 6, closeHour: 22, amenities: ["Floodlights", "Changing room", "Washroom"], imageUrl: IMG.tennis, images: [IMG.tennis, IMG.badminton], isActive: true },
  { id: "t7", ownerId: "u-owner1", ownerName: "Rafiq Ahmed", name: "Uttara Kick Zone", description: "Compact 7-a-side pitch with LED lights, ideal for after-office games.", city: "Dhaka", address: "Sector 7, Uttara, Dhaka", sportType: "Football", surface: "Artificial grass", pricePerHour: 1700, openHour: 14, closeHour: 24, amenities: ["Floodlights", "Parking", "Washroom", "Wi-Fi"], imageUrl: IMG.football, images: [IMG.football, IMG.stadium], isActive: true },
  { id: "t8", ownerId: "u-owner2", ownerName: "Nasrin Sultana", name: "Khulna Cricket Nets", description: "Practice nets and a mini ground for T10 matches with a bowling machine on request.", city: "Khulna", address: "Sonadanga, Khulna", sportType: "Cricket", surface: "Synthetic turf", pricePerHour: 900, openHour: 7, closeHour: 20, amenities: ["Drinking water", "First aid"], imageUrl: IMG.cricket, images: [IMG.cricket, IMG.stadium], isActive: false },
  { id: "t9", ownerId: "u-owner1", ownerName: "Rafiq Ahmed", name: "Gulshan Futsal Box", description: "Premium glass-walled futsal box with high-quality lighting and sound system.", city: "Dhaka", address: "Gulshan 2, Dhaka", sportType: "Futsal", surface: "Indoor mat", pricePerHour: 2500, openHour: 9, closeHour: 24, amenities: ["Changing room", "Washroom", "Cafeteria", "Floodlights"], imageUrl: IMG.futsal, images: [IMG.futsal, IMG.football], isActive: true },
  { id: "t10", ownerId: "u-owner2", ownerName: "Nasrin Sultana", name: "Hill View Courts", description: "Scenic double badminton halls with a quiet environment and good ventilation.", city: "Sylhet", address: "Upashahar, Sylhet", sportType: "Badminton", surface: "Wooden floor", pricePerHour: 600, openHour: 7, closeHour: 22, amenities: ["Floodlights", "Washroom"], imageUrl: IMG.badminton, images: [IMG.badminton, IMG.tennis], isActive: true },
];

export const users: User[] = [
  { id: "u-admin", name: "Pavilion Admin", email: "admin@pavilion.com", role: "ADMIN", isBlocked: false, createdAt: "2026-11-01" },
  { id: "u-owner1", name: "Rafiq Ahmed", email: "rafiq@example.com", role: "OWNER", isBlocked: false, createdAt: "2026-11-05" },
  { id: "u-owner2", name: "Nasrin Sultana", email: "nasrin@example.com", role: "OWNER", isBlocked: false, createdAt: "2026-11-08" },
  { id: "u-player1", name: "Tanvir Hasan", email: "tanvir@example.com", role: "PLAYER", isBlocked: false, createdAt: "2026-11-12" },
  { id: "u-player2", name: "Aisha Rahman", email: "aisha@example.com", role: "PLAYER", isBlocked: false, createdAt: "2026-11-15" },
  { id: "u-player3", name: "Sabbir Khan", email: "sabbir@example.com", role: "PLAYER", isBlocked: true, createdAt: "2026-11-20" },
  { id: "u-player4", name: "Mim Chowdhury", email: "mim@example.com", role: "PLAYER", isBlocked: false, createdAt: "2026-12-01" },
  { id: "u-player5", name: "Imran Hossain", email: "imran@example.com", role: "PLAYER", isBlocked: false, createdAt: "2026-12-04" },
];

/** The logged-in users used by the role previews. */
export const currentUsers = {
  PLAYER: users[3],
  OWNER: users[1],
  ADMIN: users[0],
};

const t = (id: string) => {
  const x = turfs.find((tt) => tt.id === id)!;
  return { id: x.id, name: x.name, city: x.city, imageUrl: x.imageUrl };
};

const pay = (n: number, amount: number, status: Payment["status"], method = "bKash"): Payment => ({
  id: `p${n}`,
  tranId: `PAV${1000 + n}`,
  amount,
  method,
  status,
  paidAt: status === "PENDING" ? undefined : "2026-12-20T14:30:00",
  refundedAt: status === "REFUNDED" ? "2026-12-21T10:00:00" : undefined,
  refundReason: status === "REFUNDED" || status === "REFUND_FAILED" || status === "REFUND_PENDING" ? "Booking declined by owner" : undefined,
});

export const bookings: Booking[] = [
  { id: "b1", turf: t("t1"), playerName: "Tanvir Hasan", playerEmail: "tanvir@example.com", startsAt: "2026-12-26T18:00:00+06:00", endsAt: "2026-12-26T20:00:00+06:00", hours: 2, totalPrice: 3000, status: "APPROVED", payment: pay(1, 3000, "PAID"), createdAt: "2026-12-20" },
  { id: "b2", turf: t("t2"), playerName: "Tanvir Hasan", playerEmail: "tanvir@example.com", startsAt: "2026-12-28T20:00:00+06:00", endsAt: "2026-12-28T21:00:00+06:00", hours: 1, totalPrice: 2200, status: "PAID", payment: pay(2, 2200, "PAID", "Visa"), createdAt: "2026-12-21" },
  { id: "b3", turf: t("t5"), playerName: "Tanvir Hasan", playerEmail: "tanvir@example.com", startsAt: "2026-12-30T17:00:00+06:00", endsAt: "2026-12-30T20:00:00+06:00", hours: 3, totalPrice: 3600, status: "PENDING", holdExpiresAt: "2026-12-22T21:00:00+06:00", payment: pay(3, 3600, "PENDING"), createdAt: "2026-12-22" },
  { id: "b4", turf: t("t1"), playerName: "Tanvir Hasan", playerEmail: "tanvir@example.com", startsAt: "2026-12-10T19:00:00+06:00", endsAt: "2026-12-10T21:00:00+06:00", hours: 2, totalPrice: 3000, status: "COMPLETED", payment: pay(4, 3000, "PAID", "Nagad"), createdAt: "2026-12-05" },
  { id: "b5", turf: t("t9"), playerName: "Tanvir Hasan", playerEmail: "tanvir@example.com", startsAt: "2026-12-12T21:00:00+06:00", endsAt: "2026-12-12T22:00:00+06:00", hours: 1, totalPrice: 2500, status: "CANCELLED", payment: pay(5, 2500, "REFUNDED", "bKash"), createdAt: "2026-12-08" },
  { id: "b6", turf: t("t3"), playerName: "Aisha Rahman", playerEmail: "aisha@example.com", startsAt: "2026-12-27T08:00:00+06:00", endsAt: "2026-12-27T10:00:00+06:00", hours: 2, totalPrice: 3600, status: "PAID", payment: pay(6, 3600, "PAID", "Card"), createdAt: "2026-12-21" },
  { id: "b7", turf: t("t1"), playerName: "Mim Chowdhury", playerEmail: "mim@example.com", startsAt: "2026-12-29T16:00:00+06:00", endsAt: "2026-12-29T17:00:00+06:00", hours: 1, totalPrice: 1500, status: "PAID", payment: pay(7, 1500, "PAID"), createdAt: "2026-12-22" },
  { id: "b8", turf: t("t7"), playerName: "Imran Hossain", playerEmail: "imran@example.com", startsAt: "2026-12-24T20:00:00+06:00", endsAt: "2026-12-24T22:00:00+06:00", hours: 2, totalPrice: 3400, status: "APPROVED", payment: pay(8, 3400, "PAID", "Visa"), createdAt: "2026-12-19" },
  { id: "b9", turf: t("t2"), playerName: "Aisha Rahman", playerEmail: "aisha@example.com", startsAt: "2026-12-15T19:00:00+06:00", endsAt: "2026-12-15T20:00:00+06:00", hours: 1, totalPrice: 2200, status: "CANCELLED", payment: pay(9, 2200, "REFUND_FAILED", "bKash"), createdAt: "2026-12-10" },
  { id: "b10", turf: t("t5"), playerName: "Imran Hossain", playerEmail: "imran@example.com", startsAt: "2026-12-16T18:00:00+06:00", endsAt: "2026-12-16T19:00:00+06:00", hours: 1, totalPrice: 1200, status: "CANCELLED", payment: pay(10, 1200, "REFUND_PENDING", "Nagad"), createdAt: "2026-12-11" },
  { id: "b11", turf: t("t4"), playerName: "Mim Chowdhury", playerEmail: "mim@example.com", startsAt: "2026-12-08T18:00:00+06:00", endsAt: "2026-12-08T20:00:00+06:00", hours: 2, totalPrice: 1400, status: "COMPLETED", payment: pay(11, 1400, "PAID"), createdAt: "2026-12-02" },
  { id: "b12", turf: t("t9"), playerName: "Aisha Rahman", playerEmail: "aisha@example.com", startsAt: "2026-12-31T19:00:00+06:00", endsAt: "2026-12-31T22:00:00+06:00", hours: 3, totalPrice: 7500, status: "PENDING", holdExpiresAt: "2026-12-22T21:05:00+06:00", createdAt: "2026-12-22" },
];

export const allPayments = bookings
  .filter((b) => b.payment)
  .map((b) => ({ ...b.payment!, booking: b }));

/** Generate a slot grid for a turf/day to demo every slot state. */
export function demoSlots(turf: Turf): SlotInfo[] {
  const slots: SlotInfo[] = [];
  for (let hour = turf.openHour; hour < Math.min(turf.closeHour, 24); hour++) {
    let state: SlotInfo["state"] = "available";
    if (hour < turf.openHour + 2) state = "past";
    else if (hour === turf.openHour + 2) state = "closed";
    else if (hour === 17 || hour === 18) state = "booked";
    else if (hour === 21) state = "held";
    slots.push({ hour, state });
  }
  return slots;
}

/** Last 14 days of revenue for charts. */
export const revenueSeries = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(2026, 11, 9 + i);
  const base = [4200, 6100, 3900, 7800, 9200, 8100, 5600, 4800, 7200, 8800, 10400, 9700, 6900, 11200][i];
  return { date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), revenue: base };
});

export const bookingsByStatus = [
  { status: "Pending", value: 8, fill: "#f59e0b" },
  { status: "Awaiting approval", value: 14, fill: "#3b82f6" },
  { status: "Approved", value: 22, fill: "#059669" },
  { status: "Completed", value: 41, fill: "#78716c" },
  { status: "Cancelled", value: 9, fill: "#dc2626" },
];

/** Summary numbers for the dashboards. */
export const stats = {
  player: { total: 12, upcoming: 3, completed: 7, spent: 28400 },
  owner: { turfs: 4, pending: 3, monthBookings: 36, monthRevenue: 68200, totalRevenue: 241500 },
  admin: { users: 128, turfs: 24, bookings: 94, revenue: 412300, collected: 412300, refunded: 14500, refundPending: 3700 },
};
