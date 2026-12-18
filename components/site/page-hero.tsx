"use client"

import Image from "next/image"
import Link from "next/link"
import { useRef } from "react"
import { MotionConfig, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion"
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
  /** Text starts at the top instead of centring on a tall visual, and the whole hero is kept to one screen. */
  fitScreen?: boolean
  /** smaller heading, for a long title that should stay on two lines */
  compactTitle?: boolean
  description: React.ReactNode
  actions?: React.ReactNode
  chips?: string[]
  /** Replaces the picture with any content (e.g. a diagram). */
  visual?: React.ReactNode
  image?: {
    src: string
    alt: string
    width: number
    height: number
    position?: string
    /** A real photograph: shown cropped inside a rounded frame instead of as a cut-out. */
    photo?: boolean
    /** An illustration on a white background: it is multiplied into the sky gradient so no box shows. */
    blend?: boolean
    /** A detailed picture with its own labels: shown big in a frame, with nothing floating over it. */
    large?: boolean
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
export function PageHero({ crumbs, eyebrow, title, fitScreen, compactTitle, description, actions, chips, image, visual, note, icons = ["network", "expert", "approved"], below }: PageHeroProps) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const parallax = useTransform(scrollYProgress, [0, 1], [0, 70])
  // Soft pointer parallax: the picture and its floating chips drift a little in opposite directions.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const imgX = useTransform(sx, (v) => v * 14)
  const imgY = useTransform(sy, (v) => v * 10)
  const chipX = useTransform(sx, (v) => v * -22)
  const chipY = useTransform(sy, (v) => v * -16)

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={ref}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          mx.set((e.clientX - r.left) / r.width - 0.5)
          my.set((e.clientY - r.top) / r.height - 0.5)
        }}
        className={cn("relative isolate overflow-hidden bg-[linear-gradient(180deg,#8fbcf6_0%,#c9dffc_46%,#f6efe0_100%)] pt-[120px] pb-16 min-[1025px]:pt-[132px] min-[1025px]:pb-10 max-[1024px]:pt-[104px] max-[560px]:pt-[92px] max-[560px]:pb-10", fitScreen && "min-[1025px]:pb-5 max-[1024px]:pb-6 max-[560px]:pb-6")}
      >
        {/* decoration */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(2,72,169,.18)_1.4px,transparent_2px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_50%_80%_at_85%_45%,black,transparent_75%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-16 size-80 rounded-full border border-brand/15" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 size-[460px] rounded-full bg-sun/35 blur-[120px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-[6%] size-[420px] rounded-full bg-white/70 blur-[110px]" />
        {/* slowly turning rings behind the picture */}
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 80, ease: "linear", repeat: Infinity }}
          className="pointer-events-none absolute top-1/2 right-[-6%] hidden size-[640px] -translate-y-1/2 rounded-full border border-dashed border-brand/20 min-[1025px]:block"
        />
        <motion.div
          aria-hidden="true"
          animate={{ rotate: -360 }}
          transition={{ duration: 120, ease: "linear", repeat: Infinity }}
          className="pointer-events-none absolute top-1/2 right-[2%] hidden size-[480px] -translate-y-1/2 rounded-full border border-sun/25 min-[1025px]:block"
        />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,#0248A9,#00b4ff,#FD6902)]" />

        <div className={cn(wrap, "relative z-[1]")}>
          <div className={cn("grid items-center gap-10 max-[1024px]:grid-cols-1 max-[1024px]:gap-8", fitScreen && "min-[1025px]:items-start max-[1024px]:gap-4", image?.large ? "grid-cols-[0.74fr_1.26fr]" : "grid-cols-[0.92fr_1.08fr]")}>
            <div className={cn("max-[1024px]:text-center", fitScreen && "min-[1025px]:pt-3 max-[560px]:[&_nav]:mb-3 max-[560px]:[&_p]:mt-2")}>
              <motion.nav
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                aria-label="Breadcrumb"
                className="mb-5 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-[13px] font-semibold text-mute shadow-[0_6px_18px_rgba(11,27,77,.08)] backdrop-blur"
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
              </motion.nav>

              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08 }}>
                <Eyebrow className="max-[1024px]:justify-center">{eyebrow}</Eyebrow>
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 34, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.7, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
                className={cn("max-w-[640px] text-[clamp(32px,min(4.6vw,7.4svh),60px)] leading-[1.04] font-extrabold tracking-[-0.04em] text-brand max-[1024px]:mx-auto", compactTitle && "lg:text-[clamp(26px,3.1vw,42px)]")}
              >
                {title}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-5 max-w-[560px] text-[17px] leading-[1.7] text-ink/75 max-[1024px]:mx-auto max-[560px]:text-[15.5px]"
              >
                {description}
              </motion.p>
              {actions && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="mt-7 flex flex-wrap gap-3 max-[1024px]:justify-center">
                  {actions}
                </motion.div>
              )}
              {chips && (
                <ul className="mt-7 flex flex-wrap gap-2 max-[1024px]:justify-center">
                  {chips.map((chip, i) => (
                    <motion.li
                      key={chip}
                      initial={{ opacity: 0, scale: 0.85, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.55 + i * 0.07 }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3.5 py-1.5 text-[12.5px] font-bold text-brand shadow-[0_6px_16px_rgba(2,72,169,.1)] backdrop-blur"
                    >
                      <Check size={13} className="text-sun" strokeWidth={3} />
                      {chip}
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>

            {visual ? (
              <div className="relative mx-auto w-full max-w-[560px] min-[1025px]:mr-0 min-[1025px]:ml-auto">{visual}</div>
            ) : image && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, x: 30 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
              style={{ y: parallax }}
              className={cn("relative mx-auto w-full", image.blend || image.large ? "max-w-[720px] max-[1024px]:max-w-[560px] min-[1025px]:mr-0 min-[1025px]:ml-auto min-[1025px]:w-[min(100%,max(380px,calc((100svh-240px)*1.3333)))]" : "max-w-[560px] max-[1024px]:max-w-[480px]")}
            >
              <motion.div style={{ x: imgX, y: imgY }} className="relative">
                {image.blend ? (
                  /* illustration with a transparent background: it sits straight on the sky gradient, no frame */
                  <div className="relative aspect-[4/3]">
                    <Image
                      src={image.src}
                      alt={image.alt}
                      width={image.width}
                      height={image.height}
                      priority
                      sizes="(max-width: 1024px) 100vw, 700px"
                      className="size-full object-contain drop-shadow-[0_22px_28px_rgba(11,27,77,.14)]"
                    />
                  </div>
                ) : (
                  <div
                    className={cn(
                      "relative aspect-[4/3]",
                      (image.photo || image.large) && "overflow-hidden rounded-2xl border-[6px] border-white bg-white shadow-[0_30px_70px_rgba(11,27,77,.22)]",
                    )}
                  >
                    <Image
                      src={image.src}
                      alt={image.alt}
                      width={image.width}
                      height={image.height}
                      priority
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className={cn(
                        "size-full",
                        image.photo || image.large ? cn("object-cover", image.position) : "animate-float-slow object-contain drop-shadow-[0_24px_30px_rgba(11,27,77,.18)] motion-reduce:animate-none",
                      )}
                    />
                  </div>
                )}
              </motion.div>

              <motion.div style={{ x: chipX, y: chipY }} className="pointer-events-none absolute inset-0">
                {!image.large && icons.map((name, i) => (
                  <span
                    key={name + i}
                    aria-hidden="true"
                    style={{ animationDelay: `${-i * 2}s` }}
                    className={cn(
                      "absolute grid size-[64px] animate-float place-items-center rounded-2xl bg-white/95 shadow-[0_16px_34px_rgba(11,27,77,.18)] ring-1 ring-[#e3ecfb] backdrop-blur motion-reduce:animate-none max-[560px]:size-12",
                      iconSpots[i],
                    )}
                  >
                    <ColorIcon name={name} size={36} className="max-[560px]:size-7" />
                  </span>
                ))}

                {note && (
                  <div className="absolute bottom-6 -left-4 flex animate-float items-center gap-2.5 rounded-xl bg-white/95 px-4 py-3 shadow-[0_18px_36px_rgba(11,27,77,.2)] backdrop-blur motion-reduce:animate-none max-[560px]:bottom-4 max-[560px]:-left-1">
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
            </motion.div>
            )}
          </div>
          {below && <div className="relative mt-12 max-[560px]:mt-9">{below}</div>}
        </div>
      </section>
    </MotionConfig>
  )
}
