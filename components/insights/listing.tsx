import Link from "next/link"
import { InsightsList } from "@/components/insights/insights-list"
import { HashRedirect } from "@/components/insights/hash-redirect"
import { JsonLd } from "@/components/site/json-ld"
import { SectionShapes } from "@/components/site/section-shapes"
import { CardHero } from "@/components/site/card-hero"
import { ColorIcon, wrap } from "@/components/site/ui"
import type { PublicPublication } from "@/lib/publications"
import { searchInsights } from "@/lib/insights-search"
import { parseInsightFilters, toInsightQuery } from "@/lib/insights-params"
import { breadcrumbLd } from "@/lib/seo"
import { cn } from "@/lib/utils"

export type Shelf = "all" | "articles" | "newsletters" | "e-books"

const TABS: { id: Shelf; href: string; label: string; icon: string; from: string; to: string }[] = [
  { id: "articles", href: "/aeon-insights/articles", label: "Articles", icon: "folder", from: "#1a6fe0", to: "#0248A9" },
  { id: "newsletters", href: "/aeon-insights/newsletters", label: "Newsletter", icon: "email", from: "#ff9a52", to: "#FD6902" },
  { id: "e-books", href: "/aeon-insights/e-books", label: "E-Books", icon: "license", from: "#1fa86a", to: "#0e7a4a" },
  { id: "all", href: "/aeon-insights", label: "All Insights", icon: "network", from: "#7a5af8", to: "#4b2fd0" },
]

const COPY: Record<Shelf, { title: React.ReactNode; text: string; image: string; type?: PublicPublication["type"] }> = {
  all: {
    title: <>Insights That Keep You <span className="text-sun">Ahead.</span></>,
    text: "Curated insights on the latest legal developments, regulatory changes, corporate updates and emerging business trends.",
    image: "/illustrations/hero/insights-vector.webp",
  },
  articles: { title: <>Articles</>, text: "Our views on legal developments, regulatory changes and corporate updates.", image: "/illustrations/hero/articles-vector.webp", type: "article" },
  newsletters: { title: <>Aeon Express <span className="text-sun">Newsletter</span></>, text: "Every issue of our newsletter, in one place.", image: "/illustrations/hero/newsletters-vector.webp", type: "newsletter" },
  "e-books": { title: <>E-<span className="text-sun">Books</span></>, text: "Downloadable guides you can read and keep.", image: "/illustrations/hero/ebooks-vector.webp", type: "ebook" },
}

/** One insights page: Articles, Newsletter, E-Books or everything together. */
export async function InsightsListing({ shelf, searchParams }: { shelf: Shelf; searchParams?: Record<string, string | string[] | undefined> }) {
  const copy = COPY[shelf]
  const filters = parseInsightFilters(searchParams)
  const initial = await searchInsights(toInsightQuery(filters, copy.type ?? ""))
  const path = TABS.find((t) => t.id === shelf)!.href
  const label = TABS.find((t) => t.id === shelf)!.label
  return (
    <main id="top" className="relative overflow-x-clip pt-[124px] pb-24 max-[1024px]:pt-[110px] max-[560px]:pt-[92px] min-[1025px]:pt-[164px]">
      <SectionShapes variant="a" />
      {shelf === "all" && <HashRedirect />}
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Aeon Insights", path: "/aeon-insights" }, ...(shelf === "all" ? [] : [{ name: label, path }])])} />
      <div className={wrap}>
        <CardHero
          crumbs={shelf === "all" ? [{ label: "Aeon Insights" }] : [{ label: "Aeon Insights", href: "/aeon-insights" }, { label: label }]}
          eyebrow="AEON INSIGHTS"
          title={copy.title}
          text={copy.text}
          image={copy.image}
          blend={shelf === "all"}
        />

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
          {initial.total || initial.facets.categories.length || initial.facets.years.length ? (
            <InsightsList initial={initial} filters={filters} type={copy.type ?? ""} />
          ) : (
            <p className="mt-4 inline-flex rounded-full bg-[#fff4ec] px-4 py-2 text-[13px] font-bold text-sun">Coming soon</p>
          )}
        </div>
      </div>
    </main>
  )
}
