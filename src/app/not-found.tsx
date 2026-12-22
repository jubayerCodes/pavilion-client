import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="max-w-md p-8 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
          <Compass className="size-7" />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-bold">We couldn&apos;t find that page</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          The page you&apos;re looking for may have moved or doesn&apos;t exist.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/" className={buttonVariants()}>
            Back home
          </Link>
          <Link href="/turfs" className={buttonVariants({ variant: "outline" })}>
            Browse turfs
          </Link>
        </div>
      </Card>
    </div>
  );
}
