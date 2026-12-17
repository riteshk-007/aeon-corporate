import Image from "next/image"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { InsightsList } from "@/components/insights/insights-list"
import { HashRedirect } from "@/components/insights/hash-redirect"
import { JsonLd } from "@/components/site/json-ld"
import { SectionShapes } from "@/components/site/section-shapes"
import { ColorIcon, Eyebrow, wrap } from "@/components/site/ui"
import { getPublications, type PublicPublication } from "@/lib/publications"
import { breadcrumbLd } from "@/lib/seo"
import { cn } from "@/lib/utils"

export type Shelf = "all" | "articles" | "newsletters" | "e-books"

const TABS: { id: Shelf; href: string; label: string; icon: string; from: string; to: string }[] = [
  { id: "articles", href: "/aeon-insights/articles", label: "Articles", icon: "folder", from: "#1a6fe0", to: "#0248A9" },
  { id: "newsletters", href: "/aeon-insights/newsletters", label: "Newsletter", icon: "email", from: "#ff9a52", to: "#FD6902" },
  { id: "e-books", href: "/aeon-insights/e-books", label: "E-Books", icon: "license", from: "#1fa86a", to: "#0e7a4a" },
  { id: "all", href: "/aeon-insights", label: "All Insights", icon: "network", from: "#7a5af8", to: "#4b2fd0" },
]

const COPY: Record<Shelf, { title: React.ReactNode; text: string; type?: PublicPublication["type"] }> = {
  all: {
    title: <>Insights That Keep You <span className="text-sun">Ahead.</span></>,
    text: "Curated insights on the latest legal developments, regulatory changes, corporate updates and emerging business trends.",
  },
  articles: { title: <>Articles</>, text: "Our views on legal developments, regulatory changes and corporate updates.", type: "article" },
  newsletters: { title: <>Aeon Express <span className="text-sun">Newsletter</span></>, text: "Every issue of our newsletter, in one place.", type: "newsletter" },
  "e-books": { title: <>E-<span className="text-sun">Books</span></>, text: "Downloadable guides you can read and keep.", type: "ebook" },
}

/** One insights page: Articles, Newsletter, E-Books or everything together. */
export async function InsightsListing({ shelf }: { shelf: Shelf }) {
  const all = await getPublications()
  const copy = COPY[shelf]
  const items = copy.type ? all.filter((p) => p.type === copy.type) : all
  const path = TABS.find((t) => t.id === shelf)!.href
  const label = TABS.find((t) => t.id === shelf)!.label
  return (
    <main id="top" className="relative overflow-x-clip pt-[124px] pb-24 max-[1024px]:pt-[110px] max-[560px]:pt-[92px] min-[1025px]:pt-[164px]">
      <SectionShapes variant="a" />
      {shelf === "all" && <HashRedirect />}
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Aeon Insights", path: "/aeon-insights" }, ...(shelf === "all" ? [] : [{ name: label, path }])])} />
      <div className={wrap}>
        <header className="grid grid-cols-[1.4fr_1fr] items-center gap-8 rounded-xl bg-[linear-gradient(135deg,#eaf3ff,#cfe5ff_60%,#dcebff)] px-12 py-7 max-[900px]:grid-cols-1 max-[900px]:px-6">
          <div>
            <nav aria-label="Breadcrumb" className="mb-4 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-[13px] font-semibold text-mute">
              <Link href="/" className="hover:text-brand">Home</Link>
              <ChevronRight size={14} className="text-brand/50" />
              {shelf === "all" ? (
                <span className="text-brand" aria-current="page">Aeon Insights</span>
              ) : (
                <>
                  <Link href="/aeon-insights" className="hover:text-brand">Aeon Insights</Link>
                  <ChevronRight size={14} className="text-brand/50" />
                  <span className="text-brand" aria-current="page">{label}</span>
                </>
              )}
            </nav>
            <Eyebrow>AEON INSIGHTS</Eyebrow>
            <h1 className="text-[clamp(28px,3.4vw,42px)] leading-[1.1] font-extrabold tracking-[-0.04em] text-brand">{copy.title}</h1>
            <p className="mt-3 max-w-[560px] text-[15px] leading-[1.7] text-ink/75">{copy.text}</p>
          </div>
          <Image src="/illustrations/hero/insights-vector.webp" alt="" width={1200} height={900} priority sizes="(max-width: 900px) 90vw, 420px" className="mx-auto h-auto w-full max-w-[400px] object-contain mix-blend-multiply max-[900px]:max-w-[320px]" />
        </header>

        <nav aria-label="Insight types" className="sticky top-[84px] z-20 mt-6 grid grid-cols-4 gap-2 rounded-2xl border border-line bg-white/95 p-2 shadow-[0_10px_28px_rgba(11,27,77,.1)] backdrop-blur max-[700px]:static max-[700px]:grid-cols-2 min-[1025px]:top-[100px]">
          {TABS.map((t) => {
            const on = t.id === shelf
            return (
              <Link
                key={t.id}
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex items-center justify-center gap-2.5 rounded-xl border px-3 py-3 text-[14.5px] font-extrabold transition max-[560px]:flex-col max-[560px]:gap-1.5 max-[560px]:px-2 max-[560px]:py-3 max-[560px]:text-[13.5px]",
                  on ? "border-transparent text-white shadow-[0_10px_22px_rgba(2,72,169,.25)]" : "border-line bg-white text-ink hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_10px_22px_rgba(2,72,169,.12)]",
                )}
                style={on ? { background: `linear-gradient(135deg, ${t.from}, ${t.to})` } : undefined}
              >
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-white ring-2 max-[560px]:size-9"
                  style={{ ["--tw-ring-color" as string]: on ? "rgba(255,255,255,.7)" : t.from + "55", background: on ? "#fff" : t.from + "1a" }}
                >
                  <ColorIcon name={t.icon} size={24} />
                </span>
                {t.label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-10">
          {items.length ? (
            <InsightsList
              items={items.map((p) => ({
                slug: p.slug,
                type: p.type,
                title: p.title,
                category: p.category,
                excerpt: p.excerpt,
                coverUrl: p.coverUrl,
                fileUrl: p.fileUrl,
                pdfOnly: p.type !== "ebook" && !p.bodyHtml && !!p.fileUrl,
                publishedAt: p.publishedAt,
              }))}
            />
          ) : (
            <p className="mt-4 inline-flex rounded-full bg-[#fff4ec] px-4 py-2 text-[13px] font-bold text-sun">Coming soon</p>
          )}
        </div>
      </div>
    </main>
  )
}
