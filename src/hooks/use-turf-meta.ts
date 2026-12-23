"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchTurfMeta, type TurfMeta } from "@/features/turfs/api";

const EMPTY_META: TurfMeta = { cities: [], activeCities: [], sports: [], amenities: [] };

export function useTurfMeta() {
  const query = useQuery({
    queryKey: ["turfs", "meta"],
    queryFn: fetchTurfMeta,
    staleTime: 1000 * 60 * 5,
  });

  return {
    cities: query.data?.cities ?? EMPTY_META.cities,
    activeCities: query.data?.activeCities ?? EMPTY_META.activeCities,
    sports: query.data?.sports ?? EMPTY_META.sports,
    amenities: query.data?.amenities ?? EMPTY_META.amenities,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
