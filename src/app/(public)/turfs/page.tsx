"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { usePreviewState } from "@/components/shared/state-preview";
import { TurfCard, TurfCardSkeleton } from "@/components/shared/turf-card";
import { CITIES, SPORTS, turfs } from "@/mocks/data";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 6;

function TurfsListingContent() {
  const router = useRouter();
  const params = useSearchParams();
  const state = usePreviewState();

  const [search, setSearch] = useState(params.get("search") ?? "");
  const [city, setCity] = useState(params.get("city") ?? "all");
  const [sport, setSport] = useState(params.get("sport") ?? "all");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");
  const [sort, setSort] = useState(params.get("sort") ?? "newest");
  const [page, setPage] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);

  const clearAll = () => {
    setSearch("");
    setCity("all");
    setSport("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };

  // UI-only local filtering over fixture data (will be replaced by server-side query params in M3)
  const filtered = useMemo(() => {
    let list = turfs.filter((t) => t.isActive);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((t) => t.name.toLowerCase().includes(q) || t.address.toLowerCase().includes(q));
    }
    if (city !== "all") list = list.filter((t) => t.city === city);
    if (sport !== "all") list = list.filter((t) => t.sportType === sport);
    if (minPrice) list = list.filter((t) => t.pricePerHour >= Number(minPrice));
    if (maxPrice) list = list.filter((t) => t.pricePerHour <= Number(maxPrice));

    const sorted = [...list];
    if (sort === "price_asc") sorted.sort((a, b) => a.pricePerHour - b.pricePerHour);
    else if (sort === "price_desc") sorted.sort((a, b) => b.pricePerHour - a.pricePerHour);
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [search, city, sport, minPrice, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (search.trim()) activeChips.push({ label: `Search: ${search}`, onRemove: () => setSearch("") });
  if (city !== "all") activeChips.push({ label: `City: ${city}`, onRemove: () => setCity("all") });
  if (sport !== "all") activeChips.push({ label: `Sport: ${sport}`, onRemove: () => setSport("all") });
  if (minPrice) activeChips.push({ label: `Min: ৳${minPrice}`, onRemove: () => setMinPrice("") });
  if (maxPrice) activeChips.push({ label: `Max: ৳${maxPrice}`, onRemove: () => setMaxPrice("") });

  const filterForm = (
    <div className="space-y-5">
      <div>
        <Label htmlFor="turf-search" className="mb-1.5 block text-sm">
          Search
        </Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="turf-search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Name or area..."
            className="pl-9"
          />
        </div>
      </div>

      <div>
        <Label className="mb-1.5 block text-sm">City</Label>
        <Select
          value={city}
          onValueChange={(v) => {
            setCity(v ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All cities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All cities</SelectItem>
            {CITIES.map((c) => (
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
            onClick={() => {
              setSport("all");
              setPage(1);
            }}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              sport === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:bg-muted",
            )}
          >
            All
          </button>
          {SPORTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setSport(s);
                setPage(1);
              }}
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
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
          />
          <Input
            type="number"
            inputMode="numeric"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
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
        {/* Desktop filter sidebar */}
        <aside className="hidden lg:block">
          <Card className="sticky top-24 p-5">{filterForm}</Card>
        </aside>

        {/* Main listing */}
        <div className="space-y-5">
          {/* Toolbar */}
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
                {state === "loading" ? "Loading turfs..." : `${filtered.length} turfs found`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Sort by</span>
              <Select value={sort} onValueChange={(v) => setSort(v ?? "newest")}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price_asc">Price: Low to high</SelectItem>
                  <SelectItem value="price_desc">Price: High to low</SelectItem>
                  <SelectItem value="name">Name: A to Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active filter chips */}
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

          {/* Data views */}
          {state === "loading" && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <TurfCardSkeleton key={i} />
              ))}
            </div>
          )}

          {state === "error" && (
            <ErrorState message="Could not load turfs. Please try again." onRetry={() => router.refresh()} />
          )}

          {(state === "empty" || (state === "ready" && pageItems.length === 0)) && (
            <Card>
              <EmptyState
                icon={Search}
                title="No turfs match your filters"
                description="Try a different city, sport or price range."
                action={<Button onClick={clearAll}>Clear filters</Button>}
              />
            </Card>
          )}

          {state === "ready" && pageItems.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {pageItems.map((t) => (
                  <TurfCard key={t.id} turf={t} />
                ))}
              </div>
              <PaginationBar page={safePage} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TurfsPage() {
  return (
    <Suspense fallback={null}>
      <TurfsListingContent />
    </Suspense>
  );
}
