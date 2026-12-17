"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BookOpen, FileText, Mail, Search, X } from "lucide-react"
import { PUBLICATION_TYPES, formatDate, publicationHref, type PublicationType } from "@/lib/publications-shared"
import { cn } from "@/lib/utils"

/** Only what a row needs: the article body stays on the server. */
export type ListItem = {
  slug: string
  type: PublicationType
  title: string
  category: string
  excerpt: string
  coverUrl: string
  fileUrl: string
  pdfOnly: boolean
  publishedAt: string
}

const PAGE = 20

const TAG = {
  article: { icon: FileText, tone: "bg-[#e6effd] text-brand" },
  newsletter: { icon: Mail, tone: "bg-[#fff1e6] text-[#c24e00]" },
  ebook: { icon: BookOpen, tone: "bg-[#e8e9f3] text-ink" },
}

function Row({ item }: { item: ListItem }) {
  const book = item.type === "ebook"
  const { icon: Icon, tone } = TAG[item.type]
  const action = item.pdfOnly ? "Read PDF" : item.type === "article" ? "Read article" : book ? "View e-book" : "Read"
  const cls =
    "group grid grid-cols-[260px_minmax(0,1fr)] items-stretch overflow-hidden rounded-md border border-line bg-white transition duration-200 hover:border-brand/40 hover:shadow-[0_14px_32px_rgba(11,27,77,.1)] max-[700px]:grid-cols-1"
  const body = (
    <>
      <span className={cn("relative block min-h-[150px] overflow-hidden bg-[linear-gradient(160deg,#eaf3ff,#cfe5ff)] max-[700px]:aspect-[16/9] max-[700px]:min-h-0")}>
        {item.coverUrl ? (
          <Image
            src={item.coverUrl}
            alt=""
            fill
            sizes="(max-width: 700px) 100vw, 260px"
            className={cn("transition duration-500 group-hover:scale-105 motion-reduce:transform-none", book ? "object-contain p-3 drop-shadow-[0_10px_14px_rgba(11,27,77,.25)]" : "object-cover")}
            unoptimized
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-brand/40"><Icon size={40} /></span>
        )}
      </span>
      <span className="flex min-w-0 flex-col justify-center px-6 py-4 max-[700px]:px-4">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-semibold text-mute">
          <span className={cn("inline-flex items-center gap-1.5 rounded-sm px-2.5 py-0.5 font-bold", tone)}>
            <Icon size={12} /> {PUBLICATION_TYPES[item.type].label}
          </span>
          {item.type === "newsletter" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/aeon-express.png" alt="Aeon Express" width={640} height={89} className="h-auto w-[130px] max-[560px]:w-[110px]" />
          )}
          <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
        </span>
        <h3 className="mt-2 text-[19px] leading-[1.25] font-extrabold tracking-[-0.02em] text-ink group-hover:text-brand max-[560px]:text-[17px]">{item.title}</h3>
        {item.excerpt && <span className="mt-1.5 line-clamp-2 text-[14px] leading-[1.6] text-mute">{item.excerpt}</span>}
        <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-extrabold text-brand">
          {action} <ArrowRight size={15} className="transition group-hover:translate-x-1" />
        </span>
      </span>
    </>
  )
  return item.pdfOnly ? (
    <a href={item.fileUrl} target="_blank" rel="noopener" className={cls}>{body}</a>
  ) : (
    <Link href={publicationHref(item)} className={cls}>{body}</Link>
  )
}

/** Search box + one row per insight; the first 20 show at once and more load as you scroll. */
export function InsightsList({ items }: { items: ListItem[] }) {
  const [q, setQ] = useState("")
  const [count, setCount] = useState(PAGE)
  const end = useRef<HTMLDivElement>(null)

  const term = q.trim().toLowerCase()
  const shown = useMemo(
    () => (term ? items.filter((i) => `${i.title} ${i.category} ${i.excerpt}`.toLowerCase().includes(term)) : items),
    [items, term],
  )
  const visible = shown.slice(0, count)
  const more = visible.length < shown.length

  useEffect(() => {
    const el = end.current
    if (!el || !more) return
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setCount((c) => c + PAGE), { rootMargin: "300px" })
    io.observe(el)
    return () => io.disconnect()
  }, [more, visible.length])

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="relative block w-full max-w-[420px] max-[560px]:max-w-none">
          <span className="sr-only">Search insights</span>
          <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-brand" />
          <input
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setCount(PAGE) }}
            placeholder="Search by title or topic"
            className="h-11 w-full rounded-md border border-line bg-white pr-10 pl-10 text-[14.5px] font-medium text-ink outline-none transition placeholder:text-mute/70 focus:border-brand focus:ring-2 focus:ring-brand/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => { setQ(""); setCount(PAGE) }} className="absolute top-1/2 right-2.5 grid size-7 -translate-y-1/2 place-items-center rounded-full text-mute hover:bg-pale hover:text-brand">
              <X size={15} />
            </button>
          )}
        </label>
        <p className="text-[13px] font-semibold text-mute" aria-live="polite">
          {term ? `${shown.length} result${shown.length === 1 ? "" : "s"}` : `${items.length} in total`}
        </p>
      </div>

      {visible.length ? (
        <div className="mt-5 grid gap-3">
          {visible.map((item) => <Row key={item.slug} item={item} />)}
        </div>
      ) : (
        <p className="mt-8 rounded-md border border-dashed border-line bg-white px-5 py-8 text-center text-[15px] font-semibold text-mute">
          Nothing matches “{q}”. Try another word.
        </p>
      )}

      {more && (
        <div ref={end} className="mt-6 flex justify-center">
          <button type="button" onClick={() => setCount((c) => c + PAGE)} className="rounded-md border border-line bg-white px-5 py-2.5 text-[14px] font-bold text-brand transition hover:border-brand">
            Load more
          </button>
        </div>
      )}
    </div>
  )
}
