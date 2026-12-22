"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { cn } from "@/lib/utils";

function PublicMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  return <main className={cn("flex-1", !isHome && "pt-20")}>{children}</main>;
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <Suspense fallback={<main className="flex-1 pt-20">{children}</main>}>
        <PublicMain>{children}</PublicMain>
      </Suspense>
      <PublicFooter />
    </div>
  );
}
