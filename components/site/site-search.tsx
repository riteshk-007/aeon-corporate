"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowUpRight, Loader2, Search, X } from "lucide-react"
import { GET_IN_TOUCH } from "@/lib/site-data"

const POPULAR = ["Trademark", "GST", "FEMA", "Company Registration", "POSH", "Shareholder", "Due Diligence", "Virtual CFO", "Startup"]

type Result = { slug: string; title: string; category: string }

/** Header search: an icon that opens a dialog and looks up the real service pages as you type. */
export function SiteSearch() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Result[]>([])
  const [searching, setSearching] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const term = query.trim()

  const close = () => {
    setOpen(false)
    setQuery("")
    setResults([])
  }

  // Debounced lookup; a newer keystroke cancels the previous request.
  useEffect(() => {
    if (term.length < 2) {
      setResults([])
      setSearching(false)
      return
    }
    setSearching(true)
    const ctrl = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/services/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        const data = await res.json()
        setResults(data.results ?? [])
        setActive(0)
        setSearching(false)
      } catch (e) {
        if ((e as Error).name !== "AbortError") setSearching(false)
      }
    }, 300)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [term])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close()
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = ""
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const go = (r: Result) => {
    close()
    router.push(`/services/${r.slug}`)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search services"
        className="grid size-10 place-items-center rounded-full border border-line bg-white text-brand transition hover:border-brand/40 hover:bg-pale"
      >
        <Search size={18} />
      </button>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center bg-ink/55 p-3 pt-[10vh] backdrop-blur-sm max-[560px]:p-2 max-[560px]:pt-[72px]" onClick={close}>
          <div role="dialog" aria-modal="true" aria-label="Search services" className="w-[min(640px,100%)] overflow-hidden rounded-xl bg-white shadow-[0_30px_90px_rgba(0,0,0,.35)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search size={20} className="shrink-0 text-brand" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
                  if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
                  if (e.key === "Enter" && results[active]) go(results[active])
                }}
                placeholder="Search services…"
                aria-label="Search services"
                className="h-14 min-w-0 flex-1 bg-transparent text-[16px] max-[560px]:h-12 text-ink outline-none placeholder:text-mute"
              />
              {searching && <Loader2 size={18} className="animate-spin text-mute" />}
              <button type="button" onClick={close} aria-label="Close search" className="grid size-8 shrink-0 place-items-center rounded-full text-mute hover:bg-pale">
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[56vh] overflow-y-auto p-2 max-[560px]:max-h-[calc(100dvh-190px)]">
              {term.length < 2 && (
                <div className="px-3 py-4">
                  <p className="text-[11.5px] font-black tracking-[.16em] text-brand">POPULAR SEARCHES</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {POPULAR.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => { setQuery(p); inputRef.current?.focus() }}
                        className="rounded-full border border-line bg-white px-3.5 py-2 text-[13.5px] font-semibold text-ink transition hover:border-brand hover:bg-pale hover:text-brand max-[420px]:px-3 max-[420px]:py-1.5 max-[420px]:text-[13px]"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {term.length >= 2 && !searching && results.length === 0 && (
                <p className="px-3 py-6 text-center text-[14px] text-mute">
                  No service found for “{term}”. Try another word or{" "}
                  <Link href={GET_IN_TOUCH} onClick={close} className="font-bold text-brand hover:underline">ask an expert</Link>.
                </p>
              )}
              <ul>
                {results.map((r, i) => (
                  <li key={r.slug}>
                    <button
                      type="button"
                      onClick={() => go(r)}
                      onMouseEnter={() => setActive(i)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left ${i === active ? "bg-pale" : ""}`}
                    >
                      <span className="min-w-0">
                        <b className="block truncate text-[15px] text-ink">{r.title}</b>
                        {r.category && <small className="text-[12.5px] text-mute">{r.category}</small>}
                      </span>
                      <ArrowUpRight size={16} className="shrink-0 text-brand" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
