"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardPageSkeleton } from "@/components/shared/page-loader";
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

  return <DashboardPageSkeleton label="Opening your dashboard..." />;
}
