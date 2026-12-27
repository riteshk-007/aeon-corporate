import { db } from "@/lib/db"
import { deleteObjects, keyFromUrl } from "@/lib/storage"
import { imageKeysIn } from "@/lib/rich-text"

/** Which record owns an uploaded file. */
export type AssetOwner = { field: "jobId" | "serviceId"; id: string }

/** The keys that no saved page, job, article or gallery item uses (a picture may be copied between pages). */
export async function unusedKeys(keys: string[]) {
  const checked = await Promise.all(
    keys.map(async (key) => {
      const like = `%${key}%`
      const [row] = await db.$queryRaw<{ used: boolean }[]>`
        SELECT EXISTS (SELECT 1 FROM "Service" WHERE "sections"::text LIKE ${like} OR "bodyHtml" LIKE ${like} OR "heroImageUrl" LIKE ${like})
            OR EXISTS (SELECT 1 FROM "Job" WHERE "descriptionHtml" LIKE ${like})
            OR EXISTS (SELECT 1 FROM "Publication" WHERE "bodyHtml" LIKE ${like} OR "coverUrl" LIKE ${like} OR "fileUrl" LIKE ${like})
            OR EXISTS (SELECT 1 FROM "MediaItem" WHERE "key" = ${key}) AS used`
      return row.used ? null : key
    }),
  )
  return checked.filter((k): k is string => k !== null)
}

/** Deletes files nothing uses any more. Call it after the save or delete; a failure here never undoes that. */
export async function removeUnused(keys: string[]) {
  try {
    const unused = await unusedKeys([...new Set(keys)])
    if (!unused.length) return
    await deleteObjects(unused)
    await db.asset.deleteMany({ where: { key: { in: unused } } })
  } catch (e) {
    console.error("[assets] cleanup", e)
  }
}

/**
 * Keep Cloudflare R2 in step with what a saved page really uses: attach newly
 * used images to the owner, and delete images that are no longer used.
 * `urls` = every image URL the saved record refers to (body HTML, hero image...).
 */
export async function syncAssets(owner: AssetOwner, html: string, extraUrls: (string | null | undefined)[] = []) {
  const extra = process.env.R2_PUBLIC_URL ? extraUrls.map((u) => (u ? keyFromUrl(u) : null)).filter((k): k is string => k !== null) : []
  const keys = [...new Set([...imageKeysIn(html), ...extra])]
  if (keys.length) {
    await db.asset.updateMany({
      where: { key: { in: keys }, jobId: null, serviceId: null },
      data: { [owner.field]: owner.id },
    })
  }
  const stale = await db.asset.findMany({
    where: { [owner.field]: owner.id, key: { notIn: keys } },
    select: { key: true },
  })
  await removeUnused(stale.map((a) => a.key))
}

/** Every stored file of a record. Read it before deleting the record, then pass it to removeUnused. */
export async function ownerKeys(owner: AssetOwner) {
  return (await db.asset.findMany({ where: { [owner.field]: owner.id }, select: { key: true } })).map((a) => a.key)
}
