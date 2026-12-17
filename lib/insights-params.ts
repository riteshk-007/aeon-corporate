import type { InsightQuery } from "@/lib/insights-search"
import type { PublicationType } from "@/lib/publications-shared"

/** Filters of the Insights pages as they appear in the address (?q=&type=&topic=&year=&sort=). */
export type InsightFilters = { q: string; type: string; topic: string; year: string; sort: string }

const TYPES = ["article", "newsletter", "ebook"]
const SORTS = ["newest", "oldest", "title"]

type Raw = Record<string, string | string[] | undefined>

export function parseInsightFilters(raw: Raw = {}): InsightFilters {
  const one = (k: string) => {
    const v = raw[k]
    return (Array.isArray(v) ? v[0] : v) ?? ""
  }
  const year = one("year")
  return {
    q: one("q").trim().slice(0, 80),
    type: TYPES.includes(one("type")) ? one("type") : "",
    topic: one("topic").slice(0, 60),
    year: /^\d{4}$/.test(year) ? year : "",
    sort: SORTS.includes(one("sort")) ? one("sort") : "newest",
  }
}

/** The search to run on the server for a page: `fixedType` is the page's own type (or "" on All Insights). */
export function toInsightQuery(f: InsightFilters, fixedType: PublicationType | ""): InsightQuery {
  return {
    q: f.q,
    type: fixedType || (f.type as PublicationType | ""),
    category: f.topic,
    year: f.year ? Number(f.year) : undefined,
    sort: f.sort as InsightQuery["sort"],
  }
}
