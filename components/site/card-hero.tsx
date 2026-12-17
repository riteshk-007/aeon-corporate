import Image from "next/image"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { Eyebrow, wrap } from "@/components/site/ui"
import { cn } from "@/lib/utils"

/**
 * Rounded blue "card" header used by Aeon Insights and Partner With Us: breadcrumb, eyebrow, title and text
 * on the left, an illustration on a white ground on the right.
 */
export function CardHero({
  crumbs,
  eyebrow,
  title,
  text,
  image,
  alt = "",
  actions,
  chips,
  full = false,
  blend = false,
  children,
}: {
  crumbs: { label: string; href?: string }[]
  eyebrow: string
  title: React.ReactNode
  text: string
  image: string
  alt?: string
  actions?: React.ReactNode
  chips?: string[]
  /** Edge to edge: the blue band runs under the menu and across the whole screen, with no margin or rounded corners. */
  full?: boolean
  /** The picture has a white ground (no cut-out): multiply it into the blue so no box shows. */
  blend?: boolean
  children?: React.ReactNode
}) {
  return (
    <header
      className={cn(
        "bg-[linear-gradient(135deg,#eaf3ff,#cfe5ff_60%,#dcebff)]",
        full
          ? "relative pt-[124px] pb-10 max-[1024px]:pt-[108px] max-[560px]:pt-[92px] max-[560px]:pb-8 min-[1025px]:pt-[156px]"
          : "grid grid-cols-[1.4fr_1fr] items-center gap-8 rounded-xl px-12 py-7 max-[900px]:grid-cols-1 max-[900px]:px-6",
      )}
    >
      <div className={full ? cn(wrap, "grid grid-cols-[1fr_1fr] items-center gap-8 max-[900px]:grid-cols-1") : "contents"}>
      <div>
        <nav aria-label="Breadcrumb" className="mb-4 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-[13px] font-semibold text-mute">
          <Link href="/" className="hover:text-brand">Home</Link>
          {crumbs.map((c, i) => (
            <span key={c.label} className="inline-flex items-center gap-1.5">
              <ChevronRight size={14} className="text-brand/50" />
              {c.href && i < crumbs.length - 1 ? (
                <Link href={c.href} className="hover:text-brand">{c.label}</Link>
              ) : (
                <span className="text-brand" aria-current="page">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="text-[clamp(28px,3.4vw,42px)] leading-[1.1] font-extrabold tracking-[-0.04em] text-brand">{title}</h1>
        <p className="mt-3 max-w-[560px] text-[15px] leading-[1.7] text-ink/75">{text}</p>
        {actions && <div className="mt-5 flex flex-wrap items-center gap-3">{actions}</div>}
        {chips && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {chips.map((c) => <li key={c} className="rounded-full bg-white/80 px-3 py-1 text-[12.5px] font-bold text-brand">{c}</li>)}
          </ul>
        )}
        {children}
      </div>
      <Image
        src={image}
        alt={alt}
        width={1200}
        height={900}
        priority
        sizes="(max-width: 900px) 90vw, 560px"
        className={cn("mx-auto h-auto w-full object-contain max-[900px]:max-w-[340px]", full ? "max-w-[560px]" : "max-w-[420px]", blend && "mix-blend-multiply")}
      />
      </div>
    </header>
  )
}
