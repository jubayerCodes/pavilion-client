"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/page-header";
import { TurfImage } from "@/features/turfs/components/turf-card";
import { useTurfMeta } from "@/hooks/use-turf-meta";
import { ApiError } from "@/lib/api";
import { formatHour } from "@/lib/format";
import { createTurf, updateTurf } from "@/features/turfs/api";
import type { SportType, Turf } from "@/lib/types";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 19 }, (_, i) => i + 6); // 6..24

export function TurfForm({ initial }: { initial?: Turf }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { cities, sports, amenities: availableAmenities } = useTurfMeta();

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
  const [images, setImages] = useState<string[]>(
    initial?.images?.length ? initial.images : initial?.imageUrl ? [initial.imageUrl] : [],
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const addImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    if (images.length >= 6) return toast.error("You can add up to 6 images.");
    if (images.includes(trimmed)) return toast.info("This image is already added.");
    const next = [...images, trimmed];
    setImages(next);
    if (!imageUrl) setImageUrl(trimmed);
    setNewImageUrl("");
  };

  const removeImage = (url: string) => {
    const next = images.filter((u) => u !== url);
    setImages(next);
    if (imageUrl === url) setImageUrl(next[0] ?? "");
  };

  const resetForm = () => {
    setName("");
    setSportType("Football");
    setSurface("Artificial grass");
    setDescription("");
    setCity("Dhaka");
    setAddress("");
    setPricePerHour("1500");
    setOpenHour("6");
    setCloseHour("23");
    setAmenities(["Floodlights", "Washroom"]);
    setImageUrl("");
    setImages([]);
    setNewImageUrl("");
    setIsActive(true);
    setFormError(null);
  };

  const toggleAmenity = (a: string) =>
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) return setFormError("Turf name must be at least 3 characters.");
    if (description.trim().length < 10) return setFormError("Description must be at least 10 characters.");
    if (Number(pricePerHour) < 100) return setFormError("Price per hour must be at least ৳100.");
    if (Number(closeHour) <= Number(openHour)) return setFormError("Closing hour must be after opening hour.");
    if (!imageUrl) return setFormError("Please add at least one photo and set a featured image.");

    setFormError(null);
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        city,
        address: address.trim(),
        sportType,
        surface: surface.trim(),
        pricePerHour: Number(pricePerHour),
        openHour: Number(openHour),
        closeHour: Number(closeHour),
        amenities,
        imageUrl,
        images,
        isActive,
      };

      if (initial) {
        await updateTurf(initial.id, payload);
        setNewImageUrl("");
        setFormError(null);
        toast.success("Turf updated.");
      } else {
        await createTurf(payload);
        resetForm();
        toast.success("Turf created.");
      }

      await queryClient.invalidateQueries({ queryKey: ["turfs"] });
      router.push("/dashboard/owner/turfs");
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.errors?.[0]?.message || err.message);
      } else {
        setFormError("Could not save turf. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={initial ? `Edit ${initial.name}` : "Add a new turf"}
        description="Fill in the details players will see on Pavilion."
      />

      {formError && (
        <Alert variant="destructive" className="max-w-3xl">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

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
                  <SelectValue>{sportType}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {sports.map((s) => (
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
                  <SelectValue>{city}</SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {cities.map((c) => (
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
          <h2 className="font-heading text-base font-semibold">Pricing &amp; opening hours</h2>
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
                  <SelectValue>{formatHour(Number(openHour))}</SelectValue>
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
                  <SelectValue>{formatHour(Number(closeHour))}</SelectValue>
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
            {availableAmenities.map((a) => {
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
          <div>
            <h2 className="font-heading text-base font-semibold">Photos &amp; featured image</h2>
            <p className="text-xs text-muted-foreground">
              Add up to 6 image URLs and pick one as the featured cover shown on listing cards.
            </p>
          </div>
          <div className="flex gap-2">
            <Input
              id="t-img"
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
            />
            <Button type="button" variant="outline" onClick={addImage}>
              <Plus className="size-4" /> Add photo
            </Button>
          </div>

          {images.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((url) => {
                const isFeatured = url === imageUrl;
                return (
                  <div
                    key={url}
                    className={cn(
                      "overflow-hidden rounded-xl border bg-background",
                      isFeatured && "border-primary ring-2 ring-primary/20",
                    )}
                  >
                    <div className="relative aspect-[16/10] bg-muted">
                      <TurfImage src={url} alt={name || "Turf photo"} className="size-full" />
                      {isFeatured && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                          <Star className="size-3 fill-current" /> Featured
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 p-2">
                      <Button
                        type="button"
                        size="xs"
                        variant={isFeatured ? "secondary" : "outline"}
                        disabled={isFeatured}
                        onClick={() => setImageUrl(url)}
                      >
                        <Star className="size-3" /> {isFeatured ? "Featured" : "Set featured"}
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label="Remove photo"
                        onClick={() => removeImage(url)}
                      >
                        <Trash2 className="size-3.5 text-destructive" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground">
              No photos added yet. Paste an image URL above and click Add photo.
            </div>
          )}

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
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting && <Loader2 className="animate-spin" />}
            Save turf
          </Button>
        </div>
      </form>
    </div>
  );
}
