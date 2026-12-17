import type { Metadata } from "next"
import { Playfair_Display } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, BadgeCheck, CalendarDays, ChevronRight, Clock, Download } from "lucide-react"
import { PublicationCard } from "@/components/insights/cards"
import { EbookView } from "@/components/insights/ebook-view"
import { ShareBar } from "@/components/insights/share-bar"
import { RichContent } from "@/components/editor/rich-content"
import { JsonLd } from "@/components/site/json-ld"
import { btnBlue, btnOutline, wrap } from "@/components/site/ui"
import { getPublications } from "@/lib/publications"
import { PUBLICATION_TYPES, formatDate, publicationHref } from "@/lib/publications-shared"
import { SITE_URL, breadcrumbLd, pageMetadata } from "@/lib/seo"
import { GET_IN_TOUCH } from "@/lib/site-data"
import { cn } from "@/lib/utils"

/** Magazine serif for the headline, drop cap and pull quote only; reading text stays in the site font. */
const serif = Playfair_Display({ subsets: ["latin"], display: "swap" })

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = (await getPublications()).find((a) => a.slug === slug)
  if (!article) return {}
  return pageMetadata({ title: article.title, description: article.excerpt, path: publicationHref(article), image: article.coverUrl })
}

/** Gives every main heading an id and returns them for the "On this page" list. */
function withContents(html: string) {
  const items: { id: string; text: string }[] = []
  const out = html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (_m, attrs: string, inner: string) => {
    const id = `part-${items.length + 1}`
    const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim()
    items.push({ id, text })
    return `<h2 id="${id}"${attrs}>${inner}</h2>`
  })
  return { html: out, items }
}

const plain = (html: string) =>
  html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim()

function pullQuote(html: string) {
  const own = html.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/)
  if (own) return plain(own[1])
  const last = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => plain(m[1])).filter((t) => t.length > 80).pop()
  const sentence = last?.match(/^.{40,220}?[.?!](?=\s|$)/)?.[0]
  return sentence ?? ""
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const all = await getPublications()
  const article = all.find((a) => a.slug === slug)
  if (!article) notFound()

  const kind = PUBLICATION_TYPES[article.type]
  const section = article.type === "article" ? "articles" : article.type === "newsletter" ? "newsletters" : "e-books"
  const minutes = Math.max(1, Math.round(article.bodyHtml.replace(/<[^>]+>/g, " ").split(/\s+/).length / 220))
  // "#download" buttons placed in the text always point at the current PDF.
  const { html, items } = withContents(article.bodyHtml.replace(/href="#download"/g, `href="${article.fileUrl}"`))
  // Same type first, then anything else.
  const others = all.filter((a) => a.slug !== slug)
  const related = [...others.filter((a) => a.type === article.type), ...others.filter((a) => a.type !== article.type)].slice(0, 3)
  const url = `${SITE_URL}${publicationHref(article)}`

  if (article.type === "ebook") {
    return <EbookView book={article} html={html} related={related} url={url} />
  }

  const quote = pullQuote(article.bodyHtml)
  // One block per main heading, so two-column reading never needs long scrolling back up.
  const parts = html.split(/(?=<h2 )/).map((part) => {
    const head = part.match(/^<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/)
    const rest = head ? part.slice(head[0].length) : part
    return { id: head?.[1], title: head ? plain(head[2]) : "", html: rest, columns: plain(rest.replace(/<table[\s\S]*?<\/table>/g, "")).length > 650 }
  })
  const label = "text-[12px] font-bold tracking-[.24em] uppercase"

  return (
    <main id="top" className="overflow-x-clip bg-[#f7f8fb] pt-[124px] pb-20 min-[1025px]:pt-[156px] max-[1024px]:pt-[108px] max-[560px]:pt-[90px]">
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Aeon Insights", path: "/aeon-insights" },
          { name: article.title, path: publicationHref(article) },
        ])}
      />

      <div className={cn(wrap, "relative")}>
        {/* large faint masthead running down the right edge */}
        <span aria-hidden="true" className={cn(serif.className, "pointer-events-none absolute top-40 -right-4 hidden text-[150px] leading-none font-bold whitespace-nowrap text-brand/[.06] select-none [writing-mode:vertical-rl] min-[1360px]:-right-24 min-[1360px]:block")}>
          aeon insights
        </span>

        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-semibold text-mute">
          <Link href="/" className="hover:text-brand">Home</Link>
          <ChevronRight size={13} />
          <Link href="/aeon-insights" className="hover:text-brand">Aeon Insights</Link>
          <ChevronRight size={13} />
          <Link href={`/aeon-insights/${section}`} className="text-brand">{kind.plural}</Link>
        </nav>

        <header className="mt-6">
          <div className="grid grid-cols-[minmax(0,1fr)_240px] items-end gap-10 max-[900px]:grid-cols-1 max-[900px]:gap-5">
            <h1 className={cn(serif.className, "text-[clamp(32px,4.9vw,64px)] leading-[1.04] font-semibold tracking-[-0.015em] text-brand")}>
              {article.title}
            </h1>
            <div className="pb-2 max-[900px]:pb-0">
              <p className="text-[13px] leading-[1.8] font-semibold tracking-[.08em] text-ink uppercase">
                Proactive advisory.
                <br />
                Dedicated handholding.
              </p>
              <span aria-hidden="true" className="mt-3 block h-[3px] w-32 bg-sun" />
            </div>
          </div>
          <p className={cn(label, "mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink/70")}>
            {article.category && <span className="text-sun">{article.category}</span>}
            <span aria-hidden="true">·</span>
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            <span aria-hidden="true">·</span>
            <span>{minutes} min read</span>
          </p>
        </header>

        {article.coverUrl && (
          <div className="relative mt-6 aspect-[21/9] w-full overflow-hidden rounded-sm max-[700px]:aspect-[16/10]">
            <Image src={article.coverUrl} alt="" fill priority sizes="(max-width: 1200px) 100vw, 1200px" className="object-cover" unoptimized />
          </div>
        )}

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)_270px] items-start gap-10 max-lg:grid-cols-1">
          <article className="min-w-0">
            {parts.map((part, i) => (
              <section key={part.id ?? i} id={part.id} className={cn("scroll-mt-36", part.title && "mt-10 border-t border-ink/15 pt-7")}>
                {part.title && (
                  <h2 className={cn(serif.className, "mb-5 max-w-[720px] text-[clamp(22px,2.4vw,30px)] leading-[1.2] font-semibold text-brand")}>{part.title}</h2>
                )}
                <RichContent html={part.html} className={cn("mag", part.columns && "mag-cols", i === 0 && "mag-intro")} />
              </section>
            ))}

            {article.fileUrl && (
              <a href={article.fileUrl} target="_blank" rel="noopener" className={cn(btnBlue, "mt-8")}>
                Download PDF <Download size={16} />
              </a>
            )}
          </article>

          <aside className="sticky top-32 grid gap-6 max-lg:static">
            {quote && (
              <figure className="bg-[#e6eefb] p-6">
                <span aria-hidden="true" className={cn(serif.className, "block h-10 text-[70px] leading-none font-bold text-sun")}>&ldquo;</span>
                <blockquote className="mt-2 text-[13.5px] leading-[1.9] font-semibold tracking-[.07em] text-ink uppercase">{quote}</blockquote>
                <span aria-hidden="true" className="mt-5 block h-px w-20 bg-ink/60" />
              </figure>
            )}
            {items.length > 1 && (
              <nav aria-label="In this article" className="border-l border-ink/20 pl-5 max-lg:hidden">
                <p className={cn(label, "mb-3 text-ink")}>In this article</p>
                <ol className="grid list-decimal gap-2.5 pl-4 text-[13.5px] leading-[1.45] text-mute marker:font-bold marker:text-sun">
                  {items.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="hover:text-brand">{item.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </aside>
        </div>

        {/* page foot, like a magazine folio */}
        <div className="mt-12 flex items-center gap-4">
          <span className={cn(serif.className, "text-[26px] leading-none font-bold text-brand")}>aeon</span>
          <span aria-hidden="true" className="h-px flex-1 bg-ink/30" />
          <span className="text-[12px] font-semibold tracking-[.2em] text-mute uppercase">{kind.label}</span>
        </div>

        <div className="relative left-1/2 mt-10 w-screen -translate-x-1/2 px-4 sm:px-8 lg:px-12">
          <div className="border-y border-line py-6">
            <ShareBar url={url} title={article.title} />
          </div>

          <aside aria-labelledby="author" className="mt-8 overflow-hidden border border-line bg-white shadow-[0_14px_36px_rgba(11,27,77,.08)]">
            <span aria-hidden="true" className="block h-1.5 bg-[linear-gradient(90deg,#0248A9,#00b4ff,#FD6902)]" />
            <div className="p-7 max-[560px]:p-5">
              <h2 id="author" className="text-[18px] font-extrabold text-ink">About the Author</h2>
              <Image src="/aeon-express.png" alt="Aeon Express" width={640} height={89} sizes="200px" className="mt-4 h-auto w-[200px]" />
              <p className="mt-4 text-[15px] font-extrabold text-brand">Team Aeon Corporate</p>
              <a href="mailto:support@aeoncorporate.com" className="text-[14px] font-semibold text-brand hover:underline">support@aeoncorporate.com</a>
              <div className="mt-3 grid gap-3 text-[14.5px] leading-[1.75] text-mute">
                <p>
                  We provide integrated business advisory and professional support services to clients across diverse industries and
                  geographies. Our expertise spans corporate laws, legal and financial advisory, startup assistance, regulatory assistance
                  and outsourced business support, delivered through flexible engagement models, including retainership arrangements.
                </p>
                <p>We absorb your day-to-day procedural stress and make you free to focus on strategic growth and long term sustainability.</p>
              </div>
              <Link href="/about" className={cn(btnOutline, "mt-5")}>
                About Aeon Corporate <ArrowRight size={16} />
              </Link>
              <p className="mt-6 flex items-center justify-end gap-3 border-t border-line pt-5 text-[13.5px] text-mute">
                <span className="text-right">
                  Reviewed by
                  <strong className="flex items-center justify-end gap-1 text-[14.5px] text-ink">
                    Dev Kumar Panda <BadgeCheck size={16} className="text-brand" />
                  </strong>
                </span>
                <Image src="/photos/team/dev-kumar-panda.jpg" alt="" width={44} height={44} className="size-11 rounded-full object-cover object-top" />
              </p>
            </div>
          </aside>

          <aside aria-labelledby="questions" className="mt-8 bg-[linear-gradient(135deg,#eaf3ff,#cfe5ff_60%,#dcebff)] p-7 max-[560px]:p-5">
            <h2 id="questions" className="text-[22px] font-extrabold tracking-[-0.02em] text-brand">Questions about this topic?</h2>
            <p className="mt-2 text-[15px] text-ink/75">Tell us what you are working on and we will connect to our expert.</p>
            <Link href={GET_IN_TOUCH} className={cn(btnBlue, "mt-5")}>
              Get in Touch <ArrowRight size={16} />
            </Link>
          </aside>

          <p className="mt-8 text-[13.5px] leading-[1.75] text-mute italic">
            This article is for general informational purposes only and does not constitute legal advice. For guidance specific to your
            requirements, please{" "}
            <Link href={GET_IN_TOUCH} className="font-bold text-brand not-italic underline underline-offset-2">speak to our expert</Link>.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className={cn(wrap, "mt-16")}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="related" className="text-[26px] font-extrabold tracking-[-0.03em] text-brand">Related Posts</h2>
            <Link href="/aeon-insights" className="text-[14px] font-bold text-brand underline underline-offset-4">All Insights</Link>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-6 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1">
            {related.map((a) => <PublicationCard key={a.slug} item={a} />)}
          </div>
        </section>
      )}
    </main>
  )
}
