"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TurfCard, TurfCardSkeleton } from "@/features/turfs/components/turf-card";
import TurfsLoading from "@/app/(public)/turfs/loading";
import { useDebounce } from "@/hooks/use-debounce";
import { useTurfMeta } from "@/hooks/use-turf-meta";
import { fetchTurfs } from "@/features/turfs/api";
import { cn } from "@/lib/utils";

const PAGE_SIZE_OPTIONS = [6, 9, 12] as const;
const DEFAULT_PAGE_SIZE = 6;
const SORT_LABELS: Record<string, string> = {
  newest: "Newest",
  price_asc: "Price: Low to high",
  price_desc: "Price: High to low",
  name: "Name: A to Z",
};

function TurfsListingContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { activeCities, sports } = useTurfMeta();
  const [sheetOpen, setSheetOpen] = useState(false);

  // All filter/sort/page state lives in the URL query string (PRD F2)
  const search = params.get("search") ?? "";
  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 400);
  const city = params.get("city") ?? "all";
  const sport = params.get("sport") ?? "all";
  const minPrice = params.get("minPrice") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";
  const sort = params.get("sort") ?? "newest";
  const page = Math.max(1, Number(params.get("page") ?? 1) || 1);
  const rawLimit = Number(params.get("limit") ?? DEFAULT_PAGE_SIZE);
  const limit = PAGE_SIZE_OPTIONS.includes(rawLimit as (typeof PAGE_SIZE_OPTIONS)[number])
    ? rawLimit
    : DEFAULT_PAGE_SIZE;

  const updateParams = useCallback(
    (patch: Record<string, string | number | null>, resetPage = true) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, val] of Object.entries(patch)) {
        if (val === null || val === "" || val === "all") next.delete(key);
        else next.set(key, String(val));
      }
      if (resetPage) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  const clearAll = () => {
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  };

  const lastDebouncedRef = useRef(search);
  useEffect(() => {
    if (debouncedSearch === lastDebouncedRef.current) return;
    lastDebouncedRef.current = debouncedSearch;
    const next = debouncedSearch.trim();
    if (next !== search.trim()) {
      updateParams({ search: next || null });
    }
  }, [debouncedSearch, search, updateParams]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["turfs", "list", { search, city, sport, minPrice, maxPrice, sort, page, limit }],
    queryFn: () => fetchTurfs({ search, city, sport, minPrice, maxPrice, sort, page, limit }),
    placeholderData: (prev) => prev,
  });

  const items = data?.data ?? [];
  const meta = data?.meta ?? { page: 1, limit, total: 0, totalPages: 1 };

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (search.trim())
    activeChips.push({
      label: `Search: ${search}`,
      onRemove: () => {
        setSearchInput("");
        updateParams({ search: null });
      },
    });
  if (city !== "all") activeChips.push({ label: `City: ${city}`, onRemove: () => updateParams({ city: null }) });
  if (sport !== "all") activeChips.push({ label: `Sport: ${sport}`, onRemove: () => updateParams({ sport: null }) });
  if (minPrice) activeChips.push({ label: `Min: ৳${minPrice}`, onRemove: () => updateParams({ minPrice: null }) });
  if (maxPrice) activeChips.push({ label: `Max: ৳${maxPrice}`, onRemove: () => updateParams({ maxPrice: null }) });

  const sortSelect = (triggerClassName?: string) => (
    <Select value={sort} onValueChange={(v) => updateParams({ sort: v ?? "newest" })}>
      <SelectTrigger className={triggerClassName}>
        <SelectValue>{SORT_LABELS[sort] ?? "Newest"}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {Object.entries(SORT_LABELS).map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const limitSelect = (triggerClassName?: string) => (
    <Select
      value={String(limit)}
      onValueChange={(v) => {
        const next = Number(v ?? DEFAULT_PAGE_SIZE);
        updateParams({ limit: next === DEFAULT_PAGE_SIZE ? null : next });
      }}
    >
      <SelectTrigger className={triggerClassName}>
        <SelectValue>{limit} / page</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {PAGE_SIZE_OPTIONS.map((size) => (
          <SelectItem key={size} value={String(size)}>
            {size} / page
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const filterForm = (
    <div className="space-y-5">
      <div className="space-y-4 lg:hidden">
        <div>
          <Label className="mb-1.5 block text-sm">Sort by</Label>
          {sortSelect("w-full")}
        </div>
        <div>
          <Label className="mb-1.5 block text-sm">Cards per page</Label>
          {limitSelect("w-full")}
        </div>
      </div>

      <div>
        <Label htmlFor="turf-search" className="mb-1.5 block text-sm">
          Search
        </Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="turf-search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Name or area..."
            className="pl-9"
          />
        </div>
      </div>

      <div>
        <Label className="mb-1.5 block text-sm">City</Label>
        <Select value={city} onValueChange={(v) => updateParams({ city: v ?? "all" })}>
          <SelectTrigger className="w-full">
            <SelectValue>{city === "all" ? "All cities" : city}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All cities</SelectItem>
            {activeCities.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="mb-1.5 block text-sm">Sport</Label>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateParams({ sport: null })}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              sport === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:bg-muted",
            )}
          >
            All
          </button>
          {sports.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => updateParams({ sport: s })}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                sport === s
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-muted",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-1.5 block text-sm">Price per hour (৳)</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            inputMode="numeric"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParams({ minPrice: e.target.value })}
          />
          <Input
            type="number"
            inputMode="numeric"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParams({ maxPrice: e.target.value })}
          />
        </div>
      </div>

      {activeChips.length > 0 && (
        <Button variant="outline" size="sm" className="w-full" onClick={clearAll}>
          Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader title="Find a turf" description="Browse verified arenas and book your next match by the hour." />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <Card className="sticky top-24 p-5">{filterForm}</Card>
        </aside>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="lg:hidden">
                <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                  <SheetTrigger render={<Button variant="outline" size="sm" />}>
                    <SlidersHorizontal className="size-4" /> Filters
                    {activeChips.length > 0 && (
                      <Badge variant="secondary" className="ml-1 rounded-full px-1.5 text-xs">
                        {activeChips.length}
                      </Badge>
                    )}
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80 overflow-y-auto">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <div className="mt-4 px-4 pb-6">
                      {filterForm}
                      <Button className="mt-6 w-full" onClick={() => setSheetOpen(false)}>
                        Apply filters
                      </Button>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
              <p className="text-sm text-muted-foreground tabular-nums">
                {isLoading ? "Loading turfs..." : `${meta.total} turfs found`}
              </p>
            </div>

            <div className="hidden items-center gap-4 lg:flex">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Show</span>
                {limitSelect("w-28")}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sort by</span>
                {sortSelect("w-44")}
              </div>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <Badge key={chip.label} variant="secondary" className="gap-1 rounded-full py-1 pl-3 pr-2 text-xs">
                  {chip.label}
                  <button
                    type="button"
                    aria-label={`Remove ${chip.label}`}
                    onClick={chip.onRemove}
                    className="rounded-full p-0.5 hover:bg-emerald-200/60"
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          {isLoading && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: limit }).map((_, i) => (
                <TurfCardSkeleton key={i} />
              ))}
            </div>
          )}

          {isError && (
            <ErrorState
              message={error instanceof Error ? error.message : "Could not load turfs. Please try again."}
              onRetry={() => void refetch()}
            />
          )}

          {!isLoading && !isError && items.length === 0 && (
            <Card>
              <EmptyState
                icon={Search}
                title="No turfs match your filters"
                description="Try a different city, sport or price range."
                action={<Button onClick={clearAll}>Clear filters</Button>}
              />
            </Card>
          )}

          {!isLoading && !isError && items.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((t) => (
                  <TurfCard key={t.id} turf={t} />
                ))}
              </div>
              <PaginationBar
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={(nextPage) => updateParams({ page: nextPage }, false)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TurfsPage() {
  return (
    <Suspense fallback={<TurfsLoading />}>
      <TurfsListingContent />
    </Suspense>
  );
}
