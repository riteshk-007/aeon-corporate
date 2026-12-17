import type { Prisma } from "@/lib/generated/prisma/client"
import { db } from "@/lib/db"
import type { PublicationType } from "@/lib/publications-shared"

export const INSIGHTS_PAGE_SIZE = 20

export type InsightItem = {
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

export type InsightFacets = {
  categories: { name: string; count: number }[]
  years: { year: number; count: number }[]
}

export type InsightQuery = {
  q?: string
  type?: PublicationType | ""
  category?: string
  year?: number
  sort?: "newest" | "oldest" | "title"
  page?: number
}

export type InsightResult = { items: InsightItem[]; total: number; hasMore: boolean; facets: InsightFacets }

const empty: InsightResult = { items: [], total: 0, hasMore: false, facets: { categories: [], years: [] } }

/** Public search over published insights: words, type, topic, year and sort; 20 per page. */
export async function searchInsights(query: InsightQuery): Promise<InsightResult> {
  if (!process.env.DATABASE_URL) return empty
  const page = Math.max(1, Math.floor(query.page ?? 1))
  const words = (query.q ?? "").trim().slice(0, 80).split(/\s+/).filter(Boolean).slice(0, 5)

  const base: Prisma.PublicationWhereInput = { isPublished: true, ...(query.type ? { type: query.type } : {}) }
  const where: Prisma.PublicationWhereInput = {
    ...base,
    ...(query.category ? { category: query.category } : {}),
    ...(query.year ? { publishedAt: { gte: new Date(Date.UTC(query.year, 0, 1)), lt: new Date(Date.UTC(query.year + 1, 0, 1)) } } : {}),
    // every word must be found somewhere in the title, topic or summary
    ...(words.length
      ? {
          AND: words.map((w) => ({
            OR: [
              { title: { contains: w, mode: "insensitive" as const } },
              { category: { contains: w, mode: "insensitive" as const } },
              { excerpt: { contains: w, mode: "insensitive" as const } },
            ],
          })),
        }
      : {}),
  }
  const orderBy: Prisma.PublicationOrderByWithRelationInput[] =
    query.sort === "oldest" ? [{ publishedAt: "asc" }] : query.sort === "title" ? [{ title: "asc" }] : [{ publishedAt: "desc" }, { createdAt: "desc" }]

  try {
    const [rows, total, cats, dates] = await Promise.all([
      db.publication.findMany({
        where,
        orderBy,
        skip: (page - 1) * INSIGHTS_PAGE_SIZE,
        take: INSIGHTS_PAGE_SIZE,
        select: { slug: true, type: true, title: true, category: true, excerpt: true, coverUrl: true, fileUrl: true, bodyHtml: true, publishedAt: true },
      }),
      db.publication.count({ where }),
      db.publication.groupBy({ by: ["category"], where: base, _count: { _all: true } }),
      db.publication.findMany({ where: base, select: { publishedAt: true } }),
    ])
    const years = new Map<number, number>()
    for (const d of dates) years.set(d.publishedAt.getUTCFullYear(), (years.get(d.publishedAt.getUTCFullYear()) ?? 0) + 1)
    return {
      items: rows.map((r) => ({
        slug: r.slug,
        type: r.type as PublicationType,
        title: r.title,
        category: r.category,
        excerpt: r.excerpt,
        coverUrl: r.coverUrl,
        fileUrl: r.fileUrl,
        pdfOnly: r.type !== "ebook" && !r.bodyHtml && !!r.fileUrl,
        publishedAt: r.publishedAt.toISOString(),
      })),
      total,
      hasMore: page * INSIGHTS_PAGE_SIZE < total,
      facets: {
        categories: cats.filter((c) => c.category).map((c) => ({ name: c.category, count: c._count._all })).sort((a, b) => a.name.localeCompare(b.name)),
        years: [...years].map(([year, count]) => ({ year, count })).sort((a, b) => b.year - a.year),
      },
    }
  } catch (error) {
    console.error("[insights] search failed", error)
    return empty
  }
}
