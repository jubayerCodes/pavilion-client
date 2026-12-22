import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="max-w-md p-8 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-50 text-destructive">
          <ShieldAlert className="size-7" />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-bold">Access denied</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">You don&apos;t have access to this page.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/dashboard/player" className={buttonVariants()}>
            Go to my dashboard
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back home
          </Link>
        </div>
      </Card>
    </div>
  );
}
