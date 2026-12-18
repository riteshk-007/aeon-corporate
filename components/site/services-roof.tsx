"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"
import { ColorIcon } from "@/components/site/ui"
import { useMenuLinks } from "@/components/site/menu-links"

/**
 * "All Services Under One Roof" (client doc 30.11.2026), built in code instead of the client's
 * screenshot image: six service tiles with brand-coloured icons whose beams meet at the Aeon hub.
 */
const TILES: { icon: string; title: string; to: { category?: string; section?: string; href?: string } }[] = [
  { icon: "consulting", title: "Corporate Advisory", to: { category: "Corporate Laws and Secretarial" } },
  { icon: "license", title: "Legal & Regulatory", to: { category: "Legal Support" } },
  { icon: "checklist", title: "Compliance Management", to: { category: "SEBI" } },
  { icon: "rocket", title: "Startup Support", to: { section: "Startup" } },
  { icon: "bank", title: "Fundraising & Capital Structuring", to: { category: "Finance Advisory" } },
  { icon: "network", title: "Outsourcing & Business Support", to: { href: "/#outsourcing" } },
]

/** Six beams run from the tiles into one Aeon hub, with an optional headline under it. */
function RoofHub({ headline }: { headline: boolean }) {
  const reduced = useReducedMotion()
  return (
    <motion.div initial="off" whileInView="on" viewport={{ once: true, amount: 0.3 }} className="relative flex flex-col items-center">
      <svg aria-hidden="true" viewBox="0 0 1200 130" preserveAspectRatio="none" className="h-32 w-full max-[1100px]:hidden">
        {TILES.map((t, i) => {
          const x = 100 + i * 200
          const d = `M${x} 2 C ${x} 80, 600 45, 600 130`
          const color = i % 2 ? "#FD6902" : "#0248A9"
          return (
            <g key={t.title} fill="none" strokeLinecap="round">
              <motion.path
                d={d}
                stroke={color}
                strokeOpacity={0.2}
                strokeWidth={2}
                variants={{ off: { pathLength: 0 }, on: { pathLength: 1 } }}
                transition={{ duration: 0.8, delay: i * 0.05 }}
              />
              {!reduced && (
                <motion.path
                  d={d}
                  pathLength={1}
                  stroke={color}
                  strokeWidth={3.5}
                  strokeDasharray="0.16 2"
                  initial={{ strokeDashoffset: 0.16 }}
                  animate={{ strokeDashoffset: -1 }}
                  transition={{ duration: 1.8, delay: 0.8 + (i % 3) * 0.45, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut" }}
                />
              )}
              <circle cx={x} cy={3} r={4} fill={color} />
            </g>
          )
        })}
      </svg>

      <motion.span
        variants={{ off: { opacity: 0, scale: 0.6 }, on: { opacity: 1, scale: 1 } }}
        transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.5 }}
        className="relative grid size-20 place-items-center rounded-full bg-white shadow-[0_0_0_8px_rgba(255,255,255,.6),0_18px_40px_rgba(2,72,169,.25)] max-[1100px]:mt-8 max-[560px]:size-16"
      >
        {!reduced && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full border-2 border-sun/50 [animation-duration:2.4s]" />}
        <Image src="/brand/aeon-bullet.png" alt="" width={48} height={48} className="size-12 max-[560px]:size-10" />
      </motion.span>

      {headline && (
        <motion.p
          variants={{ off: { opacity: 0, y: 16 }, on: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="mt-6 rounded-full border border-white bg-white/75 px-10 py-4 text-center text-[clamp(20px,2.9vw,36px)] leading-tight font-extrabold tracking-[-0.03em] text-ink shadow-[0_20px_45px_rgba(11,27,77,.12)] backdrop-blur max-[560px]:mt-4 max-[560px]:rounded-2xl max-[560px]:px-5 max-[560px]:py-3"
        >
          All Services Under{" "}
          <span className="relative whitespace-nowrap text-sun">
            One Roof
            <svg aria-hidden="true" viewBox="0 0 100 16" preserveAspectRatio="none" className="absolute -top-2 left-0 h-2.5 w-full">
              <path d="M2 14 L50 3 L98 14" fill="none" stroke="#0248A9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </span>
        </motion.p>
      )}
    </motion.div>
  )
}

/** The six services as a hexagon around the Aeon hub, for the About hero. */
export function ServicesHex() {
  const links = useMenuLinks()
  const reduced = useReducedMotion()
  const hrefOf = (t: (typeof TILES)[number]["to"]) =>
    t.href ?? (t.section ? links.section(t.section) : links.category(t.category ?? ""))
  const R = 38
  const pts = TILES.map((_, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180
    return { x: 50 + R * Math.cos(a), y: 50 + R * Math.sin(a) }
  })
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <div className="relative aspect-square w-full">
        <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <motion.polygon
            points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="rgba(255,255,255,.35)"
            stroke="#0248A9"
            strokeOpacity={0.35}
            strokeWidth={0.5}
            strokeLinejoin="round"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4 }}
          />
          {pts.map((p, i) => (
            <line key={i} x1={50} y1={50} x2={p.x} y2={p.y} stroke={i % 2 ? "#FD6902" : "#0248A9"} strokeOpacity={0.35} strokeWidth={0.4} strokeDasharray="1.2 1.2" />
          ))}
        </svg>
        <span className="absolute top-1/2 left-1/2 grid size-[19%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_0_0_6px_rgba(255,255,255,.6),0_16px_36px_rgba(2,72,169,.25)]">
          {!reduced && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full border-2 border-sun/50 [animation-duration:2.4s]" />}
          <Image src="/brand/aeon-bullet.png" alt="Aeon" width={56} height={56} className="size-[62%]" />
        </span>
        {TILES.map((t, i) => (
          <motion.div
            key={t.title}
            initial={reduced ? false : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.25 + i * 0.09 }}
            style={{ left: `${pts[i].x}%`, top: `${pts[i].y}%` }}
            className="absolute w-[27%] -translate-x-1/2 -translate-y-1/2"
          >
            <Link
              href={hrefOf(t.to)}
              className="group flex flex-col items-center gap-1.5 rounded-xl border border-[#d6e4fb] bg-white/95 px-2 py-3 text-center shadow-[0_12px_28px_rgba(2,72,169,.14)] transition duration-300 hover:-translate-y-1 hover:border-brand/40 motion-reduce:transition-none"
            >
              <span className={cn("grid size-10 place-items-center rounded-full", i % 2 ? "bg-[linear-gradient(135deg,#ff9a52,#FD6902)]" : "bg-[linear-gradient(135deg,#1a6fe0,#0248A9)]")}>
                <ColorIcon name={t.icon} size={22} tone="white" />
              </span>
              <b className="text-[12px] leading-tight font-extrabold text-ink group-hover:text-brand">{t.title}</b>
            </Link>
          </motion.div>
        ))}
      </div>
      <p className="mx-auto mt-3 w-fit rounded-full bg-white/80 px-6 py-2.5 text-[clamp(16px,1.8vw,22px)] font-extrabold tracking-[-0.02em] text-ink shadow-[0_14px_30px_rgba(11,27,77,.12)]">
        All Services Under <span className="text-sun">One Roof</span>
      </p>
    </div>
  )
}

export function ServicesRoof({ className, headline = true }: { className?: string; headline?: boolean }) {
  const links = useMenuLinks()
  const hrefOf = (t: (typeof TILES)[number]["to"]) =>
    t.href ?? (t.section ? links.section(t.section) : links.category(t.category ?? ""))

  return (
    <div className={cn("w-full", className)}>
      <ul className="grid grid-cols-6 gap-3 max-[1100px]:grid-cols-3 max-[560px]:grid-cols-2 max-[560px]:gap-2.5">
        {TILES.map((t, i) => (
          <li key={t.title}>
            <Link
              href={hrefOf(t.to)}
              className="group flex h-full flex-col items-center gap-3 rounded-xl border border-[#d6e4fb] bg-[linear-gradient(180deg,#ffffff,#eef5ff)] px-3 py-5 text-center shadow-[0_10px_24px_rgba(2,72,169,.08)] transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_18px_36px_rgba(2,72,169,.16)] max-[560px]:py-4 motion-reduce:transition-none"
            >
              <span
                className={cn(
                  "grid size-14 place-items-center rounded-full ring-4 ring-white transition group-hover:scale-105 max-[560px]:size-12",
                  i % 2
                    ? "bg-[linear-gradient(135deg,#ff9a52,#FD6902)] shadow-[0_8px_18px_rgba(253,105,2,.35)]"
                    : "bg-[linear-gradient(135deg,#1a6fe0,#0248A9)] shadow-[0_8px_18px_rgba(2,72,169,.35)]",
                )}
              >
                <ColorIcon name={t.icon} size={28} tone="white" />
              </span>
              <b className="text-[14px] leading-snug font-extrabold text-ink group-hover:text-brand max-[560px]:text-[13px]">
                {t.title}
              </b>
            </Link>
          </li>
        ))}
      </ul>
      <RoofHub headline={headline} />
    </div>
  )
}
