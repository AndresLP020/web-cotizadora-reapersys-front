import { cn } from "@/lib/utils";

/** Insignia de los diseños Premium. */
export function PremiumBadge({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border border-[#D8B878]/40 bg-[#0D0C0A]/90 px-2.5 py-1 text-[10px] leading-none font-semibold tracking-[0.2em] text-[#D8B878] uppercase", className)}>
      Premium
    </span>
  );
}
