import { unstable_cache } from "next/cache"
import { z } from "zod"
import { db } from "@/lib/db"
import { withRetry } from "@/lib/db-retry"
import { ApiError } from "@/lib/auth/request"
import { sanitizeRich } from "@/lib/rich-text"
import { headObject, ownsKey, publicUrl } from "@/lib/storage"
import { PUBLICATION_FOLDER, type PublicationType } from "@/lib/publications-shared"

export type PublicPublication = {
  slug: string
  type: PublicationType
  title: string
  category: string
  excerpt: string
  bodyHtml: string
  coverUrl: string
  fileUrl: string
  publishedAt: string
}

/** Throws when the database cannot be read, so that an empty list is never cached after a failure. */
async function readPublished(): Promise<PublicPublication[]> {
  const rows = await db.publication.findMany({
    where: { isPublished: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  })
  return rows.map((r) => ({
    slug: r.slug,
    type: r.type as PublicationType,
    title: r.title,
    category: r.category,
    excerpt: r.excerpt,
    bodyHtml: r.bodyHtml,
    coverUrl: r.coverUrl,
    fileUrl: r.fileUrl,
    publishedAt: r.publishedAt.toISOString(),
  }))
}

/** Published items, newest first; cleared on every admin change (tag "insights"). */
const cached = unstable_cache(readPublished, ["publications"], { tags: ["insights"], revalidate: 300 })
export async function getPublications() {
  if (!process.env.DATABASE_URL) return []
  try {
    return await withRetry(() => (process.env.NODE_ENV === "production" ? cached() : readPublished()))
  } catch (error) {
    console.error("[insights] could not load", error)
    return []
  }
}

/** A file field sent by the admin form: a new upload (key) or the unchanged existing one. */
const uploaded = z.object({ key: z.string().min(1).max(300) }).nullable().optional()

export const publicationSchema = z.object({
  type: z.enum(["article", "newsletter", "ebook"]),
  title: z.string().trim().min(3, "Add a title").max(200),
  slug: z.string().trim().max(100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use small letters, numbers and dashes").or(z.literal("")),
  category: z.string().trim().max(60).default(""),
  excerpt: z.string().trim().max(400).default(""),
  bodyHtml: z.string().max(400_000).default("").transform(sanitizeRich),
  publishedAt: z.iso.date("Pick a date"),
  isPublished: z.boolean(),
  /** a freshly uploaded file, or null to remove; left out to keep the current one */
  cover: uploaded,
  file: uploaded,
})

/** Makes sure a key sent by the browser is a real upload of ours, and returns its public address. */
export async function verifyUpload(key: string, kind: "cover" | "file") {
  if (!ownsKey(key, PUBLICATION_FOLDER)) throw new ApiError(400, "Unknown file")
  const head = await headObject(key)
  if (!head) throw new ApiError(400, "The file did not finish uploading. Please try again.")
  const isPdf = head.mime === "application/pdf"
  if (kind === "file" ? !isPdf : isPdf) throw new ApiError(415, kind === "file" ? "Only a PDF can be attached" : "The cover must be a picture")
  return { key, url: publicUrl(key) }
}

/** What must be there before something can be shown on the website. */
export function assertPublishable(p: { type: string; isPublished: boolean; bodyHtml: string; fileUrl: string; coverUrl: string }) {
  if (!p.isPublished) return
  if (!p.fileUrl && p.bodyHtml.includes('href="#download"')) throw new ApiError(400, "The text has a Download button, so attach the PDF first")
  if (!p.coverUrl) throw new ApiError(400, "Add a cover picture before publishing")
  if (p.type === "article" && !p.bodyHtml) throw new ApiError(400, "Write the article before publishing")
  if (p.type !== "article" && !p.bodyHtml && !p.fileUrl) throw new ApiError(400, "Attach a PDF or write the content before publishing")
}
