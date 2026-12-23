"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CalendarDays, CheckCircle2, Clock, MapPin, ShieldCheck, Sparkles, Ticket, User } from "lucide-react";
import { LogoMark } from "@/components/shared/logo";
import type { EntryPass } from "@/features/bookings/api";
import { formatBDT, formatDate, formatTimeRange } from "@/lib/format";
import type { SportType } from "@/lib/types";
import { cn } from "@/lib/utils";

const SPORT_THEMES: Record<
  SportType,
  {
    headerGradient: string;
    stubBg: string;
    accentPill: string;
    accentText: string;
    ringColor: string;
  }
> = {
  Football: {
    headerGradient: "from-emerald-600 via-teal-600 to-cyan-600",
    stubBg: "from-emerald-50 via-teal-50/70 to-cyan-50",
    accentPill: "bg-emerald-100 text-emerald-800 border-emerald-200",
    accentText: "text-emerald-700",
    ringColor: "border-emerald-200",
  },
  Cricket: {
    headerGradient: "from-emerald-700 via-green-600 to-amber-500",
    stubBg: "from-emerald-50 via-lime-50/70 to-amber-50",
    accentPill: "bg-amber-100 text-amber-900 border-amber-200",
    accentText: "text-emerald-800",
    ringColor: "border-amber-200",
  },
  Futsal: {
    headerGradient: "from-sky-600 via-indigo-600 to-emerald-500",
    stubBg: "from-sky-50 via-indigo-50/70 to-emerald-50",
    accentPill: "bg-indigo-100 text-indigo-800 border-indigo-200",
    accentText: "text-indigo-700",
    ringColor: "border-indigo-200",
  },
  Badminton: {
    headerGradient: "from-blue-600 via-violet-600 to-fuchsia-500",
    stubBg: "from-blue-50 via-violet-50/70 to-fuchsia-50",
    accentPill: "bg-violet-100 text-violet-800 border-violet-200",
    accentText: "text-violet-700",
    ringColor: "border-violet-200",
  },
  Tennis: {
    headerGradient: "from-teal-600 via-emerald-500 to-amber-500",
    stubBg: "from-teal-50 via-emerald-50/70 to-amber-50",
    accentPill: "bg-teal-100 text-teal-800 border-teal-200",
    accentText: "text-teal-700",
    ringColor: "border-teal-200",
  },
};

export function EntryPassCard({ pass }: { pass: EntryPass }) {
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const theme = SPORT_THEMES[pass.turf.sportType] ?? SPORT_THEMES.Football;
  const verifyUrl = origin ? `${origin}${pass.verifyPath}` : pass.verifyPath;

  const statusMeta =
    pass.status === "APPROVED"
      ? { label: "Confirmed Entry", bg: "bg-white/20 text-white border-white/40" }
      : pass.status === "COMPLETED"
        ? { label: "Match Completed", bg: "bg-white/20 text-white border-white/40" }
        : { label: "Payment Cleared · Pending Approval", bg: "bg-amber-300/25 text-amber-50 border-amber-200/50" };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border-2 bg-card shadow-xl print:shadow-none [print-color-adjust:exact] [-webkit-print-color-adjust:exact]",
        theme.ringColor,
      )}
    >
      {/* Colorful Stadium Header */}
      <div className={cn("relative overflow-hidden bg-gradient-to-r px-6 py-6 text-white sm:px-8", theme.headerGradient)}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 left-1/3 size-36 rounded-full bg-black/10 blur-2xl"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <LogoMark className="size-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">Pavilion Arena Access</p>
              <p className="font-heading text-lg font-extrabold tracking-tight">Official Match Pass</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="size-3.5" />
              {pass.turf.sportType}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-sm",
                statusMeta.bg,
              )}
            >
              <CheckCircle2 className="size-3.5" />
              {statusMeta.label}
            </span>
          </div>
        </div>

        <div className="relative mt-5">
          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">{pass.turf.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/90">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-4 shrink-0" />
              {pass.turf.address}, {pass.turf.city}
            </span>
            <span className="text-white/60">·</span>
            <span>{pass.turf.surface}</span>
          </p>
        </div>
      </div>

      {/* Main Ticket Body + Perforated Stub */}
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Left: Match & Player Details */}
        <div className="space-y-5 p-6 sm:p-8 md:col-span-8">
          {/* Date & Time Highlight */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border bg-muted/40 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <CalendarDays className="size-3.5 text-primary" /> Match Date
              </p>
              <p className="mt-1.5 font-heading text-xl font-bold text-foreground">{formatDate(pass.startsAt)}</p>
            </div>
            <div className="rounded-2xl border bg-muted/40 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Clock className="size-3.5 text-primary" /> Reserved Slot
              </p>
              <p className="mt-1.5 font-heading text-xl font-bold text-foreground tabular-nums">
                {formatTimeRange(pass.startsAt, pass.endsAt)}
              </p>
              <p className="text-xs font-medium text-muted-foreground">
                {pass.hours} {pass.hours === 1 ? "hour" : "hours"} total
              </p>
            </div>
          </div>

          {/* Pass Holder & Payment Verification */}
          <div className="grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <User className="size-3.5" /> Pass Holder
              </p>
              <p className="mt-1 font-semibold text-foreground">{pass.playerName}</p>
              <p className="text-xs text-muted-foreground">{pass.playerEmail}</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Ticket className="size-3.5" /> Payment Cleared
              </p>
              <p className="mt-1 font-heading text-lg font-bold text-emerald-700 tabular-nums">
                {formatBDT(pass.payment.amount)}
                <span className="ml-2 text-xs font-medium text-muted-foreground">
                  {pass.payment.method ?? "SSLCommerz"}
                </span>
              </p>
              <p className="font-mono text-[11px] text-muted-foreground">{pass.payment.tranId}</p>
            </div>
          </div>

          {/* Security Footer Note */}
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
            <ShieldCheck className="size-4 shrink-0 text-emerald-700" />
            <span>
              Present this pass at the arena entrance. Staff can scan the QR code or check the gate code to verify live
              authenticity.
            </span>
          </div>
        </div>

        {/* Right: Perforated QR Stub */}
        <div
          className={cn(
            "relative flex flex-col items-center justify-center border-t-2 border-dashed border-stone-300 bg-gradient-to-b p-6 text-center md:col-span-4 md:border-l-2 md:border-t-0",
            theme.stubBg,
          )}
        >
          {/* Classic circular ticket notches */}
          <span
            aria-hidden="true"
            className="hidden md:block absolute -left-3.5 -top-3.5 size-7 rounded-full border bg-background"
          />
          <span
            aria-hidden="true"
            className="hidden md:block absolute -bottom-3.5 -left-3.5 size-7 rounded-full border bg-background"
          />

          <span className={cn("rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider", theme.accentPill)}>
            Gate Scan
          </span>

          <div className="mt-4 rounded-2xl border-2 border-white bg-white p-3.5 shadow-md">
            <QRCodeSVG
              value={verifyUrl}
              size={148}
              level="M"
              bgColor="#ffffff"
              fgColor="#0f172a"
              includeMargin={false}
            />
          </div>

          <p className="mt-4 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Gate Code</p>
          <p className={cn("mt-0.5 font-mono text-lg font-extrabold tracking-wider", theme.accentText)}>
            {pass.gateCode}
          </p>
          <p className="mt-2 max-w-[190px] text-[11px] leading-snug text-muted-foreground">
            HMAC-SHA256 signed · Automatically invalidated if cancelled
          </p>
        </div>
      </div>
    </div>
  );
}
