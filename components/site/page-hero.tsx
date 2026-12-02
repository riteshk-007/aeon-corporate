"use client"

import Image from "next/image"
import Link from "next/link"
import { MotionConfig, motion } from "framer-motion"
import { ChevronRight, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { ColorIcon, Eyebrow, wrap } from "@/components/site/ui"

/** Orange highlight for the key words of a hero title (same as the home hero). */
export function Highlight({ children }: { children: React.ReactNode }) {
  return <span className="text-sun">{children}</span>
}

type PageHeroProps = {
  /** Trail after "Home", e.g. [{ label: "Careers" }] */
  crumbs: { label: string; href?: string }[]
  eyebrow: string
  title: React.ReactNode
  description: string
  actions?: React.ReactNode
  chips?: string[]
  image: {
    src: string
    alt: string
    width: number
    height: number
    position?: string
    /** A real photograph: shown cropped inside a rounded frame instead of as a cut-out. */
    photo?: boolean
  }
  /** Small floating confirmation card on the picture. */
  note?: { title: string; sub: string }
  /** Up to three icon names (public/icons/line) that float around the picture. */
  icons?: [string, string, string]
  /** Full-width content under the text and picture (e.g. a banner). */
  below?: React.ReactNode
}

const iconSpots = [
  "-top-5 -left-5 max-[560px]:-top-3 max-[560px]:-left-2",
  "top-[40%] -right-5 max-[1100px]:-right-3 max-[560px]:hidden",
  "-bottom-5 right-[18%] max-[560px]:-bottom-4 max-[560px]:right-4",
]

/**
 * Full-width hero for all inner pages (About, Partner, Careers, Reviews, Work, Contact, Insights, Media):
 * an edge-to-edge sky gradient like the home hero, text on the left, picture on the right, with an
 * orange-to-blue accent line at the bottom.
 */
export function PageHero({ crumbs, eyebrow, title, description, actions, chips, image, note, icons = ["network", "expert", "approved"], below }: PageHeroProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#9fc8fb_0%,#d3e6fd_48%,#f6efe0_100%)] pt-[120px] pb-14 min-[1025px]:pt-[156px] max-[1024px]:pt-[104px] max-[560px]:pt-[92px] max-[560px]:pb-10">
        {/* decoration */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(2,72,169,.18)_1.4px,transparent_2px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_50%_80%_at_85%_45%,black,transparent_75%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-16 size-80 rounded-full border border-brand/15" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 size-[460px] rounded-full bg-sun/35 blur-[120px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-[6%] size-[420px] rounded-full bg-white/70 blur-[110px]" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,#0248A9,#00b4ff,#FD6902)]" />

        <div className={cn(wrap, "relative")}>
          <div className="grid grid-cols-[1.05fr_0.95fr] items-center gap-14 max-[900px]:grid-cols-1 max-[900px]:gap-10">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="max-[900px]:text-center">
              <nav
                aria-label="Breadcrumb"
                className="mb-6 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-[13px] font-semibold text-mute shadow-[0_6px_18px_rgba(11,27,77,.08)] backdrop-blur"
              >
                <Link href="/" className="hover:text-brand">Home</Link>
                {crumbs.map((crumb, i) => (
                  <span key={crumb.label} className="flex items-center gap-1.5">
                    <ChevronRight size={14} className="text-brand/50" />
                    {crumb.href && i < crumbs.length - 1 ? (
                      <Link href={crumb.href} className="hover:text-brand">{crumb.label}</Link>
                    ) : (
                      <span className="text-brand" aria-current="page">{crumb.label}</span>
                    )}
                  </span>
                ))}
              </nav>

              <Eyebrow className="max-[900px]:justify-center">{eyebrow}</Eyebrow>
              <h1 className="max-w-[640px] text-[clamp(36px,4.6vw,60px)] leading-[1.04] font-extrabold tracking-[-0.04em] text-brand max-[900px]:mx-auto">
                {title}
              </h1>
              <p className="mt-5 max-w-[560px] text-[17px] leading-[1.7] text-ink/75 max-[900px]:mx-auto max-[560px]:text-[15.5px]">
                {description}
              </p>
              {actions && <div className="mt-7 flex flex-wrap gap-3 max-[900px]:justify-center">{actions}</div>}
              {chips && (
                <ul className="mt-7 flex flex-wrap gap-2 max-[900px]:justify-center">
                  {chips.map((chip) => (
                    <li key={chip} className="rounded-full border border-brand/15 bg-white/90 px-3.5 py-1.5 text-[12.5px] font-bold text-brand shadow-[0_4px_12px_rgba(2,72,169,.08)]">
                      {chip}
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="relative mx-auto w-full max-w-[560px] max-[900px]:max-w-[480px]"
            >
              <div
                className={cn(
                  "relative aspect-[4/3]",
                  image.photo && "overflow-hidden rounded-2xl border-[6px] border-white bg-white shadow-[0_30px_70px_rgba(11,27,77,.22)]",
                )}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  priority
                  sizes="(max-width: 900px) 100vw, 560px"
                  className={cn(
                    "size-full",
                    image.photo
                      ? cn("object-cover", image.position)
                      : "animate-float-slow object-contain drop-shadow-[0_24px_30px_rgba(11,27,77,.18)] motion-reduce:animate-none",
                  )}
                />
              </div>

              {icons.map((name, i) => (
                <span
                  key={name + i}
                  aria-hidden="true"
                  style={{ animationDelay: `${-i * 2}s` }}
                  className={cn(
                    "absolute grid size-[64px] animate-float place-items-center rounded-2xl bg-white shadow-[0_16px_34px_rgba(11,27,77,.18)] ring-1 ring-[#e3ecfb] motion-reduce:animate-none max-[560px]:size-12",
                    iconSpots[i],
                  )}
                >
                  <ColorIcon name={name} size={36} className="max-[560px]:size-7" />
                </span>
              ))}

              {note && (
                <div className="absolute bottom-6 -left-4 flex animate-float items-center gap-2.5 rounded-xl bg-white px-4 py-3 shadow-[0_18px_36px_rgba(11,27,77,.2)] motion-reduce:animate-none max-[560px]:bottom-4 max-[560px]:-left-1">
                  <span className="grid size-8 place-items-center rounded-full bg-brand text-white">
                    <Check size={16} />
                  </span>
                  <span className="text-left text-xs leading-tight font-bold">
                    {note.title}
                    <small className="block text-[11px] font-medium text-mute">{note.sub}</small>
                  </span>
                </div>
              )}
            </motion.div>
          </div>
          {below && <div className="relative mt-12 max-[560px]:mt-9">{below}</div>}
        </div>
      </section>
    </MotionConfig>
  )
}
