import { cn } from "@/lib/utils/cn";

/**
 * Signature visual motif for the platform: a vitals/pulse line used as a
 * section divider on the public site. Reinforces "hospital monitoring"
 * without leaning on a cliché stethoscope/red-cross icon.
 */
export function PulseDivider({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 60"
      preserveAspectRatio="none"
      className={cn("h-10 w-full text-primary/25", className)}
      aria-hidden="true"
    >
      <polyline
        points="0,30 260,30 300,10 330,50 365,30 1200,30"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
