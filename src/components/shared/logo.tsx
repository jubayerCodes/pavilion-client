import { cn } from "@/lib/utils";

/** Pavilion logo: a pavilion roof arch over a pitch line, plus the wordmark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#059669" />
      <path d="M5 21c2-8 6-12 11-12s9 4 11 12" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M9 21c1.4-5 3.8-7.5 7-7.5s5.6 2.500 7 7.500" fill="none" stroke="#a7f3d0" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M5 24h22" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="16" cy="24" r="0" />
    </svg>
  );
}

export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      {showText && <span className="font-heading text-xl font-bold tracking-tight text-foreground">Pavilion</span>}
    </span>
  );
}
