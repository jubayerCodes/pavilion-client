import { AlertTriangle, Check, Clock, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BookingStatus, PaymentStatus } from "@/lib/types";

const BASE = "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap";

const AMBER = "bg-amber-50 text-amber-700 border-amber-200";
const BLUE = "bg-blue-50 text-blue-700 border-blue-200";
const EMERALD = "bg-emerald-50 text-emerald-700 border-emerald-200";
const STONE = "bg-stone-100 text-stone-700 border-stone-200";
const RED = "bg-red-50 text-red-700 border-red-200";
const VIOLET = "bg-violet-50 text-violet-700 border-violet-200";

const BOOKING: Record<BookingStatus, { label: string; style: string }> = {
  PENDING: { label: "Pending payment", style: AMBER },
  PAID: { label: "Awaiting approval", style: BLUE },
  APPROVED: { label: "Approved", style: EMERALD },
  COMPLETED: { label: "Completed", style: STONE },
  CANCELLED: { label: "Cancelled", style: RED },
};

const PAYMENT: Record<PaymentStatus, { label: string; style: string; icon?: "check" | "alert" | "clock" | "x" }> = {
  PENDING: { label: "Payment pending", style: AMBER, icon: "clock" },
  PAID: { label: "Paid", style: EMERALD },
  FAILED: { label: "Failed", style: RED, icon: "x" },
  CANCELLED: { label: "Cancelled", style: STONE },
  REFUND_PENDING: { label: "Refund processing", style: VIOLET, icon: "clock" },
  REFUNDED: { label: "Refunded", style: VIOLET, icon: "check" },
  REFUND_FAILED: { label: "Refund failed", style: RED, icon: "alert" },
};

const ICONS = { check: Check, alert: AlertTriangle, clock: Clock, x: XCircle };

type Props =
  | { kind: "booking"; status: BookingStatus; className?: string }
  | { kind: "payment"; status: PaymentStatus; className?: string };

/** Single source of truth for status colors and labels (UI guidelines 2.1). */
export function StatusBadge(props: Props) {
  if (props.kind === "booking") {
    const s = BOOKING[props.status];
    return <span className={cn(BASE, s.style, props.className)}>{s.label}</span>;
  }
  const s = PAYMENT[props.status];
  const Icon = s.icon ? ICONS[s.icon] : null;
  return (
    <span className={cn(BASE, s.style, props.className)}>
      {Icon && <Icon className="size-3" aria-hidden="true" />}
      {s.label}
    </span>
  );
}
