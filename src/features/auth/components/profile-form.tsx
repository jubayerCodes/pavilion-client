"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-provider";
import { PageHeader } from "@/components/shared/page-header";
import { ApiError, apiFetch } from "@/lib/api";
import { initials } from "@/lib/format";

export function ProfileForm() {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAvatarUrl(user.avatarUrl ?? "");
    }
  }, [user]);

  if (!user) {
    return (
      <div className="space-y-6">
        <PageHeader title="Profile" description="Update your account display name and avatar." />
        <Card className="max-w-xl space-y-4 p-6">
          <Skeleton className="h-14 w-64" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedAvatarUrl = avatarUrl.trim();
    setSaving(true);
    try {
      await apiFetch("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: trimmedName, avatarUrl: trimmedAvatarUrl }),
      });
      await refreshUser();
      setName(trimmedName);
      setAvatarUrl(trimmedAvatarUrl);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Update your account display name and avatar." />
      <Card className="max-w-xl p-6">
        <div className="flex items-center gap-4 border-b pb-5">
          <Avatar className="size-14">
            <AvatarImage src={avatarUrl.trim() || undefined} alt={name || user.name} referrerPolicy="no-referrer" />
            <AvatarFallback className="bg-secondary text-base font-semibold text-primary">
              {initials(name || user.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-heading text-lg font-semibold">{name || user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <Badge variant="secondary" className="mt-1 rounded-full text-xs">
              {user.role}
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div>
            <Label htmlFor="prof-name" className="mb-1.5 block">
              Full name
            </Label>
            <Input id="prof-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="prof-email" className="mb-1.5 block">
              Email
            </Label>
            <Input id="prof-email" value={user.email} disabled />
            <p className="mt-1 text-xs text-muted-foreground">Email cannot be changed.</p>
          </div>
          <div>
            <Label htmlFor="prof-avatar" className="mb-1.5 block">
              Avatar URL (optional)
            </Label>
            <Input
              id="prof-avatar"
              type="url"
              placeholder="https://..."
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              Save changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
