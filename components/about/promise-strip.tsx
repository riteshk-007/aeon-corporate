"use client"

import { motion, useReducedMotion } from "framer-motion"
import { Handshake, MessagesSquare, Target } from "lucide-react"

const PROMISES = [
  {
    icon: MessagesSquare,
    tone: "blue",
    lead: "Support doesn’t mean",
    strong: "charging for a chat.",
  },
  {
    icon: Handshake,
    tone: "orange",
    lead: "We believe in providing Proactive advisory and handholding,",
    strong: "as a value integrator.",
  },
  {
    icon: Target,
    tone: "navy",
    lead: "For Future-thinkers who are in for the long game,",
    strong: "not just for now.",
  },
] as const

const TONE = {
  blue: { bar: "bg-brand", icon: "bg-[linear-gradient(135deg,#1a6fe0,#0248A9)]" },
  orange: { bar: "bg-sun", icon: "bg-[linear-gradient(135deg,#ff9a52,#FD6902)]" },
  navy: { bar: "bg-ink", icon: "bg-[linear-gradient(135deg,#1c2f6b,#0b1b4d)]" },
}

/** The client's three-point promise, built in code so it stays sharp and stacks on phones. */
export function PromiseStrip() {
  const reduced = useReducedMotion()
  return (
    <ul className="grid grid-cols-3 gap-5 max-[900px]:grid-cols-1 max-[900px]:gap-4">
      {PROMISES.map((p, i) => {
        const tone = TONE[p.tone]
        return (
          <motion.li
            key={p.strong}
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="group relative overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-[0_18px_40px_rgba(11,27,77,.07)] max-[900px]:flex max-[900px]:items-center max-[900px]:gap-4 max-[900px]:p-5"
          >
            <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 ${tone.bar}`} />
            <p.icon
              aria-hidden="true"
              strokeWidth={1}
              className="pointer-events-none absolute -right-5 -bottom-5 size-32 text-brand/[.06] transition-transform duration-500 group-hover:scale-110"
            />
            <span className={`grid size-14 shrink-0 place-items-center rounded-xl text-white shadow-[0_10px_20px_rgba(11,27,77,.18)] max-[560px]:size-12 ${tone.icon}`}>
              <p.icon size={26} strokeWidth={1.8} />
            </span>
            <p className="relative mt-5 text-[15.5px] leading-snug text-ink/70 max-[900px]:mt-0 max-[560px]:text-[14.5px]">
              {p.lead}
              <b className="mt-1 block text-[20px] leading-tight font-extrabold tracking-[-0.02em] text-brand max-[560px]:text-[17px]">
                {p.strong}
              </b>
            </p>
          </motion.li>
        )
      })}
    </ul>
  )
}
