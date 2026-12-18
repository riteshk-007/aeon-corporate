import { Star } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Marquee } from "@/components/ui/marquee-01-utils/marquee"
import { cn } from "@/lib/utils"

export type Testimonial = { quote: string; name: string; role: string; initials: string }

function ReviewCard({ review, blue }: { review: Testimonial; blue: boolean }) {
  return (
    <Card
      className={cn(
        "w-[470px] rounded-xl border py-0 shadow-none ring-0 max-[560px]:w-[280px]",
        blue ? "border-brand bg-brand text-white" : "border-line bg-white text-ink",
      )}
    >
      <CardContent className="flex h-full flex-col gap-2 px-5 py-3 max-[560px]:px-4">
        <span className="flex gap-0.5 text-sun" role="img" aria-label="5 out of 5">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={13} fill="currentColor" />
          ))}
        </span>
        <p className={cn("!text-left text-[13px] leading-[1.5] max-[560px]:text-[12.5px]", blue ? "text-white" : "text-ink/80")}>
          “{review.quote}”
        </p>
        <div className="mt-auto flex items-center gap-2.5">
          <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-xs font-black", blue ? "bg-sun text-ink" : "bg-[#dcebff] text-brand")}>
            {review.initials}
          </span>
          <div className="min-w-0">
            <b className="block text-[13.5px] leading-snug">{review.name}</b>
            <small className={cn("block text-[12px] leading-snug", blue ? "text-white/75" : "text-mute")}>{review.role}</small>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

/** Two rows of client reviews moving in opposite directions. */
export default function TestimonialMarquee({ reviews }: { reviews: Testimonial[] }) {
  // Each row is filled twice so that it is wider than a large screen even with only a few reviews.
  const row = (list: Testimonial[], startBlue: boolean) =>
    [...list, ...list].map((review, i) => (
      <div key={`${review.name}-${i}`} aria-hidden={i >= list.length || undefined} className="flex">
        <ReviewCard review={review} blue={(i % 2 === 0) === startBlue} />
      </div>
    ))
  const half = Math.ceil(reviews.length / 2)
  return (
    <div className="relative">
      <Marquee>{row(reviews, true)}</Marquee>
      <Marquee reverse duration="70s">{row([...reviews.slice(half), ...reviews.slice(0, half)], false)}</Marquee>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-[12%] bg-gradient-to-r from-white to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[12%] bg-gradient-to-l from-white to-transparent" />
    </div>
  )
}
