import Link from "next/link"
import { cn } from "@/lib/utils"

/* Shared style tokens (Tailwind utilities) */
export const wrap =
  "mx-auto w-[min(1160px,calc(100%_-_48px))] max-[560px]:w-[min(calc(100%_-_32px),500px)]"
export const btn =
  "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-[14px] font-bold transition duration-200 hover:-translate-y-0.5 motion-reduce:transition-none"
export const btnBlueFlat = `${btn} bg-brand text-white hover:bg-[#01398a]`
export const btnBlue = `${btnBlueFlat} shadow-[0_10px_23px_rgba(2,72,169,.22)]`
export const btnYellow = `${btn} bg-sun text-ink`
export const btnWhite = `${btn} bg-white text-ink`
export const btnOutline = `${btn} border border-[#bfcbe0] bg-white/70 text-ink`

/**
 * Site-wide standard (client doc 30.11.2026): one main-head size, one sub-head size and one section
 * spacing everywhere, so every section looks the same.
 */
export const h2Class = "text-[clamp(30px,3.6vw,46px)] leading-[1.08] font-extrabold tracking-[-0.035em]"
export const subClass = "text-[16px] leading-[1.7] font-medium max-[560px]:text-[15px]"
export const sectionY = "py-14 max-[560px]:py-10"

const LINE: Record<string, string> = {
  accountant: "tax", advisory: "consulting", bag: "briefcase", bolt: "rocket", bulb: "idea", chip: "network",
  company: "government", factory: "briefcase", form: "checklist", health: "shield", laptop: "network",
  mail: "email", store: "briefcase", templates: "folder", "svc-approval": "approved", "svc-eligibility": "checklist",
  "svc-registration": "license", "svc-review": "folder", "svc-support": "consulting",
}

/**
 * Outline icon (set in /icons/line) painted in the site colours (client request): a blue-to-orange
 * brand gradient by default, or plain white on dark backgrounds. Old names map to the closest outline.
 */
export function ColorIcon({
  name,
  size = 28,
  className,
  tone = "brand",
}: {
  name: string
  size?: number
  className?: string
  tone?: "brand" | "white"
}) {
  const url = `url(/icons/line/${LINE[name] ?? name}.svg)`
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        maskImage: url,
        WebkitMaskImage: url,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
      className={cn(
        "inline-block shrink-0",
        tone === "white" ? "bg-white" : "bg-[linear-gradient(135deg,#0248A9_35%,#e05a00_100%)] [filter:drop-shadow(0_0_.4px_#0248A9)]",
        className,
      )}
    />
  )
}
export function Logo({
  light = false,
  compact = false,
}: {
  light?: boolean
  compact?: boolean
}) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex shrink-0 items-center")}
      aria-label="Aeon Corporate home"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={light ? "/brand/aeon-logo-light.webp" : "/brand/aeon-logo.webp"}
        alt="Aeon: Corporate and Business Advisors"
        width={900}
        height={290}
        className={cn(
          "w-auto object-contain transition-[height] duration-300",
          light
            ? "h-24 max-[560px]:h-[76px]"
            : compact
              ? "h-12 max-[560px]:h-[42px]"
              : "h-[62px] max-[1100px]:h-14 max-[560px]:h-[50px] max-[380px]:h-10",
        )}
      />
    </Link>
  )
}
export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        "mb-[17px] flex items-center gap-2 text-xs font-black tracking-[0.18em] text-brand",
        className,
      )}
    >
      {children}
    </p>
  )
}
/**
 * Site heading colour rule: blue text with the closing part in orange. The orange part is the last
 * sentence when the heading has two ("Your Business. Our Expertise."), otherwise the last two words
 * (last word for short headings). On dark backgrounds the first part is white.
 */
export function TwoTone({ text, light = false }: { text: string; light?: boolean }) {
  const t = text.trim()
  const cut = t.slice(0, -1).lastIndexOf(". ")
  let head: string
  let tail: string
  if (cut > 0) {
    head = t.slice(0, cut + 1)
    tail = t.slice(cut + 2)
  } else {
    const w = t.split(" ")
    const n = w.length > 3 ? 2 : 1
    head = w.slice(0, -n).join(" ")
    tail = w.slice(-n).join(" ")
  }
  return (
    <>
      <span className={light ? "text-white" : "text-brand"}>{head}</span> <span className="inline-block text-sun">{tail}</span>
    </>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
}: {
  eyebrow: string
  title: string
  description?: React.ReactNode
  light?: boolean
}) {
  return (
    <div>
      <Eyebrow className={light ? "text-sun" : undefined}>{eyebrow}</Eyebrow>
      <h2 className={cn("max-w-[680px]", h2Class)}>
        <TwoTone text={title} light={light} />
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 max-w-[570px]",
            subClass,
            light ? "text-white/80" : "text-ink/75",
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}

/** Scroll-reveal props for framer-motion elements. */
export const reveal = (i = 0) => ({
  initial: { opacity: 0, y: -26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, delay: i * 0.1 },
})

/** Decorative dot grid. */
export const dots =
  "bg-[radial-gradient(circle,rgba(2,72,169,.4)_1.6px,transparent_2.2px)] [background-size:16px_16px]"
