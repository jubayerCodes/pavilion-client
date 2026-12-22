"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Trophy, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

function RegisterContent() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRole = params.get("role") === "OWNER" ? "OWNER" : "PLAYER";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"PLAYER" | "OWNER">(initialRole);
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setFormError("Please enter your full name.");
    if (!email.includes("@")) return setFormError("Please enter a valid email address.");
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return setFormError("Password must be at least 8 characters with a letter and a number.");
    }
    setFormError(null);
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      toast.success("Account created (UI preview)");
      router.push(role === "OWNER" ? "/dashboard/owner" : "/dashboard/player");
    }, 500);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Logo />
          <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Join Pavilion to book pitches or list your venue.</p>
        </div>

        <Button
          type="button"
          variant="outline"
          className="mt-6 h-10 w-full"
          onClick={() => toast.info("Google sign-in will be connected in M2.")}
        >
          Continue with Google
        </Button>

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
            <div className="relative">
              <Input
                id="reg-password"
                type={showPw ? "text" : "password"}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
                required
              />
              <button
                type="button"
                aria-label={showPw ? "Hide password" : "Show password"}
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
              >
                {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              At least 8 characters, with a letter and a number.
            </p>
          </div>

          <Button type="submit" size="lg" className="h-10 w-full" disabled={submitting}>
            {submitting && <Loader2 className="animate-spin" />}
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterContent />
    </Suspense>
  );
}
