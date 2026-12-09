import { cn } from "@/lib/utils";

/** GCI Inteligência mark: a monitor with a diagnostic pulse. Keep in sync with public/favicon.svg. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9 shrink-0", className)} role="img" aria-label="GCI Inteligência">
      <rect width="64" height="64" rx="15" className="fill-primary" />
      <rect x="12" y="15" width="40" height="27" rx="5" fill="none" strokeWidth="4" className="stroke-primary-foreground" />
      <path
        d="M17 29h8l4-7 6 13 4-6h8"
        fill="none"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-signal"
      />
      <path d="M24 51h16M32 43v8" strokeWidth="4" strokeLinecap="round" className="stroke-primary-foreground" />
    </svg>
  );
}
