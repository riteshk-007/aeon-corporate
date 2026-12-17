import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react"
import { getMenu } from "@/lib/menu"
import { categoryPages } from "@/lib/categories"
import { pageMetadata } from "@/lib/seo"
import { GET_IN_TOUCH } from "@/lib/site-data"
import { btnBlue, h2Class, wrap } from "@/components/site/ui"
import { SectionShapes } from "@/components/site/section-shapes"

async function find(slug: string) {
  return categoryPages(await getMenu()).find((p) => p.slug === slug)
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = await find(slug)
  if (!page) return {}
  return pageMetadata({
    title: page.title.toLowerCase() === "services" ? "All Services" : `${page.title.replace(/\s*services$/i, "")} Services`,
    description: `All ${page.title} services from Aeon Corporate: ${page.groups.flatMap((g) => g.links.map((l) => l.label)).slice(0, 8).join(", ")} and more.`,
    path: `/categories/${slug}`,
  })
}

/** Service category page: every service of one menu group, so category cards and links open the right list. */
export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = await find(slug)
  if (!page) notFound()

  return (
    <main id="top" className="relative overflow-x-clip pb-14">
    <SectionShapes variant="b" />
      {/* Full-width hero, same look as the other inner pages */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#9fc8fb_0%,#d3e6fd_55%,#f6efe0_100%)] pt-[120px] pb-12 min-[1025px]:pt-[156px] max-[1024px]:pt-[104px] max-[560px]:pt-[92px] max-[560px]:pb-9">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 size-[420px] rounded-full bg-sun/35 blur-[120px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-[6%] size-[380px] rounded-full bg-white/70 blur-[110px]" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,#0248A9,#00b4ff,#FD6902)]" />
        <div className={`${wrap} relative grid items-center gap-8 min-[900px]:grid-cols-[1fr_1.1fr]`}>
          <div>
          <nav aria-label="Breadcrumb" className="mb-5 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-[13px] font-semibold text-mute">
            <Link href="/" className="hover:text-brand">Home</Link>
            <ChevronRight size={14} className="text-brand/50" />
            <span>{page.parent}</span>
            {page.parent !== page.title && (
              <>
                <ChevronRight size={14} className="text-brand/50" />
                <span className="text-brand" aria-current="page">{page.title}</span>
              </>
            )}
          </nav>
          <h1 className={`${h2Class} text-brand`}>
            {page.title.toLowerCase() === "services" ? "All" : page.title.replace(/\s*services$/i, "")} <span className="text-sun">Services</span>
          </h1>
          <p className="mt-3 max-w-[620px] text-[16px] leading-[1.7] text-ink/80">
            {page.parent === page.title ? `Our services, grouped by area.` : `Our services under ${page.title}.`} Pick the one you need, or talk to our team and we will guide you.
          </p>
          <Link href={GET_IN_TOUCH} className={`${btnBlue} mt-6`}>
            Get in Touch <ArrowRight size={16} />
          </Link>
          </div>
          <Image
            src="/photos/categories/services-all.webp"
            alt="Aeon Corporate advisors supporting legal, finance, startup and cross-border business services"
            width={1376}
            height={768}
            priority
            sizes="(max-width: 899px) 92vw, 640px"
            className="h-auto w-full drop-shadow-[0_18px_30px_rgba(11,27,77,.12)]"
          />
        </div>
      </section>

      {page.groups.map((g, gi) => (
        <section key={`${g.label}-${gi}`} className={`${wrap} mt-10`}>
          {page.groups.length > 1 && (
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-brand">{g.label}</h2>
              {g.href && (
                <Link href={g.href} className="text-[14px] font-bold text-sun hover:underline">
                  Overview <ArrowRight size={14} className="inline" />
                </Link>
              )}
            </div>
          )}
          <ul className="grid grid-cols-3 gap-3 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
            {g.links.map((l, i) => (
              <li key={l.label + i}>
                <Link
                  href={l.href || "/contact-us"}
                  className="group flex h-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-5 py-4 text-[15px] font-bold text-ink shadow-[0_8px_22px_rgba(11,27,77,.05)] transition hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand hover:shadow-[0_16px_34px_rgba(2,72,169,.12)]"
                >
                  <span className="min-w-0">{l.label}</span>
                  <ArrowUpRight size={18} className="shrink-0 text-sun" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
