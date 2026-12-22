"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LayoutDashboard, Menu } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/turfs", label: "Turfs" },
  { href: "/#how-it-works", label: "How it works" },
];

function PublicNavbarInner() {
  const pathname = usePathname();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 px-4 sm:px-6 lg:px-8">
      <div className="pointer-events-auto mx-auto flex h-15 max-w-6xl items-center justify-between rounded-2xl border border-white/60 bg-white/75 px-4 shadow-lg shadow-black/5 ring-1 ring-black/5 backdrop-blur-xl sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "text-sm font-semibold transition-colors hover:text-primary",
                  pathname === l.href ? "text-primary" : "text-foreground/75",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="sm" className="text-foreground/80 hover:bg-black/5" />}
            >
              <LayoutDashboard className="size-4" /> Dashboards <ChevronDown className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Preview role views</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/dashboard/player" />}>Player dashboard</DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/dashboard/owner" />}>Owner dashboard</DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/dashboard/admin" />}>Admin dashboard</DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            href="/login"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "border-black/10 bg-white/70 hover:bg-white",
            })}
          >
            Log in
          </Link>
          <Link href="/register" className={buttonVariants({ variant: "default", size: "sm" })}>
            Sign up
          </Link>
        </div>

        <div className="md:hidden">
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-2 px-4">
                {LINKS.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                  >
                    {l.label}
                  </Link>
                ))}
                <div className="my-2 border-t pt-3">
                  <p className="px-3 pb-1 text-xs font-medium text-muted-foreground">Dashboards</p>
                  <Link href="/dashboard/player" className="block rounded-lg px-3 py-2 text-sm hover:bg-muted">
                    Player dashboard
                  </Link>
                  <Link href="/dashboard/owner" className="block rounded-lg px-3 py-2 text-sm hover:bg-muted">
                    Owner dashboard
                  </Link>
                  <Link href="/dashboard/admin" className="block rounded-lg px-3 py-2 text-sm hover:bg-muted">
                    Admin dashboard
                  </Link>
                </div>
                <div className="mt-2 flex flex-col gap-2 border-t pt-4">
                  <Link href="/login" className={buttonVariants({ variant: "outline" })}>
                    Log in
                  </Link>
                  <Link href="/register" className={buttonVariants({ variant: "default" })}>
                    Sign up
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function PublicNavbar() {
  return (
    <Suspense fallback={null}>
      <PublicNavbarInner />
    </Suspense>
  );
}
