"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { ColorIcon, SectionHeading, sectionY, wrap } from "@/components/site/ui"
import { useMenu } from "@/components/site/menu-links"
import { GET_IN_TOUCH } from "@/lib/site-data"
import { catSlug } from "@/lib/categories"
import { SectionShapes } from "@/components/site/section-shapes"

const VERTICALS = [
  { key: "Services", note: "Legal, corporate, finance, regulatory and cross-border work", icon: "briefcase" },
  { key: "Startup", note: "Everything a founder needs to start, fund and scale", icon: "rocket" },
  { key: "Finance Advisory", note: "Capital and debt advisory, a separate desk", icon: "bank" },
] as const

/** Outline icon (public/icons/line) for each menu group, by keyword. */
const GROUP_ICON: [RegExp, string][] = [
  [/legal|contract/i, "license"],
  [/corporate|secretarial/i, "government"],
  [/finance|account|cfo|capital/i, "tax"],
  [/sebi/i, "approved"],
  [/irda|insur/i, "shield"],
  [/aif|fund|invest/i, "bank"],
  [/foreign|global|entry/i, "network"],
  [/gift|ifsc/i, "target"],
  [/start|business/i, "rocket"],
  [/tax|regulat/i, "checklist"],
]
/** Time each group stays on screen during auto-play. */
const AUTO_MS = 4000

const iconFor = (label: string) => GROUP_ICON.find(([r]) => r.test(label))?.[1] ?? "folder"

/**
 * Service explorer (light theme), built from the header menu so it always matches it and every link is
 * the real page. Pick a practice, then a group, then a service; each group also opens its category page.
 */
export function ServiceExplorer() {
  const menu = useMenu()
  const verticals = VERTICALS.map((v) => ({ ...v, top: menu.find((t) => t.label.toLowerCase() === v.key.toLowerCase()) })).filter(
    (v): v is typeof v & { top: NonNullable<typeof v.top> } => !!v.top && v.top.categories.some((c) => c.links.length > 0),
  )
  const [vi, setVi] = useState(0)
  const [ci, setCi] = useState(0)
  // Auto-play: steps through every group, then the next practice. Pauses while the visitor hovers,
  // focuses or has clicked (resumes after a while), when off screen, and for reduced-motion users.
  const sectionRef = useRef<HTMLElement>(null)
  const [hovered, setHovered] = useState(false)
  const [visible, setVisible] = useState(false)
  const [heldUntil, setHeldUntil] = useState(0)
  const [tick, setTick] = useState(0)
  const reduced = useReducedMotion()
  const hold = () => setHeldUntil(Date.now() + 15000)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const v = verticals[Math.min(vi, verticals.length - 1)]
  const groups = v ? v.top.categories.filter((c) => c.links.length > 0) : []
  const playing = !!v && !reduced && visible && !hovered && Date.now() >= heldUntil

  useEffect(() => {
    if (!playing) {
      if (Date.now() < heldUntil) {
        const t = window.setTimeout(() => setTick((n) => n + 1), heldUntil - Date.now() + 50)
        return () => window.clearTimeout(t)
      }
      return
    }
    const t = window.setTimeout(() => {
      if (ci + 1 < groups.length) setCi(ci + 1)
      else { setVi((vi + 1) % verticals.length); setCi(0) }
    }, AUTO_MS)
    return () => window.clearTimeout(t)
  }, [playing, ci, vi, groups.length, verticals.length, heldUntil, tick])

  if (!v) return null
  const cat = groups[Math.min(ci, groups.length - 1)]

  return (
    <section
      id="explorer"
      ref={sectionRef}
      onMouseEnter={() => setHovered(true)}
      // Leaving with the mouse resumes auto-play right away, even after a click inside.
      onMouseLeave={() => { setHovered(false); setHeldUntil(0) }}
      onFocusCapture={hold}
      className={cn("relative overflow-hidden bg-[linear-gradient(180deg,#f2f8ff,#ffffff)]", sectionY)}
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-sun/15 blur-3xl" />
      <SectionShapes variant="b" />
      <div className={cn(wrap, "relative")}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <SectionHeading
            eyebrow="SERVICE EXPLORER"
            title="One Destination for Your Business Requirements."
            description={
              <>
                Three separate practices. Choose one
                <ArrowRight aria-label="then" size={17} strokeWidth={2.75} className="mx-1.5 inline align-[-3px] text-sun" />
                a group
                <ArrowRight aria-label="then" size={17} strokeWidth={2.75} className="mx-1.5 inline align-[-3px] text-sun" />
                the service you need.
              </>
            }
          />
          <Link href={GET_IN_TOUCH} className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-3 text-[14px] font-bold text-white shadow-[0_10px_23px_rgba(2,72,169,.22)] transition hover:-translate-y-0.5 hover:bg-[#01398a]">
            Not sure? Ask an expert <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* 1. practice */}
        <div role="tablist" aria-label="Practice" className="mt-8 grid grid-cols-3 gap-3 max-[760px]:grid-cols-1">
          {verticals.map((x, i) => {
            const on = vi === i
            return (
              <button
                key={x.key}
                role="tab"
                aria-selected={on}
                onClick={() => { setVi(i); setCi(0); hold() }}
                className={cn(
                  "flex items-center gap-4 rounded-xl border p-4 text-left transition",
                  on ? "border-brand bg-brand text-white shadow-[0_16px_34px_rgba(2,72,169,.25)]" : "border-line bg-white text-ink hover:border-brand/40 hover:shadow-[0_10px_24px_rgba(2,72,169,.1)]",
                )}
              >
                <span className={cn("grid size-12 shrink-0 place-items-center rounded-full", on ? "bg-white/15" : "bg-[#eaf3ff]")}>
                  <ColorIcon name={x.icon} size={26} tone={on ? "white" : "brand"} />
                </span>
                <span className="min-w-0">
                  <span className={cn("text-[11px] font-black tracking-[.16em]", on ? "text-sun" : "text-brand/60")}>0{i + 1} · PRACTICE</span>
                  <b className="block text-[18px] tracking-[-0.02em]">{x.key}</b>
                  <span className={cn("block text-[13px] leading-snug", on ? "text-white/80" : "text-mute")}>{x.note}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-5 grid grid-cols-[280px_1fr] gap-5 max-[900px]:grid-cols-1">
          {/* 2. group: list on desktop, select on phones */}
          {groups.length > 1 && (
            <>
              <ul role="tablist" aria-label={`${v.key} groups`} className="flex flex-col gap-1.5 rounded-xl border border-line bg-white p-2 max-[900px]:hidden">
                {groups.map((c, i) => (
                  <li key={c.label + i}>
                    <button
                      role="tab"
                      aria-selected={ci === i}
                      onClick={() => { setCi(i); hold() }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[14px] font-bold transition",
                        ci === i ? "bg-[#eaf3ff] text-brand" : "text-ink/80 hover:bg-[#f6faff]",
                      )}
                    >
                      <ColorIcon name={iconFor(c.label)} size={20} />
                      <span className="min-w-0 flex-1 leading-snug">{c.label}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-brand ring-1 ring-line">{c.links.length}</span>
                    </button>
                    {ci === i && playing && (
                      <span aria-hidden="true" className="mx-3 mt-0.5 block h-[3px] overflow-hidden rounded-full bg-brand/10">
                        <span key={v.key + i} className="block h-full origin-left animate-progress bg-[linear-gradient(90deg,#0248A9,#FD6902)]" style={{ animationDuration: `${AUTO_MS}ms` }} />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <label className="relative hidden max-[900px]:block">
                <span className="sr-only">Choose a group</span>
                <select
                  value={Math.min(ci, groups.length - 1)}
                  onChange={(e) => { setCi(Number(e.target.value)); hold() }}
                  className="h-12 w-full appearance-none rounded-lg border border-line bg-white px-4 pr-10 text-[15px] font-bold text-ink"
                >
                  {groups.map((c, i) => (
                    <option key={c.label + i} value={i}>{c.label} ({c.links.length})</option>
                  ))}
                </select>
                <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-mute" />
              </label>
            </>
          )}

          {/* 3. services */}
          <div className={cn("rounded-xl border border-line bg-white p-5 shadow-[0_14px_34px_rgba(11,27,77,.06)] max-[560px]:p-4", groups.length <= 1 && "col-span-full")}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={v.key + cat.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-[#eaf3ff]">
                      <ColorIcon name={iconFor(cat.label)} size={22} />
                    </span>
                    <h3 className="text-[19px] font-extrabold tracking-[-0.02em] text-brand">{cat.label}</h3>
                  </div>
                  <Link href={`/categories/${catSlug(cat.label)}`} className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3.5 py-1.5 text-[12.5px] font-extrabold text-white hover:brightness-95">
                    View all {cat.links.length} <ArrowRight size={14} />
                  </Link>
                </div>
                <ul className="grid grid-cols-3 gap-2.5 max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
                  {cat.links.map((l, i) => (
                    <li key={l.label + i}>
                      <Link
                        href={l.href || "/contact-us"}
                        className="group flex h-full items-center justify-between gap-3 rounded-lg border border-line bg-[#f8fbff] px-4 py-3 text-[14px] font-semibold text-ink transition hover:border-brand/40 hover:bg-white hover:text-brand hover:shadow-[0_8px_20px_rgba(2,72,169,.1)]"
                      >
                        <span className="min-w-0">{l.label}</span>
                        <ArrowUpRight size={16} className="shrink-0 text-sun transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
