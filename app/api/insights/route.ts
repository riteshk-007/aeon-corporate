import { NextResponse } from "next/server"
import { searchInsights } from "@/lib/insights-search"
import type { PublicationType } from "@/lib/publications-shared"

export const runtime = "nodejs"

const TYPES = ["article", "newsletter", "ebook"]
const SORTS = ["newest", "oldest", "title"] as const

/** Public search for the Insights pages: ?q=&type=&category=&year=&sort=&page= (20 per page). */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams
  const type = p.get("type") ?? ""
  const sort = p.get("sort") ?? "newest"
  const year = Number(p.get("year"))
  const result = await searchInsights({
    q: p.get("q") ?? "",
    type: TYPES.includes(type) ? (type as PublicationType) : "",
    category: (p.get("category") ?? "").slice(0, 60),
    year: Number.isInteger(year) && year > 1990 && year < 2100 ? year : undefined,
    sort: (SORTS as readonly string[]).includes(sort) ? (sort as (typeof SORTS)[number]) : "newest",
    page: Number(p.get("page")) || 1,
  })
  return NextResponse.json(result, { headers: { "Cache-Control": "public, max-age=15, s-maxage=30" } })
}
