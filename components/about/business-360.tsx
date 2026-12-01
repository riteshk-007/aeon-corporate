"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ColorIcon } from "@/components/site/ui"
import { cn } from "@/lib/utils"

/** The three pillars of the client's "360° Business Support – Plan • Protect • Grow". */
const PILLARS = [
  { icon: "target", title: "Plan", text: "Structure and strategy", from: "#22c1c3", to: "#0ea5e9", angle: -90 },
  { icon: "shield", title: "Protect", text: "Compliance and risk", from: "#3b82f6", to: "#0248A9", angle: 30 },
  { icon: "rocket", title: "Grow", text: "Funding and scale", from: "#ff9a52", to: "#FD6902", angle: 150 },
]

/**
 * "360° Business Support" orbit: a ring that draws itself around a 360° hub, with the three pillars
 * popping onto it. Replays each time it comes into view; a stacked version on phones.
 */
export function Business360() {
  const reduced = useReducedMotion()
  const view = { once: false, amount: 0.4 } as const
  const R = 140 // ring radius in the 400x400 drawing

  return (
    <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(150deg,#0b1b4d,#0248A9_70%,#1a6fe0)] p-8 text-white shadow-[0_28px_70px_rgba(2,72,169,.32)] max-[560px]:p-5">
      <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-sun/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#22c1c3]/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.08)_1px,transparent_1.5px)] [background-size:20px_20px]" />

      <div className="relative text-center">
        <p className="text-[12px] font-black tracking-[.22em] text-sun">ALL-ROUND SUPPORT</p>
        <h2 className="mt-1 text-[clamp(24px,2.6vw,32px)] leading-tight font-extrabold tracking-[-0.03em]">360° Business Support</h2>
      </div>

      {/* Orbit (tablet and up) */}
      <motion.div className="relative mx-auto mt-10 mb-4 aspect-square w-full max-w-[400px] max-[560px]:hidden" initial="off" whileInView="on" viewport={view}>
        <svg viewBox="0 0 400 400" aria-hidden="true" className="absolute inset-0 size-full">
          <defs>
            <linearGradient id="orbit360" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#22c1c3" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#FD6902" />
            </linearGradient>
          </defs>
          <circle cx="200" cy="200" r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="16" />
          <motion.circle
            cx="200"
            cy="200"
            r={R}
            fill="none"
            stroke="url(#orbit360)"
            strokeWidth="8"
            strokeLinecap="round"
            transform="rotate(-90 200 200)"
            variants={{ off: { pathLength: reduced ? 1 : 0 }, on: { pathLength: 1 } }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
          />
          <circle cx="200" cy="200" r={R} fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="4 10" opacity=".5" />
        </svg>

        {/* hub */}
        <motion.div
          className="absolute top-1/2 left-1/2 grid size-[132px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-center shadow-[0_18px_40px_rgba(0,0,0,.3)] ring-8 ring-white/15"
          variants={{ off: reduced ? {} : { scale: 0.6, opacity: 0 }, on: { scale: 1, opacity: 1 } }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <span>
            <b className="block bg-[linear-gradient(135deg,#0248A9,#FD6902)] bg-clip-text text-[40px] leading-none font-black tracking-[-0.04em] text-transparent">360°</b>
            <span className="mt-1 block text-[10.5px] font-black tracking-[.16em] text-brand">PLAN · PROTECT · GROW</span>
          </span>
        </motion.div>

        {/* pillars on the ring */}
        {PILLARS.map((p, i) => {
          const a = (p.angle * Math.PI) / 180
          const left = `${((200 + R * Math.cos(a)) / 400) * 100}%`
          const top = `${((200 + R * Math.sin(a)) / 400) * 100}%`
          return (
            <motion.div
              key={p.title}
              className={cn("group absolute flex w-[130px] -translate-x-1/2 items-center text-center", Math.sin(a) < 0 ? "flex-col-reverse -translate-y-[calc(100%-35px)]" : "flex-col -translate-y-[35px]")}
              style={{ left, top }}
              variants={{ off: reduced ? {} : { scale: 0.4, opacity: 0 }, on: { scale: 1, opacity: 1 } }}
              transition={{ duration: 0.5, delay: reduced ? 0 : 0.5 + i * 0.45, ease: [0.34, 1.56, 0.64, 1] }}
            >
              <span
                className="grid size-[70px] place-items-center rounded-full ring-[5px] ring-white shadow-[0_12px_26px_rgba(0,0,0,.3)] transition duration-300 group-hover:scale-110"
                style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}
              >
                <ColorIcon name={p.icon} size={32} tone="white" />
              </span>
              <span className={Math.sin(a) < 0 ? "mb-2" : "mt-2"}>
                <b className="block text-[17px] leading-none font-extrabold">{p.title}</b>
                <span className="mt-1 block text-[12px] leading-snug text-white/75">{p.text}</span>
              </span>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Phone: hub + stacked pillars */}
      <div className="relative mt-6 hidden max-[560px]:block">
        <motion.div
          className="mx-auto grid size-28 place-items-center rounded-full bg-white text-center shadow-[0_14px_30px_rgba(0,0,0,.3)] ring-8 ring-white/15"
          initial={reduced ? false : { scale: 0.6, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={view}
          transition={{ duration: 0.5 }}
        >
          <b className="bg-[linear-gradient(135deg,#0248A9,#FD6902)] bg-clip-text text-[34px] font-black tracking-[-0.04em] text-transparent">360°</b>
        </motion.div>
        <ul className="mt-6 grid gap-3">
          {PILLARS.map((p, i) => (
            <motion.li
              key={p.title}
              className="flex items-center gap-4 rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15"
              initial={reduced ? false : { opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={view}
              transition={{ duration: 0.45, delay: i * 0.12 }}
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full ring-4 ring-white" style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}>
                <ColorIcon name={p.icon} size={24} tone="white" />
              </span>
              <span>
                <b className="block text-[17px]">{p.title}</b>
                <span className="text-[13px] text-white/75">{p.text}</span>
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  )
}
