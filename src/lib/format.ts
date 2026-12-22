// Formatting helpers (UI guidelines section 3). All dates and times render in Asia/Dhaka.

const DHAKA_TZ = "Asia/Dhaka";
const nf = new Intl.NumberFormat("en-US");

/** 1500 -> "৳1,500" */
export function formatBDT(amount: number): string {
  return `৳${nf.format(amount)}`;
}

/** 18 -> "6 PM", 6 -> "6 AM", 0/24 -> "12 AM" */
export function formatHour(hour: number): string {
  const h = hour % 24;
  const suffix = h >= 12 ? "PM" : "AM";
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display} ${suffix}`;
}

/** Formats an ISO timestamp or integer hour into "6:00 PM" (Asia/Dhaka). */
function formatClockTime(value: number | string): string {
  if (typeof value === "number") return formatHour(value).replace(" ", ":00 ");
  const d = new Date(value);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: DHAKA_TZ,
  });
}

/** ("2026-12-26T18:00:00+06:00", "2026-12-26T20:00:00+06:00") or (18, 20) -> "6:00 PM – 8:00 PM" */
export function formatTimeRange(startsAt: number | string, endsAt: number | string): string {
  return `${formatClockTime(startsAt)} – ${formatClockTime(endsAt)}`;
}

/** "2026-12-24" or ISO timestamp -> "Thu, 24 Dec 2026" (Asia/Dhaka) */
export function formatDate(date: string | Date): string {
  const d =
    typeof date === "string"
      ? date.includes("T")
        ? new Date(date)
        : new Date(`${date.slice(0, 10)}T00:00:00+06:00`)
      : date;
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: DHAKA_TZ,
  });
}

/** "2026-12-24" or ISO timestamp -> "24 Dec" (Asia/Dhaka) */
export function formatShortDate(date: string): string {
  const d = date.includes("T") ? new Date(date) : new Date(`${date.slice(0, 10)}T00:00:00+06:00`);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: DHAKA_TZ,
  });
}

/** 125 -> "02:05" */
export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}
