"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Trophy, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleAuthButton } from "@/features/auth/components/google-auth-button";
import { Logo } from "@/components/shared/logo";
import { AuthPageSkeleton } from "@/components/shared/page-loader";
import { PasswordInput } from "@/features/auth/components/password-input";
import { roleHomePath, safeRedirectPath, useAuth } from "@/features/auth/auth-provider";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

function RegisterContent() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectParam = params.get("redirect");
  const initialRole = params.get("role") === "OWNER" ? "OWNER" : "PLAYER";
  const { user, loading, register, googleLogin } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"PLAYER" | "OWNER">(initialRole);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setRole(initialRole);
    setFormError(null);
  };

  useEffect(() => {
    if (!loading && user) {
      router.replace(safeRedirectPath(redirectParam, roleHomePath(user.role)));
    }
  }, [loading, user, redirectParam, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setFormError("Please enter your full name.");
    if (!email.includes("@")) return setFormError("Please enter a valid email address.");
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return setFormError("Password must be at least 8 characters with a letter and a number.");
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const created = await register({ name: name.trim(), email: email.trim(), password, role });
      resetForm();
      toast.success(`Welcome to Pavilion, ${created.name}!`);
      router.replace(safeRedirectPath(redirectParam, roleHomePath(created.role)));
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.errors?.[0]?.message || err.message);
      } else {
        setFormError("Could not create account. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setFormError(null);
    setGoogleSubmitting(true);
    try {
      const loggedIn = await googleLogin();
      if (!loggedIn) return; // Redirecting to Google after popup blocker fallback
      resetForm();
      toast.success(`Welcome, ${loggedIn.name}!`);
      router.replace(safeRedirectPath(redirectParam, roleHomePath(loggedIn.role)));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setGoogleSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Logo />
          <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Join Pavilion to book pitches or list your venue.</p>
        </div>

        <GoogleAuthButton loading={googleSubmitting} disabled={submitting} onClick={handleGoogle} />

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        {formError && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <Label className="mb-2 block">I want to…</Label>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account role">
              {[
                { value: "PLAYER" as const, title: "Book turfs", desc: "Play with friends", icon: UserCheck },
                { value: "OWNER" as const, title: "List my turf", desc: "Manage bookings", icon: Trophy },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = role === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setRole(opt.value)}
                    className={cn(
                      "flex flex-col items-start rounded-xl border p-3 text-left transition-colors",
                      active ? "border-primary bg-secondary text-secondary-foreground" : "bg-card hover:bg-muted/60",
                    )}
                  >
                    <Icon className={cn("size-5", active ? "text-primary" : "text-muted-foreground")} />
                    <span className="mt-2 text-sm font-semibold">{opt.title}</span>
                    <span className="text-xs text-muted-foreground">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <Label htmlFor="reg-name" className="mb-1.5 block">
              Full name
            </Label>
            <Input
              id="reg-name"
              placeholder="Tanvir Hasan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="reg-email" className="mb-1.5 block">
              Email
            </Label>
            <Input
              id="reg-email"
              type="email"
              placeholder="tanvir@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="reg-password" className="mb-1.5 block">
              Password
            </Label>
            <PasswordInput
              id="reg-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <p className="mt-1 text-xs text-muted-foreground">
              At least 8 characters, with a letter and a number.
            </p>
          </div>

          <Button type="submit" size="lg" className="h-10 w-full" disabled={submitting || googleSubmitting}>
            {submitting && <Loader2 className="animate-spin" />}
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : "/login"}
            className="font-medium text-primary hover:underline"
          >
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthPageSkeleton />}>
      <RegisterContent />
    </Suspense>
  );
}
