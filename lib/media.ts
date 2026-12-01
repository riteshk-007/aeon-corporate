import { unstable_cache } from "next/cache"
import { db } from "@/lib/db"

/** R2 folder for the Media gallery. */
export const MEDIA_FOLDER = "media"
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024

export type PublicMedia = { id: string; type: "image" | "video"; title: string; caption: string | null; url: string }

async function readPublished(): Promise<PublicMedia[]> {
  if (!process.env.DATABASE_URL) return []
  try {
    const rows = await db.mediaItem.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: { id: true, type: true, title: true, caption: true, url: true },
    })
    return rows.map((r) => ({ ...r, type: r.type === "video" ? "video" : "image" }))
  } catch (error) {
    console.error("[media] could not load", error)
    return []
  }
}

/** Published items for /media, cached and cleared on every admin change (tag "media"). */
const cached = unstable_cache(readPublished, ["media-items"], { tags: ["media"], revalidate: 300 })
export const getPublishedMedia = () => (process.env.NODE_ENV === "production" ? cached() : readPublished())
