"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"
import { ColorIcon } from "@/components/site/ui"
import { useMenuLinks } from "@/components/site/menu-links"

/**
 * "All Services Under One Roof" (client doc 30.11.2026) as a small piece of architecture: a gabled roof
 * with the title, a beam, and six pillars (one per service area) standing on steps. The pillars rise one
 * after another when scrolled into view; the one under the pointer lights up and the others dim.
 */
const TILES: { icon: string; title: string; to: { category?: string; section?: string; href?: string } }[] = [
  { icon: "consulting", title: "Corporate Advisory", to: { category: "Corporate Laws and Secretarial" } },
  { icon: "license", title: "Legal & Regulatory", to: { category: "Legal Support" } },
  { icon: "checklist", title: "Compliance Management", to: { category: "SEBI" } },
  { icon: "rocket", title: "Startup Support", to: { section: "Startup" } },
  { icon: "bank", title: "Fundraising & Capital Structuring", to: { category: "Finance Advisory" } },
  { icon: "network", title: "Outsourcing & Business Support", to: { href: "/#outsourcing" } },
]

export function ServicesRoof({ className }: { className?: string }) {
  const links = useMenuLinks()
  const reduce = useReducedMotion()
  const hrefOf = (t: (typeof TILES)[number]["to"]) =>
    t.href ?? (t.section ? links.section(t.section) : links.category(t.category ?? ""))

  return (
    <div className={cn("relative mx-auto w-full max-w-[1180px]", className)}>
      {/* soft light on the ground behind the building */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-[8%] -bottom-6 h-24 rounded-[50%] bg-brand/15 blur-2xl" />

      {/* roof */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: -40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative mx-[-1.5%]"
      >
        <svg viewBox="0 0 1000 170" preserveAspectRatio="none" className="block h-auto w-full drop-shadow-[0_18px_26px_rgba(2,72,169,.28)]" aria-hidden="true">
          <defs>
            <linearGradient id="roof-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#0b1b4d" />
              <stop offset="0.6" stopColor="#0248A9" />
              <stop offset="1" stopColor="#1a6fe0" />
            </linearGradient>
            <linearGradient id="roof-trim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#FD6902" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ff9a52" />
              <stop offset="1" stopColor="#FD6902" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="0,170 500,6 1000,170" fill="url(#roof-fill)" />
          {/* tiles */}
          {[0, 1, 2, 3].map((i) => (
            <polyline key={i} points={`${60 + i * 52},${170 - i * 0} ${500},${28 + i * 34} ${940 - i * 52},170`} fill="none" stroke="#ffffff" strokeOpacity=".07" strokeWidth="2" />
          ))}
          <polygon points="0,170 500,6 1000,170 1000,158 500,-4 0,158" fill="url(#roof-trim)" opacity=".9" />
        </svg>
        {/* sun at the apex */}
        <motion.span
          aria-hidden="true"
          animate={reduce ? undefined : { scale: [1, 1.18, 1], opacity: [0.9, 1, 0.9] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-2%] left-1/2 size-5 -translate-x-1/2 rounded-full bg-sun shadow-[0_0_0_6px_rgba(253,105,2,.25),0_0_30px_rgba(253,105,2,.7)] max-[560px]:size-3.5"
        />
        <h3 className="absolute inset-x-0 bottom-[10%] text-center text-[clamp(16px,2.3vw,30px)] leading-tight font-extrabold tracking-[-0.02em] text-white max-[560px]:bottom-[8%]">
          All Services Under <span className="text-sun">One Roof</span>
        </h3>
      </motion.div>

      {/* beam */}
      <motion.div
        initial={reduce ? false : { scaleX: 0.6, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="relative -mt-px h-3.5 rounded-sm bg-[linear-gradient(90deg,#0b1b4d,#0248A9_45%,#FD6902)] shadow-[0_8px_16px_rgba(2,72,169,.25)] max-[560px]:h-2.5"
      />

      {/* pillars */}
      <ul className="group/row relative mx-[1.2%] grid grid-cols-6 items-end gap-3 max-[1100px]:grid-cols-3 max-[1100px]:gap-y-5 max-[560px]:grid-cols-2 max-[560px]:gap-2.5 max-[560px]:gap-y-4">
        {TILES.map((t, i) => (
          <motion.li
            key={t.title}
            initial={reduce ? false : { opacity: 0, y: 50, scaleY: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scaleY: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, delay: 0.45 + i * 0.09, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ transformOrigin: "bottom" }}
            className="transition-opacity duration-300 group-hover/row:[&:not(:hover)]:opacity-70"
          >
            <Link
              href={hrefOf(t.to)}
              className="group relative flex h-full min-h-[190px] flex-col items-center overflow-hidden rounded-b-md border-x border-b border-[#d6e4fb] bg-[repeating-linear-gradient(90deg,#ffffff_0_14px,#f1f6ff_14px_18px)] px-3 pt-0 pb-5 text-center shadow-[0_14px_28px_rgba(2,72,169,.1)] transition duration-300 hover:-translate-y-2 hover:border-brand hover:shadow-[0_26px_44px_rgba(2,72,169,.28)] max-[560px]:min-h-[160px] motion-reduce:transition-none"
            >
              {/* capital */}
              <span aria-hidden="true" className="mb-4 block h-2.5 w-[108%] rounded-b-sm bg-[linear-gradient(90deg,#cfe0fb,#eaf3ff,#cfe0fb)] ring-1 ring-[#d6e4fb] max-[560px]:mb-3" />
              {/* lights up on hover */}
              <span aria-hidden="true" className="absolute inset-0 -z-0 bg-[linear-gradient(180deg,#0248A9,#0b1b4d)] opacity-0 transition duration-300 group-hover:opacity-100" />
              <span
                className={cn(
                  "relative grid size-14 place-items-center rounded-full ring-4 ring-white transition duration-300 group-hover:scale-110 group-hover:rotate-[6deg] max-[560px]:size-12",
                  i % 2
                    ? "bg-[linear-gradient(135deg,#ff9a52,#FD6902)] shadow-[0_8px_18px_rgba(253,105,2,.35)]"
                    : "bg-[linear-gradient(135deg,#1a6fe0,#0248A9)] shadow-[0_8px_18px_rgba(2,72,169,.35)]",
                )}
              >
                <ColorIcon name={t.icon} size={28} tone="white" />
              </span>
              <b className="relative mt-3 text-[14px] leading-snug font-extrabold text-ink transition-colors group-hover:text-white max-[560px]:text-[13px]">
                {t.title}
              </b>
              <span className="relative mt-auto inline-flex items-center gap-1 pt-3 text-[12px] font-bold text-sun transition duration-300 min-[1101px]:translate-y-2 min-[1101px]:opacity-0 min-[1101px]:group-hover:translate-y-0 min-[1101px]:group-hover:opacity-100">
                Explore <ArrowRight size={13} />
              </span>
            </Link>
          </motion.li>
        ))}
      </ul>

      {/* steps */}
      <motion.div
        initial={reduce ? false : { opacity: 0, scaleX: 0.7 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 1 }}
        className="relative mt-0"
      >
        <div className="mx-auto h-2.5 w-[98%] bg-[linear-gradient(90deg,#cfe0fb,#eaf3ff,#cfe0fb)] ring-1 ring-[#d6e4fb]" />
        <div className="mx-auto h-2.5 w-[104%] -translate-x-[2%] rounded-b-sm bg-[linear-gradient(90deg,#b9d1f7,#dbe9ff,#b9d1f7)] ring-1 ring-[#c4d8f6]" />
      </motion.div>
    </div>
  )
}
