import { cn } from "@/lib/utils"

/**
 * An endless sideways row. The children are laid out twice and the track slides by half its width, so
 * the loop has no seam. Pauses on hover or touch; with reduced motion it stands still and can be scrolled.
 */
export function Marquee({
  children,
  reverse = false,
  duration = "60s",
}: {
  children: React.ReactNode
  reverse?: boolean
  duration?: string
}) {
  return (
    <div className="group w-full overflow-hidden motion-reduce:overflow-x-auto">
      <div
        style={{ animationDuration: duration }}
        className={cn(
          "flex w-max group-hover:[animation-play-state:paused] group-active:[animation-play-state:paused] motion-reduce:animate-none",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
        )}
      >
        <div className="flex shrink-0 items-stretch gap-3 py-1 pr-3">{children}</div>
        <div aria-hidden="true" className="flex shrink-0 items-stretch gap-3 py-1 pr-3 motion-reduce:hidden">{children}</div>
      </div>
    </div>
  )
}
