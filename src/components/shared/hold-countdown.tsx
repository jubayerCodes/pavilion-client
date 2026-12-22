"use client";

import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { formatCountdown } from "@/lib/format";
import { cn } from "@/lib/utils";

interface HoldCountdownProps {
  /** Seconds left when the component mounts (the real app derives this from holdExpiresAt). */
  initialSeconds: number;
  onExpire?: () => void;
}

/** Countdown pill for the 10-minute slot hold. Emerald above 3 minutes, amber below. */
export function HoldCountdown({ initialSeconds, onExpire }: HoldCountdownProps) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) {
      onExpire?.();
      return;
    }
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds, onExpire]);

  const low = seconds <= 180;
  return (
    <div
      role="timer"
      aria-live="off"
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium tabular-nums",
        low ? "border-amber-200 bg-amber-50 text-amber-700" : "border-emerald-200 bg-emerald-50 text-emerald-700",
      )}
    >
      <Timer className="size-4" aria-hidden="true" />
      {formatCountdown(seconds)} left
    </div>
  );
}
