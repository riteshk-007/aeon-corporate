import Image from "next/image"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { BentoGrid } from "@/components/insights/cards"
import { JsonLd } from "@/components/site/json-ld"
import { SectionShapes } from "@/components/site/section-shapes"
import { ColorIcon, Eyebrow, wrap } from "@/components/site/ui"
import { getPublications, type PublicPublication } from "@/lib/publications"
import { breadcrumbLd, pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Aeon Insights: Articles, Newsletters and E-Books",
  description:
    "Aeon Insights: articles, the Aeon Express newsletter and e-books on legal developments, regulatory changes, corporate updates and business trends.",
  path: "/aeon-insights",
  image: "/illustrations/insight-compliance.jpg",
})

const tabs = [
  { id: "articles", label: "Articles", icon: "folder" },
  { id: "newsletters", label: "Newsletter", icon: "email" },
  { id: "e-books", label: "E-Books", icon: "license" },
  { id: "all-insights", label: "All Insights", icon: "network" },
]

const heading = "text-[clamp(24px,3vw,32px)] font-extrabold tracking-[-0.03em] text-brand"
const section = "scroll-mt-32 border-t border-line pt-10 mt-12 first:mt-0"

function Shelf({ items }: { items: PublicPublication[] }) {
  return items.length ? (
    <BentoGrid items={items} />
  ) : (
    <p className="mt-4 inline-flex rounded-full bg-[#fff4ec] px-4 py-2 text-[13px] font-bold text-sun">Coming soon</p>
  )
}

export default async function AeonInsightsPage() {
  const all = await getPublications()
  const of = (type: PublicPublication["type"]) => all.filter((p) => p.type === type)
  return (
    <main id="top" className="relative overflow-x-clip pt-[124px] pb-24 max-[1024px]:pt-[110px] max-[560px]:pt-[92px] min-[1025px]:pt-[164px]">
      <SectionShapes variant="a" />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Aeon Insights", path: "/aeon-insights" }])} />
      <div className={wrap}>
        <header className="grid grid-cols-[1.4fr_1fr] items-center gap-8 rounded-xl bg-[linear-gradient(135deg,#eaf3ff,#cfe5ff_60%,#dcebff)] px-12 py-7 max-[900px]:grid-cols-1 max-[900px]:px-6">
          <div>
            <nav aria-label="Breadcrumb" className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-[13px] font-semibold text-mute">
              <Link href="/" className="hover:text-brand">Home</Link>
              <ChevronRight size={14} className="text-brand/50" />
              <span className="text-brand" aria-current="page">Aeon Insights</span>
            </nav>
            <Eyebrow>AEON INSIGHTS</Eyebrow>
            <h1 className="text-[clamp(28px,3.4vw,42px)] leading-[1.1] font-extrabold tracking-[-0.04em] text-brand">
              Insights That Keep You <span className="text-sun">Ahead.</span>
            </h1>
            <p className="mt-3 max-w-[560px] text-[15px] leading-[1.7] text-ink/75">
              Curated insights on the latest legal developments, regulatory changes, corporate updates and emerging business trends.
            </p>
          </div>
          <Image src="/illustrations/hero/insights-vector.webp" alt="" width={1200} height={900} priority sizes="(max-width: 900px) 90vw, 420px" className="mx-auto h-auto w-full max-w-[400px] object-contain mix-blend-multiply max-[900px]:max-w-[320px]" />
        </header>

        <nav aria-label="Insight types" className="sticky top-[84px] z-20 mt-6 flex gap-2.5 overflow-x-auto rounded-full border border-line bg-white/90 p-2 shadow-[0_10px_28px_rgba(11,27,77,.08)] backdrop-blur [scrollbar-width:none] min-[1025px]:top-[100px]">
          {tabs.map((t) => (
            <a key={t.id} href={`#${t.id}`} className="inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-bold text-ink transition hover:bg-[#eaf3ff] hover:text-brand">
              <ColorIcon name={t.icon} size={20} /> {t.label}
            </a>
          ))}
        </nav>

        <div className="mt-10">
          <section id="articles" className={section}>
            <h2 className={heading}>Articles</h2>
            <Shelf items={of("article")} />
          </section>

          <section id="newsletters" className={section}>
            <h2 className={heading}>Newsletter</h2>
            <Shelf items={of("newsletter")} />
          </section>

          <section id="e-books" className={section}>
            <h2 className={heading}>E-Books</h2>
            <Shelf items={of("ebook")} />
          </section>

          <section id="all-insights" className={section}>
            <h2 className={heading}>All Insights</h2>
            <Shelf items={all} />
          </section>
        </div>
      </div>
    </main>
  )
}
