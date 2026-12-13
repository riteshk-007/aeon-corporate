import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BadgeCheck, CalendarDays, ChevronRight, Download, FileText } from "lucide-react"
import { PublicationCard } from "@/components/insights/cards"
import { ShareBar } from "@/components/insights/share-bar"
import { RichContent } from "@/components/editor/rich-content"
import { SectionShapes } from "@/components/site/section-shapes"
import { btnBlue, btnOutline, wrap } from "@/components/site/ui"
import type { PublicPublication } from "@/lib/publications"
import { formatDate } from "@/lib/publications-shared"
import { GET_IN_TOUCH } from "@/lib/site-data"
import { cn } from "@/lib/utils"

/** An e-book's page: the book cover, its details and the download. */
export function EbookView({ book, html, related, url }: { book: PublicPublication; html: string; related: PublicPublication[]; url: string }) {
  const download = book.fileUrl && (
    <a href={book.fileUrl} target="_blank" rel="noopener" className={cn(btnBlue, "h-13 px-7 text-[15px]")}>
      Download E-Book <Download size={18} />
    </a>
  )
  return (
    <main id="top" className="overflow-x-clip pb-20">
      <header className="relative overflow-hidden bg-[linear-gradient(150deg,#eaf3ff,#cfe5ff_55%,#fdf3e8)] pt-[124px] pb-14 min-[1025px]:pt-[164px] max-[1024px]:pt-[110px] max-[560px]:pt-[92px] max-[560px]:pb-10">
        <SectionShapes variant="a" />
        <div className={cn(wrap, "relative")}>
          <nav aria-label="Breadcrumb" className="mb-8 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-[13px] font-semibold text-mute">
            <Link href="/" className="hover:text-brand">Home</Link>
            <ChevronRight size={14} className="text-brand/50" />
            <Link href="/aeon-insights" className="hover:text-brand">Aeon Insights</Link>
            <ChevronRight size={14} className="text-brand/50" />
            <Link href="/aeon-insights#e-books" className="text-brand">E-Books</Link>
          </nav>
          <div className="grid grid-cols-[minmax(0,320px)_minmax(0,1fr)] items-center gap-14 max-[860px]:grid-cols-1 max-[860px]:gap-9">
            <div className="relative mx-auto aspect-[3/4] w-full max-w-[320px] max-[860px]:max-w-[230px]">
              <span aria-hidden="true" className="absolute inset-0 translate-x-4 translate-y-3 rounded-r-xl bg-white shadow-[0_20px_40px_rgba(11,27,77,.18)]" />
              {book.coverUrl && (
                <Image src={book.coverUrl} alt={`Cover of ${book.title}`} fill priority sizes="320px" className="rounded-l-sm rounded-r-xl object-cover shadow-[14px_22px_44px_rgba(11,27,77,.3)]" unoptimized />
              )}
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-3 bg-[linear-gradient(90deg,rgba(0,0,0,.28),transparent)]" />
            </div>
            <div className="min-w-0 max-[860px]:text-center">
              {book.category && <p className="mb-3"><span className="inline-block rounded-full bg-sun px-3.5 py-1 text-[12px] font-bold text-white">{book.category}</span></p>}
              <h1 className="text-[clamp(28px,4vw,48px)] leading-[1.1] font-extrabold tracking-[-0.035em] text-brand">{book.title}</h1>
              {book.excerpt && <p className="mt-4 max-w-[620px] text-[16.5px] leading-[1.75] text-ink/75 max-[860px]:mx-auto">{book.excerpt}</p>}
              <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] font-semibold text-ink/70 max-[860px]:justify-center">
                <li className="flex items-center gap-1.5"><CalendarDays size={15} className="text-sun" /> <time dateTime={book.publishedAt}>{formatDate(book.publishedAt)}</time></li>
                {book.fileUrl && <li className="flex items-center gap-1.5"><FileText size={15} className="text-sun" /> PDF</li>}
                <li className="flex items-center gap-1.5"><BadgeCheck size={15} className="text-sun" /> By Team Aeon Corporate</li>
              </ul>
              <div className="mt-7 flex flex-wrap gap-3 max-[860px]:justify-center">
                {download}
                <Link href={GET_IN_TOUCH} className={btnOutline}>Speak to an expert</Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      <article className={cn(wrap, "mt-12 max-w-[860px]")}>
        {html && <RichContent html={html} className="article-body" />}
        {html && download && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[linear-gradient(150deg,#0b1b4d,#0248A9)] p-7 text-white max-[560px]:p-5">
            <p className="text-[18px] font-extrabold">Keep a copy of this e-book</p>
            <a href={book.fileUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-lg bg-sun px-6 py-3 text-[14px] font-bold text-white">
              Download PDF <Download size={16} />
            </a>
          </div>
        )}
        <div className="mt-10 border-y border-line py-6"><ShareBar url={url} title={book.title} /></div>
        <p className="mt-8 text-[13.5px] leading-[1.75] text-mute italic">
          This e-book is for general informational purposes only and does not constitute legal advice. For guidance specific to your requirements, please{" "}
          <Link href={GET_IN_TOUCH} className="font-bold text-brand not-italic underline underline-offset-2">speak to our expert</Link>.
        </p>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related" className={cn(wrap, "mt-16")}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="related" className="text-[26px] font-extrabold tracking-[-0.03em] text-brand">Related Posts</h2>
            <Link href="/aeon-insights#all-insights" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-brand">All Insights <ArrowRight size={14} /></Link>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-6 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1">
            {related.map((a) => <PublicationCard key={a.slug} item={a} />)}
          </div>
        </section>
      )}
    </main>
  )
}
