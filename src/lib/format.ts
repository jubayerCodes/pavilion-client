// Formatting helpers (UI guidelines section 3). All times are Asia/Dhaka.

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

/** (18, 20) -> "6:00 PM – 8:00 PM" */
export function formatTimeRange(startHour: number, endHour: number): string {
  const f = (hour: number) => formatHour(hour).replace(" ", ":00 ");
  return `${f(startHour)} – ${f(endHour)}`;
}

/** "2026-12-24" -> "Thu, 24 Dec 2026" */
export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(`${date.slice(0, 10)}T00:00:00`) : date;
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** "2026-12-24" -> "24 Dec" */
export function formatShortDate(date: string): string {
  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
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
