import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import { Separator } from "@/components/ui/separator";

interface BookingSummaryProps {
  turfName: string;
  date: string; // YYYY-MM-DD
  startsAt: string | number;
  endsAt: string | number;
  hours: number;
  pricePerHour: number;
}

/** Pure display of the price formula. The server recalculates the real total. */
export function BookingSummary({ turfName, date, startsAt, endsAt, hours, pricePerHour }: BookingSummaryProps) {
  const total = pricePerHour * hours;
  const rows: [string, string][] = [
    ["Turf", turfName],
    ["Date", formatDate(date)],
    ["Time", formatTimeRange(startsAt, endsAt)],
  ];
  return (
    <dl className="space-y-2 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="text-right font-medium">{v}</dd>
        </div>
      ))}
      <Separator className="my-3" />
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">
          {formatBDT(pricePerHour)} × {hours} {hours === 1 ? "hour" : "hours"}
        </dt>
        <dd className="tabular-nums">{formatBDT(total)}</dd>
      </div>
      <div className="flex justify-between gap-4 text-base">
        <dt className="font-semibold">Total</dt>
        <dd className="font-heading text-lg font-bold tabular-nums">{formatBDT(total)}</dd>
      </div>
    </dl>
  );
}
