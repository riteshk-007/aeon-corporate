"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { ColorIcon, Eyebrow, btnBlue, h2Class, sectionY, wrap } from "@/components/site/ui"
import { GET_IN_TOUCH } from "@/lib/site-data"

const featureIcons = ["bolt", "chip", "approved", "expert", "network"]
const featureTones = [
  {
    card: "border-line bg-white",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-brand/[.07]",
    text: "text-mute",
  },
  {
    card: "border-brand bg-brand text-white",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-white/10",
    text: "text-white/75",
  },
  {
    card: "border-line bg-[#dcebff]",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-brand/10",
    text: "text-mute",
  },
  {
    card: "border-sun bg-sun",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-ink/10",
    text: "text-ink/70",
  },
  {
    card: "border-ink bg-ink text-white",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-white/10",
    text: "text-white/65",
  },
]
const features = [
  ["Professional Excellence", "Multidisciplinary expertise from teams with long corporate and practice experience."],
  ["Personalised Attention", "Advice shaped around your business realities, stage and goals."],
  ["Proactive Support", "We flag what is coming up so nothing catches you by surprise."],
  ["Relevant, Result-Oriented Solutions", "Practical answers that lead to clear decisions and outcomes."],
  ["A Partner in Your Progress", "From setting up to growing, we work with you at every stage of the journey."],
]

/**
 * "The Aeon Difference": on the home page, right after the service explorer (client doc 30.11.2026).
 * The client asked for it on one page only, so it is no longer on About Us.
 */
export function AeonDifference() {
  const reduceMotion = useReducedMotion()
  return (
        <section
          className={cn(
            wrap,
            "grid grid-cols-[0.8fr_1.2fr] gap-16 max-[1024px]:gap-10 max-[900px]:grid-cols-1",
            sectionY,
          )}
        >
          <div className="self-start min-[901px]:sticky min-[901px]:top-28">
            <Eyebrow>THE AEON DIFFERENCE</Eyebrow>
            <h2 className={cn("text-brand", h2Class)}>
              Beyond Advice.{" "}
              <span className="text-sun">
                Building Business Confidence.
              </span>
            </h2>
            <p className="mt-5 max-w-[440px] text-[15.5px] leading-[1.75] text-ink/75">
              Exceptional advisory goes beyond providing answers — it is about creating clarity, enabling
              informed decisions and delivering meaningful outcomes.
            </p>
            <p className="mt-3 max-w-[440px] text-[15.5px] leading-[1.75] font-semibold text-ink">
              With Aeon Corporate, you gain more than an advisor. A&nbsp;partner invested in your progress.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link className={btnBlue} href={GET_IN_TOUCH}>
                Get in Touch <ArrowRight size={16} />
              </Link>
            </div>
          </div>
  
          <div className="grid grid-cols-2 gap-4 max-[560px]:grid-cols-1">
            {features.map(([title, description], i) => {
              const featureIcon = featureIcons[i]
              const tone = featureTones[i]
              return (
                <motion.article
                  key={title}
                  className={cn(
                    "group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-xl border p-6 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_44px_rgba(11,27,77,.14)] motion-reduce:transition-none",
                    tone.card,
                    i === features.length - 1 &&
                      "col-span-2 max-[560px]:col-span-1",
                  )}
                  initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: (i % 2) * 0.12 }}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -top-3 right-4 text-[88px] leading-none font-black tracking-[-0.06em]",
                      tone.number,
                    )}
                  >
                    0{i + 1}
                  </span>
                  <span
                    className={cn(
                      "relative grid size-16 place-items-center rounded-lg",
                      tone.icon,
                    )}
                  >
                    <ColorIcon name={featureIcon} size={46} />
                  </span>
                  <div className="relative mt-8">
                    <h3 className="text-[19px] leading-[1.2] font-bold tracking-[-0.02em]">
                      {title}
                    </h3>
                    <p
                      className={cn(
                        "mt-2 max-w-[420px] text-[13px] leading-[1.65]",
                        tone.text,
                      )}
                    >
                      {description}
                    </p>
                  </div>
                </motion.article>
              )
            })}
          </div>
        </section>
  )
}
