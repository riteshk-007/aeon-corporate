import { NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, readJson, route } from "@/lib/auth/request"
import { assertPublishable, publicationSchema, verifyUpload } from "@/lib/publications"
import { imageKeysIn, linkedKeysIn, slugify } from "@/lib/rich-text"
import { deleteObjects } from "@/lib/storage"
import { PUBLICATION_FOLDER } from "@/lib/publications-shared"

export const runtime = "nodejs"

type Ctx = { params: Promise<{ id: string }> }

/** Removes files that nothing uses any more. A failure here never undoes the save. */
async function removeFiles(keys: (string | null)[]) {
  const wanted = [...new Set(keys.filter((k): k is string => Boolean(k)))]
  // Never remove a file another item (or this one, after saving) still uses.
  const rows = wanted.length ? await db.publication.findMany({ select: { coverKey: true, fileKey: true, bodyHtml: true } }) : []
  const list = wanted.filter((k) => !rows.some((r) => r.coverKey === k || r.fileKey === k || r.bodyHtml.includes(k)))
  if (!list.length) return
  await deleteObjects(list).catch((e) => console.error("[insights] delete files", e))
  await db.asset.deleteMany({ where: { key: { in: list } } })
}

export const PATCH = route(async (req: Request, { params }: Ctx) => {
  const { id } = await params
  const actor = await apiAuth(req, "insights:edit")
  const { cover, file, slug: wanted, publishedAt, ...input } = publicationSchema.parse(await readJson(req, 600_000))
  const current = await db.publication.findUnique({ where: { id } })
  if (!current) throw new ApiError(404, "Item not found")
  const slug = wanted || slugify(input.title)
  if (slug !== current.slug && (await db.publication.findUnique({ where: { slug } }))) {
    throw new ApiError(409, "That web address is already used. Change it.")
  }
  const c = cover ? await verifyUpload(cover.key, "cover") : null
  const f = file ? await verifyUpload(file.key, "file") : null
  const data = {
    ...input,
    slug,
    publishedAt: new Date(`${publishedAt}T06:30:00Z`),
    coverUrl: cover === undefined ? current.coverUrl : (c?.url ?? ""),
    coverKey: cover === undefined ? current.coverKey : (c?.key ?? null),
    fileUrl: file === undefined ? current.fileUrl : (f?.url ?? ""),
    fileKey: file === undefined ? current.fileKey : (f?.key ?? null),
  }
  assertPublishable(data)
  await db.publication.update({ where: { id }, data })
  await removeFiles([
    current.coverKey !== data.coverKey ? current.coverKey : null,
    current.fileKey !== data.fileKey ? current.fileKey : null,
    ...imageKeysIn(current.bodyHtml),
    ...linkedKeysIn(current.bodyHtml, PUBLICATION_FOLDER),
  ])
  await audit({ actor, action: "insights.update", target: `publication:${id}`, meta: { title: data.title, published: data.isPublished }, ip: clientIp(req) })
  revalidateTag("insights", { expire: 0 })
  return NextResponse.json({ id })
})

export const DELETE = route(async (req: Request, { params }: Ctx) => {
  const { id } = await params
  const actor = await apiAuth(req, "insights:delete")
  const item = await db.publication.delete({ where: { id } }).catch(() => null)
  if (!item) throw new ApiError(404, "Item not found")
  await removeFiles([item.coverKey, item.fileKey, ...imageKeysIn(item.bodyHtml), ...linkedKeysIn(item.bodyHtml, PUBLICATION_FOLDER)])
  await audit({ actor, action: "insights.delete", target: `publication:${id}`, meta: { title: item.title }, ip: clientIp(req) })
  revalidateTag("insights", { expire: 0 })
  return NextResponse.json({ ok: true })
})
