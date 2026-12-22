"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { roleHomePath, useAuth } from "@/components/providers/app-providers";
import type { Role } from "@/lib/types";

interface RoleGuardProps {
  allow?: Role[];
  children: React.ReactNode;
}

function GuardSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6" aria-busy="true" aria-label="Loading session">
      <Skeleton className="h-9 w-56" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

function RoleGuardInner({ allow, children }: RoleGuardProps) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      const target = pathname ? `?redirect=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${target}`);
    }
  }, [loading, user, pathname, router]);

  if (loading || !user) return <GuardSkeleton />;

  if (allow && !allow.includes(user.role)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <Card className="max-w-md p-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-50 text-destructive">
            <ShieldAlert className="size-7" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold">Access denied</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            You don&apos;t have access to this page with your {user.role.toLowerCase()} account.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link href={roleHomePath(user.role)} className={buttonVariants()}>
              Go to my dashboard
            </Link>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back home
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * Reload-safe route guard for private pages.
 * - Shows a skeleton while /api/auth/me resolves (never flashes "logged out").
 * - Redirects unauthenticated users to /login?redirect=<currentPath>.
 * - Shows an Access Denied panel if the user's role is not allowed.
 */
export function RoleGuard(props: RoleGuardProps) {
  return (
    <Suspense fallback={<GuardSkeleton />}>
      <RoleGuardInner {...props} />
    </Suspense>
  );
}
