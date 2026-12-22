"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { roleHomePath, useAuth } from "@/components/providers/app-providers";

export default function DashboardIndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?redirect=/dashboard");
    } else {
      router.replace(roleHomePath(user.role));
    }
  }, [user, loading, router]);

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-8" aria-busy="true">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </div>
  );
}
