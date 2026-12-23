"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Skeleton } from "@/components/ui/skeleton";
import { roleHomePath, useAuth } from "@/features/auth/auth-provider";
import { Logo } from "@/components/shared/logo";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/turfs", label: "Turfs" },
  { href: "/#how-it-works", label: "How it works" },
];

function PublicNavbarInner() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out.");
    router.push("/");
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto grid h-15 grid-cols-[1fr_auto] items-center rounded-2xl border border-white/60 bg-white/75 px-4 shadow-lg shadow-black/5 ring-1 ring-black/5 backdrop-blur-xl sm:px-6 md:grid-cols-[1fr_auto_1fr]">
          <Link
            href="/"
            className="justify-self-start rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden items-center justify-center gap-6 md:flex">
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

          <div className="flex items-center justify-self-end">
            <div className="hidden items-center gap-2 md:flex">
              {loading ? (
                <Skeleton className="h-9 w-28 rounded-lg" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <button
                        type="button"
                        aria-label="Account menu"
                        className="cursor-pointer rounded-full p-0.5 transition-colors hover:bg-black/5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                      <DropdownMenuSeparator />
                      <DropdownMenuItem render={<Link href={roleHomePath(user.role)} />}>
                        <LayoutDashboard className="size-4" /> Dashboard
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                      <LogOut className="size-4" /> Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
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
                </>
              )}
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
                    <div className="mt-2 flex flex-col gap-2 border-t pt-4">
                      {user ? (
                        <>
                          <Link href={roleHomePath(user.role)} className={buttonVariants()}>
                            Dashboard
                          </Link>
                          <Button variant="outline" onClick={handleLogout}>
                            Log out
                          </Button>
                        </>
                      ) : (
                        <>
                          <Link href="/login" className={buttonVariants({ variant: "outline" })}>
                            Log in
                          </Link>
                          <Link href="/register" className={buttonVariants({ variant: "default" })}>
                            Sign up
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function PublicNavbarFallback() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto grid h-15 grid-cols-[1fr_auto] items-center rounded-2xl border border-white/60 bg-white/75 px-4 shadow-lg shadow-black/5 ring-1 ring-black/5 backdrop-blur-xl sm:px-6 md:grid-cols-[1fr_auto_1fr]">
          <Logo />
          <div className="hidden md:block" />
          <Skeleton className="h-9 w-28 justify-self-end rounded-lg" />
        </div>
      </div>
    </header>
  );
}

export function PublicNavbar() {
  return (
    <Suspense fallback={<PublicNavbarFallback />}>
      <PublicNavbarInner />
    </Suspense>
  );
}
