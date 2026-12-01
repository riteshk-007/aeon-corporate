"use client"

import { useRef } from "react"
import Link from "next/link"
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion"
import { Phone } from "lucide-react"
import { cn } from "@/lib/utils"
import { ColorIcon } from "@/components/site/ui"
import { GET_IN_TOUCH } from "@/lib/site-data"

/**
 * The client's 7-step working process (About Us), in the style of their artwork: a winding road with
 * colourful step bubbles alternating above and below it. Built in code with our content and colours.
 */
const STEPS = [
  { icon: "checklist", title: "Fill Enquiry Form", text: "You submit details online", from: "#22c1c3", to: "#0ea5e9" },
  { icon: "phone", title: "Representative Contact", text: "Aeon connects via Phone or E-mail", from: "#3b82f6", to: "#0248A9" },
  { icon: "idea", title: "Understand Requirements", text: "Detailed assessment of needs", from: "#6366f1", to: "#4338ca" },
  { icon: "tax", title: "Pricing & Estimates", text: "Receive tailored cost calculations", from: "#22c55e", to: "#0f9d58" },
  { icon: "approved", title: "Agreement & Sign-off", text: "SLA defined, mutually agreed, & e-signed", from: "#14b8a6", to: "#0d9488" },
  { icon: "rocket", title: "Assignment Initiation", text: "Your assignment is kicked off", from: "#a855f7", to: "#7c3aed" },
  { icon: "target", title: "Execution & Delivery", text: "Project completion and successful delivery", from: "#ff9a52", to: "#FD6902" },
]

/* Winding road through 7 points: x spread evenly, y alternating high/low (viewBox 1400 x 300). */
const PTS = STEPS.map((_, i) => ({ x: 100 + i * 200, y: i % 2 ? 210 : 90 }))
const ROAD = PTS.reduce((d, p, i) => {
  if (i === 0) return `M 0 150 C 40 150, 60 ${p.y}, ${p.x} ${p.y}`
  const q = PTS[i - 1]
  const mx = (q.x + p.x) / 2
  return `${d} C ${mx} ${q.y}, ${mx} ${p.y}, ${p.x} ${p.y}`
}, "") + ` C 1340 ${PTS[6].y}, 1360 150, 1400 150`

function Bubble({ s, i, size = "lg" }: { s: (typeof STEPS)[number]; i: number; size?: "lg" | "sm" }) {
  return (
    <span className="relative inline-grid shrink-0 place-items-center">
      <span
        className={cn(
          "grid place-items-center rounded-full ring-[6px] ring-white shadow-[0_14px_30px_rgba(11,27,77,.22)] transition duration-300 group-hover:scale-110 motion-reduce:transition-none",
          size === "lg" ? "size-[84px]" : "size-14",
        )}
        style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }}
      >
        <ColorIcon name={s.icon} size={size === "lg" ? 38 : 26} tone="white" />
      </span>
      <span
        className={cn("absolute grid place-items-center rounded-full bg-white font-black shadow-[0_4px_10px_rgba(11,27,77,.2)]", size === "lg" ? "-top-1 -right-1 size-8 text-[14px]" : "-top-1.5 -right-1.5 size-6 text-[11px]")}
        style={{ color: s.to }}
      >
        {i + 1}
      </span>
    </span>
  )
}

export function ProcessFlow() {
  const reduced = useReducedMotion()
  // The animation plays every time the section comes into view (not just once).
  const inView = { once: false, amount: 0.35 } as const
  const mobileRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: mobileRef, offset: ["start 80%", "end 60%"] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <div className="relative mt-10 overflow-hidden rounded-3xl border border-line bg-[linear-gradient(180deg,#ffffff,#f4f8ff)] p-8 shadow-[0_24px_60px_rgba(11,27,77,.09)] max-[1100px]:p-6 max-[560px]:p-5">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(2,72,169,.08)_1.2px,transparent_1.8px)] [background-size:22px_22px]" />

      {/* Desktop: winding road */}
      <motion.div className="relative max-[1100px]:hidden" initial="off" whileInView="on" viewport={inView}>
        <div className="relative h-[520px]">
          <svg viewBox="0 0 1400 300" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 top-[110px] h-[300px] w-full">
            <defs>
              <linearGradient id="roadGrad" x1="0" x2="1">
                <stop offset="0%" stopColor="#22c1c3" />
                <stop offset="35%" stopColor="#3b82f6" />
                <stop offset="60%" stopColor="#22c55e" />
                <stop offset="80%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#FD6902" />
              </linearGradient>
            </defs>
            <path d={ROAD} fill="none" stroke="#e6eefb" strokeWidth="30" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <motion.path
              d={ROAD}
              fill="none"
              stroke="url(#roadGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              variants={{ off: { pathLength: reduced ? 1 : 0 }, on: { pathLength: 1 } }}
              transition={{ duration: 2.2, ease: "easeInOut" }}
            />
            <path d={ROAD} fill="none" stroke="#ffffff" strokeWidth="2" strokeDasharray="10 14" vectorEffect="non-scaling-stroke" opacity=".9" />
          </svg>

          <ol className="absolute inset-0">
            {STEPS.map((s, i) => {
              const up = i % 2 === 0
              const left = `${(PTS[i].x / 1400) * 100}%`
              return (
                <motion.li
                  key={s.title}
                  className="group absolute flex w-[170px] -translate-x-1/2 flex-col items-center text-center"
                  // Anchored so each dot sits exactly on the road: up-steps by their bottom (road y 200),
                  // down-steps by their top (road y 320), whatever the title length.
                  style={up ? { left, bottom: 520 - 208 } : { left, top: 220 }}
                  variants={{ off: reduced ? {} : { opacity: 0, y: up ? -24 : 24, scale: 0.9 }, on: { opacity: 1, y: 0, scale: 1 } }}
                  transition={{ duration: 0.5, delay: reduced ? 0 : 0.25 + i * 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  {up ? (
                    <>
                      <b className="text-[14.5px] leading-tight font-extrabold tracking-[.01em] uppercase" style={{ color: s.to }}>{s.title}</b>
                      <span className="mt-1 mb-3 text-[12.5px] leading-snug text-mute">{s.text}</span>
                      <Bubble s={s} i={i} />
                      <span aria-hidden="true" className="h-6 w-[3px] rounded-full" style={{ background: s.to }} />
                      <span aria-hidden="true" className="size-4 rounded-full border-4 border-white" style={{ background: s.to, boxShadow: `0 0 0 3px ${s.to}33` }} />
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true" className="mt-[92px] size-4 rounded-full border-4 border-white" style={{ background: s.to, boxShadow: `0 0 0 3px ${s.to}33` }} />
                      <span aria-hidden="true" className="h-6 w-[3px] rounded-full" style={{ background: s.to }} />
                      <Bubble s={s} i={i} />
                      <b className="mt-3 text-[14.5px] leading-tight font-extrabold tracking-[.01em] uppercase" style={{ color: s.to }}>{s.title}</b>
                      <span className="mt-1 text-[12.5px] leading-snug text-mute">{s.text}</span>
                    </>
                  )}
                </motion.li>
              )
            })}
          </ol>
        </div>
      </motion.div>

      {/* Tablet + phone: vertical road that fills as you scroll */}
      <ol ref={mobileRef} className="relative hidden flex-col gap-4 max-[1100px]:flex">
        <span aria-hidden="true" className="absolute top-2 bottom-2 left-7 w-1.5 rounded-full bg-[#e6eefb] max-[560px]:left-[26px]" />
        <motion.span
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-7 w-1.5 origin-top rounded-full bg-[linear-gradient(180deg,#22c1c3,#3b82f6,#22c55e,#a855f7,#FD6902)] max-[560px]:left-[26px]"
          style={{ scaleY: reduced ? 1 : fill }}
        />
        {STEPS.map((s, i) => (
          <motion.li
            key={s.title}
            className="group relative flex items-center gap-4"
            initial={reduced ? false : { opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Bubble s={s} i={i} size="sm" />
            <div
              className="min-w-0 flex-1 rounded-2xl border bg-white p-4 shadow-[0_10px_24px_rgba(11,27,77,.06)] max-[560px]:p-3.5"
              style={{ borderColor: `${s.to}33` }}
            >
              <span className="text-[11px] font-black tracking-[.18em]" style={{ color: s.to }}>STEP {String(i + 1).padStart(2, "0")}</span>
              <b className="mt-0.5 block text-[16px] leading-snug font-extrabold text-ink">{s.title}</b>
              <span className="mt-0.5 block text-[13.5px] leading-snug text-mute">{s.text}</span>
            </div>
          </motion.li>
        ))}
      </ol>

      <div className="relative mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 border-t border-line pt-6 text-center text-[15.5px] text-ink/80 max-[1100px]:mt-8">
        <span>While there is a process flow, however we are just a call away from you.</span>
        <Link
          href={GET_IN_TOUCH}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[14px] font-extrabold text-white shadow-[0_10px_23px_rgba(2,72,169,.22)] transition hover:-translate-y-0.5 hover:bg-[#01398a]"
        >
          TALK TO US <Phone size={16} />
        </Link>
      </div>
    </div>
  )
}
