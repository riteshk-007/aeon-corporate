import type { Metadata } from "next"
import { ServicesOverviewImage, zoneFor } from "@/components/site/services-overview-image"
import Link from "next/link"

import { notFound } from "next/navigation"
import {
  ArrowRight, BadgeCheck, ChevronRight, ClipboardCheck, FileSearch, Headphones,
  Mail, Phone, ShieldCheck, UserRoundCheck,
} from "lucide-react"
import { db } from "@/lib/db"
import { getMenu } from "@/lib/menu"
import { JsonLd } from "@/components/site/json-ld"
import { LeadForm, type LeadField } from "@/components/site/lead-form"
import { SectionNav } from "@/components/site/section-nav"
import { StepsDialog } from "@/components/site/steps-dialog"
import { splitGroups, splitList } from "@/lib/section-items"
import { BarChart3, Clock, FileText, Globe2, Handshake, Landmark, Scale, Search, SlidersHorizontal, Sparkles, Users, Zap, type LucideIcon } from "lucide-react"
import { Eyebrow, btnBlue, btnOutline, btnYellow } from "@/components/site/ui"
import { GET_IN_TOUCH } from "@/lib/site-data"
import { RichContent } from "@/components/editor/rich-content"
import { SITE_URL, breadcrumbLd, pageMetadata } from "@/lib/seo"
import { autoSeoDescription, autoSeoTitle } from "@/lib/seo-auto"
import { readFaqs, readSections, sectionLook } from "@/lib/services"
import { iconFor } from "@/lib/icons"
import { SectionShapes } from "@/components/site/section-shapes"

// Every published page is built ahead (at deploy), then refreshed every 5 minutes and whenever it is saved in the admin panel.
// Pages added later are built on their first visit.
export const revalidate = 300

export async function generateStaticParams() {
  if (!process.env.DATABASE_URL) return []
  try {
    const rows = await db.service.findMany({ where: { isPublished: true }, select: { slug: true } })
    return rows.map((r) => ({ slug: r.slug }))
  } catch (error) {
    console.error("[service pages] could not list pages to build ahead", error)
    return []
  }
}

async function load(slug: string) {
  if (!process.env.DATABASE_URL) return null
  try {
    const s = await db.service.findUnique({ where: { slug } })
    return s?.isPublished ? s : null
  } catch (error) {
    console.error("[service page]", error)
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = await load((await params).slug)
  if (!s) return { title: "Page not found", robots: { index: false } }
  const hasContent = readSections(s.sections).some((x) => x.html.trim() !== "")
  // Written by a person: use their SEO text when filled in. Otherwise (or for starter pages)
  // the title and description are made automatically from the page name.
  const own = !s.autoContent
  const title = (own && s.seoTitle.trim()) || autoSeoTitle(s.title)
  const description = (own && s.seoDescription.trim()) || autoSeoDescription(s.title, own ? s.summary : undefined)
  return {
    ...pageMetadata({
      title,
      description,
      path: `/services/${s.slug}`,
      // Without a picture of its own, the page uses the generated share image (opengraph-image).
      image: s.heroImageUrl ?? null,
      keywords: [s.title, `${s.title} India`, s.category, "Aeon Corporate"].filter(Boolean),
    }),
    ...(hasContent ? {} : { robots: { index: false, follow: true } }),
  }
}

const fields: LeadField[] = [
  { name: "name", label: "Full name", required: true, autoComplete: "name", placeholder: "Your name" },
  { name: "phone", label: "Mobile number", type: "tel", required: true, autoComplete: "tel", placeholder: "10-digit mobile number" },
  { name: "email", label: "Email ID", type: "email", required: true, autoComplete: "email", placeholder: "you@example.com", full: true },
  { name: "message", label: "Your requirement", type: "textarea", rows: 2, placeholder: "Tell us briefly what you need (optional)", full: true },
]

/** Coloured icons (public/icons) for the "What is included" cards, chosen by what the line says. */
function includedIcon(text: string, i: number) {
  const t = text.toLowerCase()
  if (/eligib|check|assess|search|class/.test(t)) return "svc-eligibility"
  if (/review|document|verify/.test(t)) return "svc-review"
  if (/filing|file|application|prepar|regist/.test(t)) return "svc-registration"
  if (/follow|complete|support|track|monitor/.test(t)) return "svc-approval"
  return ["svc-eligibility", "svc-review", "svc-registration", "svc-approval"][i % 4]
}

const trust = [
  { icon: UserRoundCheck, text: "Guided by experts" },
  { icon: FileSearch, text: "Document review" },
  { icon: BadgeCheck, text: "End-to-end follow-up" },
]

const how = [
  { icon: Headphones, title: "Tell us your need", text: "Share a few details in the form." },
  { icon: FileSearch, title: "Expert review", text: "We check eligibility and documents." },
  { icon: ClipboardCheck, title: "We prepare and file", text: "Application and paperwork handled." },
  { icon: BadgeCheck, title: "Follow-up", text: "We stay with you until it is done." },
]


const CARD_ICONS: [RegExp, LucideIcon][] = [
  [/legal|law|precis|rights|court|dispute|regulat/i, Scale],
  [/digital|technolog|speed|online|convenien/i, Zap],
  [/end-to-end|support|assist|partner|guidance|hand/i, Handshake],
  [/custom|tailor|personal|bespoke/i, SlidersHorizontal],
  [/secur|protect|safeguard|risk|complian/i, ShieldCheck],
  [/document|draft|agreement|deed|memorand|policy/i, FileText],
  [/review|diligence|assess|audit|examin|evaluat/i, Search],
  [/regist|authority|registrar|licen|filing|sebi|irdai|incorporat/i, Landmark],
  [/financ|account|tax|valuation|fund|capital|loan|invest|budget/i, BarChart3],
  [/global|cross|foreign|international|india entry|ifsc/i, Globe2],
  [/team|people|employee|shareholder|investor|member/i, Users],
  [/time|timeline|clarity|tomorrow|today|lifecycle/i, Clock],
]
const FALLBACK_ICONS: LucideIcon[] = [ClipboardCheck, FileText, ShieldCheck, Scale, Landmark, BarChart3, Handshake, Search, Sparkles, Users, Globe2, Clock, Zap, SlidersHorizontal]
/** A fitting icon per card; one icon is never used twice in the same list. */
function pickIcons(titles: string[]): LucideIcon[] {
  const used = new Set<LucideIcon>()
  return titles.map((t, i) => {
    const hit = CARD_ICONS.map(([re, ic]) => (re.test(t) ? ic : null)).filter((x): x is LucideIcon => !!x).find((x) => !used.has(x))
    const pick = hit ?? FALLBACK_ICONS.find((x, k) => !used.has(x) && k >= i % 4) ?? FALLBACK_ICONS.find((x) => !used.has(x)) ?? FALLBACK_ICONS[i % FALLBACK_ICONS.length]
    used.add(pick)
    return pick
  })
}

function VISUAL(group: string, top: string, category: string) {
  const g = `${group} ${top} ${category}`
  if (/aif|fund/i.test(g)) return "aif"
  if (/sebi|irda/i.test(g)) return "regulatory"
  if (/foreign|india entry|gift|cross/i.test(g)) return "global"
  if (/finance advisory/i.test(g)) return "advisory"
  if (/startup/i.test(top) || /startup/i.test(g)) return "startup"
  if (/corporate laws|secretarial/i.test(g)) return "corporate"
  if (/finance|account|cfo|tax/i.test(g)) return "finance"
  return "legal"
}

/** Full-colour icon tiles (gradient with a white icon). */
const HUES = [
  "bg-[linear-gradient(135deg,#3b8bff,#0248A9)] shadow-[0_8px_18px_rgba(2,72,169,.3)]",
  "bg-[linear-gradient(135deg,#ffa24d,#FD6902)] shadow-[0_8px_18px_rgba(253,105,2,.3)]",
  "bg-[linear-gradient(135deg,#34d399,#059669)] shadow-[0_8px_18px_rgba(5,150,105,.3)]",
  "bg-[linear-gradient(135deg,#a78bfa,#6d28d9)] shadow-[0_8px_18px_rgba(109,40,217,.3)]",
  "bg-[linear-gradient(135deg,#fb7185,#e11d48)] shadow-[0_8px_18px_rgba(225,29,72,.3)]",
  "bg-[linear-gradient(135deg,#22d3ee,#0e7490)] shadow-[0_8px_18px_rgba(14,116,144,.3)]",
]
const hue = (i: number) => HUES[i % HUES.length]
/** Each page section keeps its own colour on every service page. */
const SECTION_HUE: Record<string, number> = { overview: 0, services: 1, advantages: 2, eligibility: 5, documents: 3, process: 2, features: 4, types: 5, "why-us": 3 }

function Cards({ items, cols = 3 }: { items: { title: string; text: string }[]; cols?: 2 | 3 }) {
  const icons = pickIcons(items.map((x) => x.title))
  return (
    <ul className={`mt-5 grid gap-3.5 max-[640px]:grid-cols-1 ${cols === 2 ? "grid-cols-2" : "grid-cols-3 max-[1180px]:grid-cols-2"}`}>
      {items.map((it, i) => {
        const Icon = icons[i]
        return (
          <li key={it.title + i} className="group rounded-xl border border-line bg-[#fbfdff] p-4 transition hover:-translate-y-0.5 hover:border-brand/30 hover:bg-white hover:shadow-[0_14px_30px_rgba(2,72,169,.1)]">
            <span className={`grid size-11 place-items-center rounded-xl text-white transition group-hover:scale-110 group-hover:-rotate-6 ${hue(i)}`}><Icon size={21} strokeWidth={1.9} /></span>
            <b className="mt-3 block text-[15px] leading-snug text-ink [overflow-wrap:anywhere]">{it.title}</b>
            {it.text && <p className="mt-1.5 text-[13.5px] leading-[1.65] text-mute">{it.text}</p>}
          </li>
        )
      })}
    </ul>
  )
}

function Chips({ items }: { items: { title: string }[] }) {
  return (
    <ul className="mt-3 grid grid-cols-3 gap-2.5 max-[1180px]:grid-cols-2 max-[640px]:grid-cols-1">
      {items.map((it, i) => (
        <li key={it.title + i} className="flex items-start gap-2.5 rounded-lg border border-line bg-[#fbfdff] px-3.5 py-2.5 text-[14px] leading-snug font-semibold text-ink/90">
          <span className={`grid size-6 shrink-0 place-items-center rounded-md text-white ${hue(i)}`}><ClipboardCheck size={14} strokeWidth={2.2} /></span>
          <span className="min-w-0 [overflow-wrap:anywhere]">{it.title}</span>
        </li>
      ))}
    </ul>
  )
}

/** "Why Aeon": numbered points with icons next to an image (client to supply per-service images). */
function WhyAeon({ items, image }: { items: { title: string; text: string }[]; image: string }) {
  const icons = pickIcons(items.map((x) => x.title))
  return (
    <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] items-stretch gap-5 max-[900px]:grid-cols-1">
      <ol className="grid gap-3">
        {items.map((it, i) => {
          const Icon = icons[i]
          return (
            <li key={it.title + i} className="grid grid-cols-[auto_1fr] items-start gap-4 rounded-xl border border-line bg-white p-4">
              <span className={`relative grid size-12 place-items-center rounded-xl text-white ${hue(i)}`}>
                <Icon size={22} strokeWidth={1.8} />
                <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-sun text-[11px] font-black text-white">{String(i + 1).padStart(2, "0")}</span>
              </span>
              <div className="min-w-0">
                <b className="block text-[15.5px] leading-snug text-brand [overflow-wrap:anywhere]">{it.title}</b>
                {it.text && <p className="mt-1 text-[13.5px] leading-[1.65] text-mute">{it.text}</p>}
              </div>
            </li>
          )
        })}
      </ol>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" loading="lazy" className="h-full max-h-[520px] min-h-[260px] w-full rounded-xl border border-line object-cover max-[900px]:max-h-[280px]" />
    </div>
  )
}

const cn = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ")

function Flow({ items }: { items: { title: string; text: string }[] }) {
  return (
    // 3 steps per row on desktop, 2 on tablets, 1 on phones (all service pages).
    <ol className="mt-6 grid grid-cols-3 gap-4 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1">
      {items.map((it, i) => (
        <li
          key={it.title + i}
          className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-white p-5 shadow-[0_8px_22px_rgba(11,27,77,.05)] transition duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_16px_34px_rgba(2,72,169,.12)]"
        >
          <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1", i % 2 ? "bg-sun" : "bg-brand")} />
          <span aria-hidden="true" className="absolute -top-2 right-3 text-[64px] leading-none font-black text-brand/[.06]">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="relative flex items-center gap-3">
            <span className={`grid size-10 shrink-0 place-items-center rounded-full text-[15px] font-black text-white ${hue(i)}`}>
              {i + 1}
            </span>
            <span className="text-[11px] font-black tracking-[.16em] text-brand/70">STEP {String(i + 1).padStart(2, "0")}</span>
          </div>
          <b className="relative mt-3 block text-[16px] leading-snug text-ink [overflow-wrap:anywhere]">{it.title}</b>
          {it.text && <p className="relative mt-1.5 text-[13.5px] leading-[1.65] text-mute">{it.text}</p>}
        </li>
      ))}
    </ol>
  )
}

function Cta({ title }: { title: string }) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-[linear-gradient(135deg,#0b1b4d,#16327f)] px-6 py-6 text-white max-[560px]:px-5">
      <div className="min-w-0">
        <b className="block text-[18px] tracking-[-0.02em]">{title}</b>
        <p className="mt-1 text-[13px] text-white/70">Share a few details and our team will get back to you.</p>
      </div>
      <Link href={GET_IN_TOUCH} className={btnYellow}>
        Request a call back <ArrowRight size={15} />
      </Link>
    </div>
  )
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = await load((await params).slug)
  if (!s) notFound()
  const all = readSections(s.sections).filter((x) => x.html.trim() !== "")
  const heroHtml = all.find((x) => x.key === "hero")?.html ?? ""
  const ctaHtml = all.find((x) => x.key === "cta")?.html ?? ""
  const sections = all.filter((x) => x.key !== "hero" && x.key !== "cta")
  // The closing line of the call-to-action is shown in bold; legal notes after it are not.
  const closing = [...ctaHtml.matchAll(/<p>[\s\S]*?<\/p>/g)].filter((m) => !/^<p>(?:<[^>]+>)*\s*(?:Disclaimer|Note|Regulatory)/i.test(m[0])).at(-1)
  const ctaBody = closing ? `${ctaHtml.slice(0, closing.index)}<p class="cta-close">${ctaHtml.slice(closing.index + 3)}` : ctaHtml
  const heroLines = [...heroHtml.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1])
  const faqs = readFaqs(s.faqs)
  const processHtml = sections.find((x) => x.key === "process")?.html ?? ""
  const url = `${SITE_URL}/services/${s.slug}`
  const heroBtns = (all.find((x) => x.key === "hero")?.title ?? "").split("|").map((x) => x.trim()).filter(Boolean)
  const ctaBtns = (all.find((x) => x.key === "cta")?.title ?? "").split("|").map((x) => x.trim()).filter(Boolean)

  // Path shown above the title: Home > menu > category > service (from the admin-edited menu).
  const menu = await getMenu()
  const here = `/services/${s.slug}`
  let trail: { label: string; href: string }[] = []
  let groupLinks: { label: string; href: string }[] = []
  for (const t of menu) {
    const c = t.categories.find((x) => x.links.some((l) => l.href === here))
    if (c) {
      groupLinks = c.links.filter((l) => l.href !== here && l.href.startsWith("/services/"))
      trail = [
        { label: t.label, href: t.href || t.categories[0]?.links[0]?.href || "/" },
        { label: c.label, href: c.href || c.links[0]?.href || "/" },
      ]
      break
    }
  }

  const visual = trail.length ? VISUAL(trail[1]?.label ?? "", trail[0]?.label ?? "", "") : VISUAL("", "", s.category)
  const groupLabel = trail[1]?.label || s.category
  // A menu whose only group has the same name (e.g. Finance Advisory > Finance Advisory) is shown once.
  const crumbs = trail.filter((t, i) => i === 0 || t.label.trim().toLowerCase() !== trail[i - 1].label.trim().toLowerCase())

  let similar: { slug: string; title: string }[] = groupLinks.map((l) => ({ slug: l.href.replace("/services/", ""), title: l.label }))
  if (!similar.length) try {
    similar = await db.service.findMany({
      where: { isPublished: true, category: s.category, NOT: { id: s.id } },
      select: { slug: true, title: true },
      orderBy: { title: "asc" },
      take: 12,
    })
  } catch { }

  const tabs = [
    ...sections.map((x) => ({ id: x.key, title: sectionLook(x).title })),
    ...(faqs.length ? [{ id: "faq", title: "FAQs" }] : []),
  ]

  return (
    <main id="top" className="relative overflow-x-clip pb-28">
      <SectionShapes variant="a" />
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            ...crumbs.map((t) => ({ name: t.label, path: t.href })),
            { name: s.title, path: `/services/${s.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.title,
            description: s.summary || undefined,
            url,
            provider: { "@type": "Organization", name: "Aeon Corporate", url: SITE_URL },
            areaServed: "IN",
          },
          ...(faqs.length
            ? [
              {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: faqs.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              },
            ]
            : []),
        ]}
      />

      {/* Full-width hero: text on the left, the all-services picture on the right, melting into the blue */}
      <header className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#9fc8fb_0%,#d3e6fd_55%,#f6efe0_100%)] pt-[124px] pb-10 min-[1025px]:pt-[168px] min-[1025px]:pb-16 max-[1024px]:pt-[110px] max-[560px]:pt-[98px] min-[1025px]:min-h-[620px]">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-20 size-72 rounded-full bg-white/50 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-28 size-80 rounded-full bg-sun/25 blur-[110px]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-6 left-4 size-40 bg-[radial-gradient(circle,rgba(2,72,169,.35)_1.6px,transparent_2.2px)] [background-size:16px_16px] [mask-image:radial-gradient(circle,black,transparent_72%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-20 right-[30%] size-72 rounded-full border border-brand/15" />
        <div className="relative z-[1] mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative min-w-0 min-[1025px]:max-w-[40%]">
            <nav aria-label="Breadcrumb" className="mb-4 flex w-fit max-w-full flex-wrap items-center gap-x-1.5 gap-y-1 rounded-2xl bg-white/85 px-4 py-2 text-[13px] leading-snug font-semibold text-mute shadow-[0_6px_18px_rgba(11,27,77,.06)] ring-1 ring-white">
              <Link href="/" className="hover:text-brand">Home</Link>
              <ChevronRight size={14} className="shrink-0 text-brand/50" />
              {crumbs.map((t, i) => (
                <span key={`${t.label}-${i}`} className="contents">
                  <Link href={t.href} className="hover:text-brand">{t.label}</Link>
                  <ChevronRight size={14} className="shrink-0 text-brand/50" />
                </span>
              ))}
              <span className="min-w-0 truncate text-brand" aria-current="page">{s.title}</span>
            </nav>
            {/* Client asked to remove the icon and group label above the title (all service pages). */}
            <h1 className="text-[clamp(26px,3.2vw,40px)] leading-[1.08] font-extrabold tracking-[-0.04em] [overflow-wrap:anywhere] text-brand">{s.title}</h1>
            {heroLines[0] && <p className="mt-3 text-[clamp(18px,1.9vw,24px)] leading-snug font-extrabold tracking-[-0.02em] !text-left text-sun [overflow-wrap:anywhere]" dangerouslySetInnerHTML={{ __html: heroLines[0] }} />}
            {heroLines[1] && <p className="mt-1.5 text-[clamp(15px,1.3vw,17px)] leading-snug font-bold !text-left text-ink/80 [overflow-wrap:anywhere]" dangerouslySetInnerHTML={{ __html: heroLines[1] }} />}
            {s.summary && <p className="mt-3 line-clamp-4 text-[15px] leading-[1.65] text-mute max-[560px]:line-clamp-6">{s.summary}</p>}
            <div className="mt-5 flex flex-wrap gap-3 max-[560px]:grid max-[560px]:grid-cols-1">
              <Link href={GET_IN_TOUCH} className={`${btnBlue} max-[560px]:w-full`}>
                {heroBtns[0] ?? "Schedule a call"} <ArrowRight size={16} />
              </Link>
              <Link href={GET_IN_TOUCH} className={`${btnOutline} max-[560px]:w-full`}>{heroBtns[1] ?? "Speak to an expert"}</Link>
            </div>
          </div>
        </div>
        {s.heroImageUrl ? (
          <div className="relative z-0 mx-auto mt-8 w-full max-w-7xl px-4 sm:px-6 min-[1025px]:absolute min-[1025px]:inset-y-0 min-[1025px]:right-0 min-[1025px]:mt-0 min-[1025px]:flex min-[1025px]:pt-[132px] min-[1025px]:pb-6 min-[1025px]:w-[54%] min-[1025px]:max-w-none min-[1025px]:items-center min-[1025px]:px-0 min-[1025px]:pr-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.heroImageUrl} alt="" className="aspect-[4/3] w-full rounded-xl border-4 border-white object-cover shadow-[0_22px_54px_rgba(11,27,77,.16)]" />
          </div>
        ) : (
          <ServicesOverviewImage
            zone={zoneFor(trail[0]?.label ?? "", trail[1]?.label ?? "", s.category, s.title)}
            group={trail[1]?.label || s.category}
            className="relative mx-auto mt-6 w-full max-w-[760px] max-[1024px]:px-2 min-[1025px]:absolute min-[1025px]:inset-y-0 min-[1025px]:right-0 min-[1025px]:mt-0 min-[1025px]:flex min-[1025px]:w-[58%] min-[1025px]:max-w-none min-[1025px]:items-center min-[1025px]:pt-[132px] min-[1025px]:pb-6"
          />
        )}
      </header>
      <div className="mx-auto mt-8 w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Generic steps only for pages without their own How It Works */}
        {!processHtml && (
          <ol className="mt-6 grid grid-cols-4 gap-3 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
            {how.map(({ icon: HI, title, text }, i) => (
              <li key={title} className="flex items-start gap-3 rounded-lg border border-line bg-white p-4 shadow-[0_8px_24px_rgba(11,27,77,.04)]">
                <span className={`grid size-11 shrink-0 place-items-center rounded-xl text-white ${hue(i)}`}><HI size={22} /></span>
                <div className="min-w-0">
                  <span className="text-[11px] font-black tracking-[.12em] text-brand">STEP {i + 1}</span>
                  <b className="block text-[14.5px] leading-snug">{title}</b>
                  <p className="mt-0.5 text-[12.5px] leading-[1.5] text-mute">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        )}

        {/* Content: section list beside it on large screens, a sticky bar on small ones */}
        <div className="mt-8 grid grid-cols-[250px_1fr] items-start gap-8 max-[1024px]:grid-cols-[minmax(0,1fr)] max-[1024px]:gap-5">
          {tabs.length > 1 ? <SectionNav tabs={tabs} /> : <span />}

          <div className="min-w-0">
            {sections.length === 0 && (
              <p className="rounded-lg bg-pale p-6 text-[15px] text-mute">Details for this service are coming soon. Please request a call back and we will guide you.</p>
            )}

            <div className="grid gap-5" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
              {sections.map((sec, i) => {
                const look = sectionLook(sec)
                const Icon = iconFor(look.icon)
                return (
                  <section key={sec.key} id={sec.key} className="relative scroll-mt-40 overflow-hidden rounded-xl border border-line bg-white p-7 pl-8 shadow-[0_10px_30px_rgba(11,27,77,.05)] max-[560px]:rounded-lg max-[560px]:p-5 max-[560px]:pl-6">
                    <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-[linear-gradient(to_bottom,#0248A9,#FD6902)]" />
                    <span aria-hidden="true" className="pointer-events-none absolute -top-3 right-5 text-[84px] leading-none font-black text-brand/[.06] select-none">{String(i + 1).padStart(2, "0")}</span>
                    <div className="relative mb-5 flex flex-wrap items-center gap-3 border-b border-line pb-4">
                      <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-white ${hue(SECTION_HUE[sec.key] ?? i)}`}><Icon size={24} /></span>
                      <h2 className="min-w-0 flex-1 text-[22px] font-extrabold tracking-[-0.03em] max-[560px]:text-[20px]">{look.title}</h2>
                      {sec.key === "process" && <StepsDialog title={s.title} html={sec.html} className="h-10 px-4 max-[560px]:order-last max-[560px]:w-full">Open as pop-up</StepsDialog>}
                    </div>
                    {(() => {
                      const sp = (sec.key === "services" || sec.key === "why-us" || sec.key === "process") ? splitList(sec.html, sec.key === "why-us" ? 2 : 3) : null
                      const gp = sec.key === "services" && !sp ? splitGroups(sec.html) : null
                      if (gp) {
                        return (
                          <>
                            {gp.before && <RichContent html={gp.before} className="text-[15.5px]" />}
                            {gp.groups.map((g, gi) => (
                              <div key={g.head + gi} className="mt-6 first:mt-4">
                                <h4 className="border-l-[3px] border-sun pl-3 text-[17px] leading-snug font-extrabold text-brand">{g.head}</h4>
                                {g.intro && <RichContent html={g.intro} className="mt-2 text-[14.5px]" />}
                                {g.items.every((x) => !x.text) ? <Chips items={g.items} /> : <Cards items={g.items} cols={2} />}
                              </div>
                            ))}
                            {gp.after && <RichContent html={gp.after} className="mt-5 text-[15.5px]" />}
                          </>
                        )
                      }
                      if (!sp) return <RichContent html={sec.html} className="text-[15.5px]" />
                      return (
                        <>
                          {sp.before && <RichContent html={sp.before} className="text-[15.5px]" />}
                          {sec.key === "process" ? <Flow items={sp.items} /> : sec.key === "why-us" ? <WhyAeon items={sp.items} image={s.heroImageUrl || `/photos/svc/${visual}.jpg`} /> : sp.items.every((x) => !x.text) ? <Chips items={sp.items} /> : <Cards items={sp.items} cols={3} />}
                          {sp.after && <RichContent html={sp.after} className="mt-5 text-[15.5px]" />}
                        </>
                      )
                    })()}
                    {(sec.key === "advantages" || sec.key === "documents") && i < sections.length - 1 && (
                      <Cta title={`Start ${s.title} with Aeon`} />
                    )}
                  </section>
                )
              })}

              {faqs.length > 0 && (
                <section id="faq" className="scroll-mt-40 rounded-xl border border-line bg-white p-7 max-[560px]:rounded-lg max-[560px]:p-5" aria-labelledby="faq-title">
                  <div className="mb-4 flex items-center gap-3">
                    <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-white ${hue(4)}`}><Phone size={24} /></span>
                    <h2 id="faq-title" className="text-[22px] font-extrabold tracking-[-0.03em] max-[560px]:text-[20px]">Frequently asked questions</h2>
                  </div>
                  <div className="grid gap-2.5">
                    {faqs.map((f, i) => (
                      <details key={i} open={i < 2} className="group rounded-lg border border-line bg-[#f8fbff] px-4 py-3.5">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
                          <span className="min-w-0">{f.q}</span>
                          <ChevronRight size={18} className="shrink-0 text-mute transition-transform group-open:rotate-90" />
                        </summary>
                        <p className="mt-3 text-[14px] leading-[1.8] whitespace-pre-line text-mute">{f.a}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Enquiry form, after the page has explained the service */}
            <section className="mt-8 grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-8 rounded-xl border border-line bg-[linear-gradient(135deg,#f3f8ff,#ffffff)] p-7 max-[900px]:grid-cols-1 max-[560px]:p-5">
              {/* starts level with the form and stays in view while it scrolls */}
              <div className="min-[901px]:sticky min-[901px]:top-32">
                <span className="text-[12px] font-black tracking-[.16em] text-sun">FREE CONSULTATION</span>
                <h2 className="mt-2 text-[clamp(22px,2.4vw,30px)] leading-tight font-extrabold tracking-[-0.03em] text-brand">Get free expert consultation</h2>
                <p className="mt-2 text-[15px] leading-[1.7] text-ink/75">Tell us about your requirement for {s.title}. An Aeon expert will call you back within 24 hours.</p>
              </div>
              <aside id="enquire" className="relative scroll-mt-32 overflow-hidden rounded-xl border border-white bg-white shadow-[0_22px_54px_rgba(11,27,77,.16)]">
                <div aria-hidden="true" className="absolute -top-10 -right-10 size-32 rounded-full border border-white/20" />
                <div className="relative flex items-center gap-3 bg-[linear-gradient(135deg,#0248A9,#0a44b8)] px-5 py-3.5 text-white">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-xl text-white ${hue(1)}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <Handshake size={24} />
                  </span>
                  <div className="min-w-0">
                    <b className="block text-[17px] leading-tight tracking-[-0.02em]">Get free expert consultation</b>
                    <p className="mt-0.5 truncate text-[12.5px] text-white/80">About {s.title}</p>
                  </div>
                </div>
                <div className="p-5 max-[560px]:p-4">
                  <LeadForm
                    fields={fields}
                    kind="contact"
                    extra={{ service: s.title }}
                    formName="Service page form"
                    className="gap-3"
                    submitLabel="Get started"
                    successTitle="Thanks, we got your request"
                    successText="Our team will contact you shortly."
                  />
                </div>
              </aside>
            </section>

            {ctaHtml && (
              <section className="mt-5 overflow-hidden rounded-xl bg-[linear-gradient(135deg,#0b1b4d,#0248A9)] p-7 text-white max-[560px]:p-5">
                <RichContent html={ctaBody} className="text-[15px] text-white/85 [&_p.cta-close]:!text-[16.5px] [&_p.cta-close]:font-extrabold [&_p.cta-close]:!text-white [&_h3]:mt-1 [&_h3]:text-[clamp(22px,2.6vw,32px)] [&_h3]:leading-tight [&_h3]:!text-white [&_h4]:mt-0 [&_h4]:!border-0 [&_h4]:!pl-0 [&_h4]:text-[13px] [&_h4]:font-black [&_h4]:tracking-[.16em] [&_h4]:!text-sun [&_strong]:text-[18px] [&_strong]:!text-sun [&_p]:text-white/85" />
                <div className="mt-5 flex flex-wrap gap-3 max-[560px]:grid">
                  <Link href={GET_IN_TOUCH} className={btnYellow}>{ctaBtns[0] ?? "Request a call back"} <ArrowRight size={15} /></Link>
                  <Link href={GET_IN_TOUCH} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/40 px-5 text-[14px] font-bold hover:bg-white/10">{ctaBtns[1] ?? "Talk to our experts"}</Link>
                </div>
              </section>
            )}

            {similar.length > 0 && (
              <section className="mt-10" aria-labelledby="similar">
                <h2 id="similar" className="text-[20px] font-extrabold tracking-[-0.02em]">Other services in {groupLabel}</h2>
                <ul className="mt-4 grid grid-cols-3 gap-3 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
                  {similar.map((x) => (
                    <li key={x.slug}>
                      <Link href={`/services/${x.slug}`} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-white px-4 py-3 text-[14px] font-semibold transition hover:border-brand hover:text-brand">
                        <span className="min-w-0 truncate">{x.title}</span>
                        <ArrowRight size={15} className="shrink-0 text-brand" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {!ctaHtml && (
              <div className="mt-10 grid grid-cols-[1fr_auto] items-center gap-4 rounded-lg bg-[linear-gradient(135deg,#0b1b4d,#16327f)] p-6 text-white max-[700px]:grid-cols-1">
                <div>
                  <b className="block text-[19px] tracking-[-0.02em]">Still have questions about {s.title}?</b>
                  <p className="mt-1 text-[14px] text-white/70">Talk to our team. We will explain the process in simple words.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={GET_IN_TOUCH} className={btnYellow}>Request a call back <ArrowRight size={15} /></Link>
                  <Link href="mailto:support@aeoncorporate.com" className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/30 px-5 text-[14px] font-bold hover:bg-white/10"><Mail size={16} /> Email us</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Small screens: always-visible call-back button */}
      <div data-bottom-bar className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 p-3 backdrop-blur min-[1025px]:hidden">
        <Link href={GET_IN_TOUCH} className={`${btnBlue} w-full`}>
          Request a call back <ArrowRight size={16} />
        </Link>
      </div>
    </main>
  )
}
