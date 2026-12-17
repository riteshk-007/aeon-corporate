"use client"

import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "framer-motion"
import { Handshake, MessagesSquare, Target, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Promise3 = { icon: LucideIcon; color: string; glow: string; lead: string; strong: string }

const PROMISES: Promise3[] = [
  { icon: MessagesSquare, color: "#0248A9", glow: "rgba(2,72,169,.13)", lead: "Support doesn’t mean", strong: "charging for a chat." },
  { icon: Handshake, color: "#FD6902", glow: "rgba(253,105,2,.15)", lead: "We believe in providing Proactive advisory and handholding,", strong: "as a value integrator." },
  { icon: Target, color: "#0b1b4d", glow: "rgba(11,27,77,.12)", lead: "For Future-thinkers who are in for the long game,", strong: "not just for now." },
]

/** Small "+" drawn where the frame lines meet. */
function Joint({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 13 13" className={cn("pointer-events-none absolute z-10 size-3.5 text-brand/50", className)}>
      <path d="M6.5 1v11M1 6.5h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

/** One cell of the frame: a soft light follows the pointer and a coloured line draws along the bottom. */
function Cell({ item, index }: { item: Promise3; index: number }) {
  const reduced = useReducedMotion()
  const x = useMotionValue(-400)
  const y = useMotionValue(-400)
  const light = useMotionTemplate`radial-gradient(340px circle at ${x}px ${y}px, ${item.glow}, transparent 75%)`
  const Icon = item.icon

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay: index * 0.12 }}
      onMouseMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        x.set(e.clientX - box.left)
        y.set(e.clientY - box.top)
      }}
      className="group relative flex min-h-[220px] flex-col justify-between gap-6 overflow-hidden p-8 not-first:border-l not-first:border-brand/15 max-[900px]:min-h-0 max-[900px]:gap-5 max-[900px]:p-6 max-[900px]:not-first:border-t max-[900px]:not-first:border-l-0"
    >
      <motion.span aria-hidden="true" style={{ background: light }} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      {/* soft shapes in the background */}
      <span aria-hidden="true" style={{ background: item.color }} className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full opacity-[.07] transition duration-500 group-hover:scale-125" />
      <span aria-hidden="true" style={{ borderColor: item.color }} className="pointer-events-none absolute top-6 right-6 size-20 rounded-full border-2 border-dashed opacity-25 transition duration-700 group-hover:rotate-90" />
      <span aria-hidden="true" style={{ background: item.color }} className="pointer-events-none absolute -bottom-8 left-1/3 size-24 rotate-45 rounded-2xl opacity-[.05]" />

      {/* the icon sits on two tilted tiles that straighten on hover */}
      <span className="relative block size-14">
        <span aria-hidden="true" style={{ background: item.color }} className="absolute inset-0 rotate-12 rounded-2xl opacity-20 transition duration-500 group-hover:rotate-[24deg]" />
        <span
          style={{ color: item.color, borderColor: item.color }}
          className="absolute inset-0 grid place-items-center rounded-2xl border-2 bg-white transition duration-500 group-hover:-rotate-6"
        >
          <Icon size={28} strokeWidth={1.7} />
        </span>
      </span>

      <p className="relative !text-left text-[15.5px] leading-relaxed text-ink/70">
        {item.lead}
        <b className="mt-2 block text-[clamp(22px,2.3vw,30px)] leading-[1.15] font-extrabold tracking-[-0.03em] text-brand">{item.strong}</b>
      </p>

      <span aria-hidden="true" style={{ background: item.color }} className="absolute bottom-0 left-0 h-1 w-14 transition-all duration-500 group-hover:w-full" />
    </motion.li>
  )
}

/** The client's three-point promise as one framed strip; stacks on phones. */
export function PromiseStrip() {
  return (
    <div className="relative">
      <ul className="grid grid-cols-3 border border-brand/15 bg-white max-[900px]:grid-cols-1">
        {PROMISES.map((item, index) => (
          <Cell key={item.strong} item={item} index={index} />
        ))}
      </ul>
      <Joint className="top-0 left-0 -translate-x-1/2 -translate-y-1/2" />
      <Joint className="top-0 right-0 translate-x-1/2 -translate-y-1/2" />
      <Joint className="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />
      <Joint className="right-0 bottom-0 translate-x-1/2 translate-y-1/2" />
      <Joint className="top-0 left-1/3 -translate-x-1/2 -translate-y-1/2 max-[900px]:hidden" />
      <Joint className="top-0 left-2/3 -translate-x-1/2 -translate-y-1/2 max-[900px]:hidden" />
      <Joint className="bottom-0 left-1/3 -translate-x-1/2 translate-y-1/2 max-[900px]:hidden" />
      <Joint className="bottom-0 left-2/3 -translate-x-1/2 translate-y-1/2 max-[900px]:hidden" />
    </div>
  )
}
