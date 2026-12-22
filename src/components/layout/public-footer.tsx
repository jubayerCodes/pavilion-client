import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-muted-foreground">
            Book your game, not the hassle. Hourly sports turfs across Bangladesh.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-6 text-sm text-muted-foreground">
          <Link href="/turfs" className="hover:text-primary">
            Find a turf
          </Link>
          <Link href="/#how-it-works" className="hover:text-primary">
            How it works
          </Link>
          <Link href="/register?role=OWNER" className="hover:text-primary">
            List your turf
          </Link>
          <Link href="/login" className="hover:text-primary">
            Log in
          </Link>
        </nav>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <p>© 2026 Pavilion. All rights reserved.</p>
          <p>All times in Asia/Dhaka · Prices in BDT (৳)</p>
        </div>
      </div>
    </footer>
  );
}
