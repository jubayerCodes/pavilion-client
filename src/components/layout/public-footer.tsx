import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-3 lg:col-span-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Sports turf and arena booking across Dhaka, Chattogram, and Sylhet.
          </p>
        </div>
        <div className="flex flex-col gap-2.5 text-sm lg:col-span-3">
          <h3 className="font-semibold text-foreground">Players</h3>
          <Link href="/turfs" className="text-muted-foreground hover:text-foreground">
            Find a turf
          </Link>
          <Link href="/#how-it-works" className="text-muted-foreground hover:text-foreground">
            How it works
          </Link>
          <Link href="/dashboard/player" className="text-muted-foreground hover:text-foreground">
            Player dashboard
          </Link>
        </div>
        <div className="flex flex-col gap-2.5 text-sm lg:col-span-3">
          <h3 className="font-semibold text-foreground">Turf Owners</h3>
          <Link href="/register?role=OWNER" className="text-muted-foreground hover:text-foreground">
            List your turf
          </Link>
          <Link href="/dashboard/owner" className="text-muted-foreground hover:text-foreground">
            Owner portal
          </Link>
          <Link href="/dashboard/owner/earnings" className="text-muted-foreground hover:text-foreground">
            Earnings
          </Link>
        </div>
        <div className="flex flex-col gap-2.5 text-sm lg:col-span-2">
          <h3 className="font-semibold text-foreground">Cities</h3>
          <Link href="/turfs?city=Dhaka" className="text-muted-foreground hover:text-foreground">
            Dhaka
          </Link>
          <Link href="/turfs?city=Chattogram" className="text-muted-foreground hover:text-foreground">
            Chattogram
          </Link>
          <Link href="/turfs?city=Sylhet" className="text-muted-foreground hover:text-foreground">
            Sylhet
          </Link>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 Pavilion Bangladesh. All rights reserved.</p>
          <p>All times in Asia/Dhaka · Prices in Bangladeshi Taka (৳)</p>
        </div>
      </div>
    </footer>
  );
}
