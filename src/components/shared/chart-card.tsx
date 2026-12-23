"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { formatBDT } from "@/lib/format";
import type { ViewState } from "@/lib/types";

interface ChartCardProps {
  title: string;
  description?: string;
  state?: ViewState;
  onRetry?: () => void;
  children: React.ReactNode;
}

export function ChartCard({ title, description, state = "ready", onRetry, children }: ChartCardProps) {
  return (
    <Card className="p-5">
      <div className="mb-4">
        <h2 className="font-heading text-base font-semibold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      {state === "loading" && (
        <div className="flex h-64 items-end gap-2 pt-6" aria-busy="true" aria-label="Loading chart">
          {[40, 65, 50, 80, 72, 90, 58, 68, 85, 75].map((h, i) => (
            <Skeleton key={i} className="w-full rounded-t-md" style={{ height: `${h}%` }} />
          ))}
        </div>
      )}
      {state === "empty" && (
        <EmptyState
          icon={BarChart3}
          title="No chart data yet"
          description="Data will appear here once bookings start coming in."
          className="h-64 py-8"
        />
      )}
      {state === "error" && (
        <ErrorState message="Could not load chart data." onRetry={onRetry} className="h-64 py-8" />
      )}
      {state === "ready" && <div className="min-h-64 w-full">{children}</div>}
    </Card>
  );
}

export function RevenueAreaChart({ data }: { data: { date: string; revenue: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="pavilionEmerald" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#059669" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#78716c" }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fontSize: 12, fill: "#78716c" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `৳${Number(v) / 1000}k`}
            width={48}
          />
          <Tooltip
            formatter={(value) => [formatBDT(Number(value)), "Revenue"]}
            contentStyle={{ borderRadius: 12, borderColor: "#e7e5e4", fontSize: 13 }}
          />
          <Area type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={2.2} fill="url(#pavilionEmerald)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonutChart({ data }: { data: { status: string; value: number; fill: string }[] }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-4 py-2 sm:flex-row sm:gap-6">
      <div className="h-44 w-44 shrink-0 sm:h-52 sm:w-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="status"
              innerRadius="58%"
              outerRadius="90%"
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell key={entry.status} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#e7e5e4", fontSize: 13 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid w-full max-w-xs grid-cols-2 gap-x-6 gap-y-2 text-sm sm:flex sm:w-auto sm:flex-col sm:gap-2">
        {data.map((item) => (
          <li key={item.status} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.fill }} />
              {item.status}
            </span>
            <span className="font-medium tabular-nums">{item.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
