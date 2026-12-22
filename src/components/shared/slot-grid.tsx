"use client";

import { Clock, Lock } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatHour } from "@/lib/format";
import type { SlotInfo, SlotState } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface SlotSelection {
  start: number;
  hours: number;
}

interface SlotGridProps {
  slots: SlotInfo[];
  value: SlotSelection | null;
  onChange: (value: SlotSelection | null) => void;
  maxHours?: number;
  /** Called when the user tries to select more than maxHours or a non-consecutive range. */
  onLimit?: (reason: "max" | "blocked") => void;
}

const DISABLED_TIPS: Partial<Record<SlotState, string>> = {
  booked: "Already booked",
  held: "Held by another player",
  past: "This time has passed",
  closed: "Bookings close 30 minutes before start",
};

/**
 * Hourly slot picker. A player picks 1 to maxHours consecutive free hours.
 * Click a free hour to start, click a later free hour to extend, click inside the range to shrink it.
 */
export function SlotGrid({ slots, value, onChange, maxHours = 3, onLimit }: SlotGridProps) {
  const byHour = new Map(slots.map((s) => [s.hour, s.state]));

  const select = (hour: number) => {
    if (!value) return onChange({ start: hour, hours: 1 });
    const end = value.start + value.hours; // exclusive
    if (hour >= value.start && hour < end) {
      if (hour === value.start) return onChange(null);
      return onChange({ start: value.start, hours: hour - value.start });
    }
    if (hour >= end) {
      const count = hour - value.start + 1;
      const allFree = Array.from({ length: count }, (_, i) => value.start + i).every((h) => byHour.get(h) === "available");
      if (count > maxHours) {
        onLimit?.("max");
      } else if (!allFree) {
        onLimit?.("blocked");
        return onChange({ start: hour, hours: 1 });
      } else {
        return onChange({ start: value.start, hours: count });
      }
      return;
    }
    onChange({ start: hour, hours: 1 });
  };

  return (
    <div>
      <div role="group" aria-label="Choose your hours" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {slots.map(({ hour, state }) => {
          const selected = !!value && hour >= value.start && hour < value.start + value.hours;
          const isEdge = selected && (hour === value!.start || hour === value!.start + value!.hours - 1);
          const disabled = state !== "available";
          const label = `${formatHour(hour)}, ${selected ? "selected" : state === "available" ? "available" : state}`;
          const button = (
            <button
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              aria-label={label}
              onClick={() => select(hour)}
              className={cn(
                "relative flex h-11 w-full items-center justify-center gap-1 rounded-lg border text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                state === "available" && !selected && "border-primary/40 bg-white hover:bg-secondary",
                selected && (isEdge ? "border-primary bg-primary text-primary-foreground" : "border-primary bg-primary/90 text-primary-foreground"),
                state === "booked" && "slot-striped cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400",
                state === "held" && "cursor-not-allowed border-amber-200 bg-amber-50 text-amber-700",
                state === "past" && "cursor-not-allowed border-stone-200 bg-white text-stone-400 opacity-40",
                state === "closed" && "cursor-not-allowed border-stone-200 bg-stone-50 text-stone-400",
              )}
            >
              {state === "held" && <Clock className="size-3.5" aria-hidden="true" />}
              {state === "closed" && <Lock className="size-3.5" aria-hidden="true" />}
              {formatHour(hour)}
            </button>
          );
          return disabled && DISABLED_TIPS[state] ? (
            <Tooltip key={hour}>
              <TooltipTrigger render={<span className="block" tabIndex={0} />}>{button}</TooltipTrigger>
              <TooltipContent>{DISABLED_TIPS[state]}</TooltipContent>
            </Tooltip>
          ) : (
            <div key={hour}>{button}</div>
          );
        })}
      </div>
      <SlotLegend />
    </div>
  );
}

export function SlotLegend() {
  const items = [
    { label: "Available", cls: "border border-primary/40 bg-white" },
    { label: "Selected", cls: "bg-primary" },
    { label: "Booked", cls: "slot-striped border border-stone-200 bg-stone-100" },
    { label: "Held", cls: "border border-amber-200 bg-amber-50" },
    { label: "Closed", cls: "border border-stone-200 bg-stone-50" },
  ];
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className={cn("size-3.5 rounded", i.cls)} aria-hidden="true" />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

export function SlotGridSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="h-11 animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  );
}
