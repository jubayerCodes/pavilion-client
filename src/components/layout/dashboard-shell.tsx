"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Trophy,
  User as UserIcon,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { roleHomePath, useAuth } from "@/features/auth/auth-provider";
import { Logo } from "@/components/shared/logo";
import { DashboardShellSkeleton } from "@/components/shared/page-loader";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { initials } from "@/lib/format";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MENUS: Record<Role, NavItem[]> = {
  PLAYER: [
    { href: "/dashboard/player", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/player/bookings", label: "My Bookings", icon: CalendarCheck },
    { href: "/dashboard/player/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/player/profile", label: "Profile", icon: UserIcon },
  ],
  OWNER: [
    { href: "/dashboard/owner", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/owner/turfs", label: "My Turfs", icon: Trophy },
    { href: "/dashboard/owner/requests", label: "Booking Requests", icon: Inbox },
    { href: "/dashboard/owner/earnings", label: "Earnings", icon: Wallet },
    { href: "/dashboard/owner/profile", label: "Profile", icon: UserIcon },
  ],
  ADMIN: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/turfs", label: "Turfs", icon: Trophy },
    { href: "/dashboard/admin/bookings", label: "Bookings", icon: CalendarCheck },
    { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
  ],
};

const ROLE_LABELS: Record<Role, string> = {
  PLAYER: "Player",
  OWNER: "Turf owner",
  ADMIN: "Admin",
};

function getDashboardSwitcher(userRole: Role | undefined, currentRole: Role) {
  if (!userRole || userRole === "PLAYER") return null;
  return currentRole === "PLAYER"
    ? { href: roleHomePath(userRole), label: `Back to ${ROLE_LABELS[userRole].toLowerCase()} dashboard` }
    : { href: "/dashboard/player", label: "Player dashboard" };
}

function SidebarNav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const items = MENUS[role];
  const switcher = getDashboardSwitcher(user?.role, role);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-5 py-4 pr-12 lg:pr-5">
        <Link href="/" onClick={onNavigate}>
          <Logo />
        </Link>
        <Badge variant="secondary" className="rounded-full text-xs">
          {ROLE_LABELS[role]}
        </Badge>
      </div>
      <nav aria-label={`${ROLE_LABELS[role]} navigation`} className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const Icon = item.icon;
          const isRoot = item.href === `/dashboard/${role.toLowerCase()}`;
          const active = isRoot ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {active && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-primary" />}
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2 border-t p-3">
        {switcher && (
          <Link
            href={switcher.href}
            onClick={onNavigate}
            className="flex items-center justify-center rounded-lg border border-primary/20 bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
          >
            {switcher.label}
          </Link>
        )}
        <Link
          href="/turfs"
          onClick={onNavigate}
          className="flex items-center justify-center rounded-lg border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          Browse public turfs
        </Link>
      </div>
    </div>
  );
}

function DashboardShellInner({ role, children }: { role: Role; children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const switcher = getDashboardSwitcher(user?.role, role);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out.");
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-r bg-sidebar lg:block">
        <div className="sticky top-0 h-screen">
          <Suspense fallback={null}>
            <SidebarNav role={role} />
          </Suspense>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open navigation" />}>
                  <Menu className="size-5" />
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Navigation</SheetTitle>
                  </SheetHeader>
                  <Suspense fallback={null}>
                    <SidebarNav role={role} onNavigate={() => setMobileOpen(false)} />
                  </Suspense>
                </SheetContent>
              </Sheet>
            </div>
            <span className="text-sm font-medium text-muted-foreground lg:hidden">{ROLE_LABELS[role]} dashboard</span>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Account menu"
                      className="cursor-pointer rounded-full p-0.5 transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  }
                >
                  <Avatar className="size-8">
                    <AvatarImage src={user.avatarUrl || undefined} alt={user.name} referrerPolicy="no-referrer" />
                    <AvatarFallback className="bg-secondary text-xs font-semibold text-primary">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="font-normal">
                      <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem render={<Link href={roleHomePath(user.role)} />}>My dashboard</DropdownMenuItem>
                    {switcher && switcher.href !== roleHomePath(user.role) && (
                      <DropdownMenuItem render={<Link href={switcher.href} />}>{switcher.label}</DropdownMenuItem>
                    )}
                    <DropdownMenuItem render={<Link href="/" />}>Back to site</DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                    <LogOut className="size-4" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 pb-20 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export function DashboardShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const allowedRoles: Role[] = role === "PLAYER" ? ["PLAYER", "OWNER", "ADMIN"] : [role];
  return (
    <RoleGuard allow={allowedRoles} fallback={<DashboardShellSkeleton label="Verifying your session..." />}>
      <DashboardShellInner role={role}>{children}</DashboardShellInner>
    </RoleGuard>
  );
}
