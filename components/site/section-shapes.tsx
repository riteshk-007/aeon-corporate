import { cn } from "@/lib/utils"

/**
 * Soft dotted patch and a thin curved ring in opposite corners of a light section.
 * `a` = dots top-right, ring bottom-left; `b` = the other way round. The parent must be `relative overflow-hidden`.
 */
export function SectionShapes({ variant = "a", className }: { variant?: "a" | "b"; className?: string }) {
  const a = variant === "a"
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 z-0 overflow-hidden", className)}>
      <div
        className={cn(
          "absolute size-64 bg-[radial-gradient(circle,rgba(2,72,169,.3)_1.6px,transparent_2.2px)] [background-size:18px_18px] [mask-image:radial-gradient(circle,black,transparent_70%)] max-[560px]:size-40",
          a ? "-top-10 -right-10" : "-bottom-10 -left-10",
        )}
      />
      <div
        className={cn(
          "absolute size-72 rounded-full border border-brand/15 max-[560px]:size-44",
          a ? "-bottom-24 -left-24" : "-top-24 -right-24",
        )}
      />
      <div
        className={cn(
          "absolute size-44 rounded-full border border-sun/20 max-[560px]:size-28",
          a ? "-bottom-12 -left-12" : "-top-12 -right-12",
        )}
      />
    </div>
  )
}
