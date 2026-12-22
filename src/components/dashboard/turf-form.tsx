"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/page-header";
import { TurfImage } from "@/components/shared/turf-card";
import { formatHour } from "@/lib/format";
import type { SportType, Turf } from "@/lib/types";
import { AMENITIES, CITIES, SPORTS } from "@/mocks/data";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 19 }, (_, i) => i + 6); // 6..24

export function TurfForm({ initial }: { initial?: Turf }) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [sportType, setSportType] = useState<SportType>(initial?.sportType ?? "Football");
  const [surface, setSurface] = useState(initial?.surface ?? "Artificial grass");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [city, setCity] = useState(initial?.city ?? "Dhaka");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [pricePerHour, setPricePerHour] = useState(String(initial?.pricePerHour ?? 1500));
  const [openHour, setOpenHour] = useState(String(initial?.openHour ?? 6));
  const [closeHour, setCloseHour] = useState(String(initial?.closeHour ?? 23));
  const [amenities, setAmenities] = useState<string[]>(initial?.amenities ?? ["Floodlights", "Washroom"]);
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);

  const toggleAmenity = (a: string) =>
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) return toast.error("Turf name must be at least 3 characters.");
    if (Number(pricePerHour) <= 0) return toast.error("Price per hour must be greater than 0.");
    if (Number(closeHour) <= Number(openHour)) return toast.error("Closing hour must be after opening hour.");
    toast.success(initial ? "Turf updated (UI preview)" : "Turf created (UI preview)");
    router.push("/dashboard/owner/turfs");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={initial ? `Edit ${initial.name}` : "Add a new turf"}
        description="Fill in the details players will see on Pavilion."
      />

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-semibold">Basic info</h2>
          <div>
            <Label htmlFor="t-name" className="mb-1.5 block">
              Turf name
            </Label>
            <Input
              id="t-name"
              placeholder="e.g., Green Valley Arena"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5 block">Sport</Label>
              <Select value={sportType} onValueChange={(v) => setSportType((v as SportType) ?? "Football")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SPORTS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="t-surface" className="mb-1.5 block">
                Surface
              </Label>
              <Input
                id="t-surface"
                placeholder="Artificial grass, Indoor mat..."
                value={surface}
                onChange={(e) => setSurface(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="t-desc" className="mb-1.5 block">
              Description
            </Label>
            <Textarea
              id="t-desc"
              rows={4}
              placeholder="Describe pitch size, lighting, and what makes your venue great..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-semibold">Location</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5 block">City</Label>
              <Select value={city} onValueChange={(v) => setCity(v ?? "Dhaka")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="t-addr" className="mb-1.5 block">
                Street address
              </Label>
              <Input
                id="t-addr"
                placeholder="Road 27, Dhanmondi, Dhaka"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-semibold">Pricing & opening hours</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="t-price" className="mb-1.5 block">
                Price per hour (৳)
              </Label>
              <Input
                id="t-price"
                type="number"
                inputMode="numeric"
                min={100}
                value={pricePerHour}
                onChange={(e) => setPricePerHour(e.target.value)}
                required
              />
            </div>
            <div>
              <Label className="mb-1.5 block">Open hour</Label>
              <Select value={openHour} onValueChange={(v) => setOpenHour(v ?? "6")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HOURS.slice(0, -1).map((h) => (
                    <SelectItem key={h} value={String(h)}>
                      {formatHour(h)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Close hour</Label>
              <Select value={closeHour} onValueChange={(v) => setCloseHour(v ?? "23")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HOURS.slice(1).map((h) => (
                    <SelectItem key={h} value={String(h)}>
                      {formatHour(h)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-semibold">Amenities</h2>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => {
              const selected = amenities.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleAmenity(a)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                    selected
                      ? "border-primary bg-secondary text-secondary-foreground"
                      : "bg-card text-muted-foreground hover:bg-muted",
                  )}
                >
                  {a}
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-semibold">Cover image & visibility</h2>
          <div>
            <Label htmlFor="t-img" className="mb-1.5 block">
              Image URL
            </Label>
            <Input
              id="t-img"
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>
          <div className="aspect-[16/9] max-w-md overflow-hidden rounded-xl border bg-muted">
            <TurfImage src={imageUrl} alt={name || "Turf preview"} className="size-full" />
          </div>
          <div className="flex items-center justify-between rounded-xl border bg-background p-4">
            <div>
              <p className="text-sm font-medium">Active on Pavilion</p>
              <p className="text-xs text-muted-foreground">Players can discover and book this turf when active.</p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} aria-label="Toggle turf active" />
          </div>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link href="/dashboard/owner/turfs" className={buttonVariants({ variant: "outline" })}>
            Cancel
          </Link>
          <Button type="submit" size="lg">
            Save turf
          </Button>
        </div>
      </form>
    </div>
  );
}
