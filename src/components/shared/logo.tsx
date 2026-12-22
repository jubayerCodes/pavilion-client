import { cn } from "@/lib/utils";

/** Sports-arena pitch icon (top-down turf pitch with halfway line, center circle & goal boxes). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("size-8 shrink-0", className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#059669" />
      {/* Outer pitch boundary */}
      <rect x="5" y="7" width="22" height="18" rx="2.5" stroke="#ffffff" strokeWidth="1.9" />
      {/* Halfway line */}
      <line x1="16" y1="7" x2="16" y2="25" stroke="#a7f3d0" strokeWidth="1.6" />
      {/* Center circle & kickoff spot */}
      <circle cx="16" cy="16" r="3.4" stroke="#ffffff" strokeWidth="1.7" />
      <circle cx="16" cy="16" r="1" fill="#ffffff" />
      {/* Left & right goal boxes */}
      <path d="M5 12.2H8.5V19.8H5" stroke="#a7f3d0" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M27 12.2H23.5V19.8H27" stroke="#a7f3d0" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {showText && <span className="font-heading text-xl font-bold tracking-tight text-foreground">Pavilion</span>}
    </span>
  );
}
