"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BookOpen, FileText, Loader2, Mail, RotateCcw, Search, X } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PUBLICATION_TYPES, formatDate, publicationHref, type PublicationType } from "@/lib/publications-shared"
import type { InsightFacets, InsightItem, InsightResult } from "@/lib/insights-search"
import type { InsightFilters } from "@/lib/insights-params"
import { cn } from "@/lib/utils"

const ALL = "__all"

const TAG = {
  article: { icon: FileText, tone: "bg-[#fff1e6] text-[#c24e00]" },
  newsletter: { icon: Mail, tone: "bg-[#fff1e6] text-[#c24e00]" },
  ebook: { icon: BookOpen, tone: "bg-[#fff1e6] text-[#c24e00]" },
}

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title A to Z" },
]

function Row({ item }: { item: InsightItem }) {
  const book = item.type === "ebook"
  const { icon: Icon, tone } = TAG[item.type]
  const action = item.pdfOnly ? "Read PDF" : item.type === "article" ? "Read article" : book ? "View e-book" : "Read"
  const cls =
    "group grid grid-cols-[260px_minmax(0,1fr)] items-stretch overflow-hidden border-y border-line bg-white transition duration-200 hover:border-brand/40 hover:shadow-[0_14px_32px_rgba(11,27,77,.1)] max-[700px]:grid-cols-1"
  const body = (
    <>
      <span className="relative block min-h-[150px] overflow-hidden bg-[linear-gradient(160deg,#eaf3ff,#cfe5ff)] max-[700px]:aspect-[16/9] max-[700px]:min-h-0">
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

function Pick({ label, value, onChange, options, className }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string }) {
  return (
    <Select items={options} value={value} onValueChange={(v) => onChange(String(v))}>
      <SelectTrigger aria-label={label} className={cn("h-9 rounded-md border-line bg-white px-2.5 text-[13px] font-semibold text-ink data-[size=default]:h-9", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className="min-w-44">
        {options.map((o) => <SelectItem key={o.value} value={o.value} className="text-[13px]">{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

/**
 * Insights list: search (debounced, asks the server), filters and sort. The server returns 20 at a time and
 * the next 20 load as you scroll. `type` is fixed on the Articles / Newsletter / E-Books pages and is a filter
 * on the "All Insights" page.
 */
export function InsightsList({ initial, filters, type: fixedType }: { initial: InsightResult; filters: InsightFilters; type: PublicationType | "" }) {
  const [q, setQ] = useState(filters.q)
  const [type, setType] = useState<string>(filters.type || ALL)
  const [category, setCategory] = useState(filters.topic || ALL)
  const [year, setYear] = useState(filters.year || ALL)
  const [sort, setSort] = useState(filters.sort)
  const [items, setItems] = useState(initial.items)
  const [total, setTotal] = useState(initial.total)
  const [hasMore, setHasMore] = useState(initial.hasMore)
  const [facets, setFacets] = useState<InsightFacets>(initial.facets)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [debounced, setDebounced] = useState(filters.q)
  const page = useRef(1)
  const busy = useRef(false)
  const ctrl = useRef<AbortController | null>(null)
  const first = useRef(true)
  const end = useRef<HTMLDivElement>(null)

  // wait for a pause in typing before asking the server
  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 300)
    return () => clearTimeout(t)
  }, [q])

  // keep the address in step with the search, so a copied link opens the same results
  useEffect(() => {
    const sp = new URLSearchParams()
    if (debounced) sp.set("q", debounced)
    if (!fixedType && type !== ALL) sp.set("type", type)
    if (category !== ALL) sp.set("topic", category)
    if (year !== ALL) sp.set("year", year)
    if (sort !== "newest") sp.set("sort", sort)
    const qs = sp.toString()
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`)
  }, [debounced, fixedType, type, category, year, sort])

  const params = useCallback(
    (p: number) => {
      const sp = new URLSearchParams({ page: String(p), sort })
      if (debounced) sp.set("q", debounced)
      const t = fixedType || (type !== ALL ? type : "")
      if (t) sp.set("type", t)
      if (category !== ALL) sp.set("category", category)
      if (year !== ALL) sp.set("year", year)
      return sp
    },
    [debounced, fixedType, type, category, year, sort],
  )

  const load = useCallback(
    async (p: number) => {
      ctrl.current?.abort()
      const c = new AbortController()
      ctrl.current = c
      busy.current = true
      setLoading(true)
      setFailed(false)
      try {
        const res = await fetch(`/api/insights?${params(p)}`, { signal: c.signal })
        if (!res.ok) throw new Error("bad status")
        const data = (await res.json()) as InsightResult
        page.current = p
        setItems((prev) => (p === 1 ? data.items : [...prev, ...data.items.filter((n) => !prev.some((o) => o.slug === n.slug))]))
        setTotal(data.total)
        setHasMore(data.hasMore)
        setFacets(data.facets)
      } catch (e) {
        if ((e as Error).name !== "AbortError") setFailed(true)
      } finally {
        if (ctrl.current === c) {
          busy.current = false
          setLoading(false)
        }
      }
    },
    [params],
  )

  // any change of search or filters starts again from page 1
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    load(1)
  }, [load])

  useEffect(() => {
    const el = end.current
    if (!el || !hasMore) return
    const io = new IntersectionObserver((e) => e[0].isIntersecting && !busy.current && load(page.current + 1), { rootMargin: "400px" })
    io.observe(el)
    return () => io.disconnect()
  }, [hasMore, items.length, load])

  const filtered = category !== ALL || year !== ALL || sort !== "newest" || (!fixedType && type !== ALL) || q !== ""
  const reset = () => {
    setQ("")
    setDebounced("")
    setType(ALL)
    setCategory(ALL)
    setYear(ALL)
    setSort("newest")
  }

  const typeOptions = [{ value: ALL, label: "All types" }, ...(Object.keys(PUBLICATION_TYPES) as PublicationType[]).map((k) => ({ value: k, label: PUBLICATION_TYPES[k].label }))]
  const categoryOptions = [{ value: ALL, label: "All topics" }, ...facets.categories.map((c) => ({ value: c.name, label: `${c.name} (${c.count})` }))]
  const yearOptions = [{ value: ALL, label: "Any year" }, ...facets.years.map((y) => ({ value: String(y.year), label: `${y.year} (${y.count})` }))]

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 max-[700px]:grid max-[700px]:grid-cols-2">
        <label className="relative block min-w-[220px] flex-1 max-[700px]:col-span-2">
          <span className="sr-only">Search insights</span>
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-brand" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, topic or keyword"
            className="h-9 w-full rounded-md border border-line bg-white pr-9 pl-9 text-[13.5px] font-medium text-ink outline-none transition placeholder:text-mute/70 focus:border-brand focus:ring-2 focus:ring-brand/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-mute hover:bg-pale hover:text-brand">
              <X size={14} />
            </button>
          )}
        </label>
        {!fixedType && <Pick label="Type" value={type} onChange={setType} options={typeOptions} className="min-w-[120px] max-[700px]:w-full" />}
        <Pick label="Topic" value={category} onChange={setCategory} options={categoryOptions} className="min-w-[130px] max-[700px]:w-full" />
        <Pick label="Year" value={year} onChange={setYear} options={yearOptions} className="min-w-[110px] max-[700px]:w-full" />
        <Pick label="Sort by" value={sort} onChange={setSort} options={SORTS} className="min-w-[130px] max-[700px]:w-full" />
      </div>

      <div className="mt-3 flex min-h-8 flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-mute" aria-live="polite">
          {loading && !items.length ? "Searching…" : `Showing ${items.length} of ${total}`}
          {debounced && <> for “{debounced}”</>}
        </p>
        {filtered && (
          <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-bold text-brand hover:bg-pale">
            <RotateCcw size={14} /> Clear all
          </button>
        )}
      </div>

      <div className={cn("mt-2 grid gap-3 transition-opacity", loading && "opacity-60")}>
        {items.map((item) => <Row key={item.slug} item={item} />)}
      </div>

      {!items.length && !loading && (
        <p className="mt-2 rounded-md border border-dashed border-line bg-white px-5 py-10 text-center text-[15px] font-semibold text-mute">
          {failed ? "Could not load. Please try again." : "Nothing matches your search. Try fewer words or clear the filters."}
        </p>
      )}

      {hasMore && (
        <div ref={end} className="mt-6 flex justify-center">
          {loading ? (
            <Loader2 className="animate-spin text-brand" size={22} aria-label="Loading more" />
          ) : (
            <button type="button" onClick={() => load(page.current + 1)} className="rounded-md border border-line bg-white px-5 py-2.5 text-[14px] font-bold text-brand transition hover:border-brand">
              Load more
            </button>
          )}
        </div>
      )}
      {failed && items.length > 0 && <p className="mt-4 text-center text-[13px] font-semibold text-sun">Could not load more. Scroll again to retry.</p>}
    </div>
  )
}
