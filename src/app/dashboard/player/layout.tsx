import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function PlayerLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="PLAYER">{children}</DashboardShell>;
}
