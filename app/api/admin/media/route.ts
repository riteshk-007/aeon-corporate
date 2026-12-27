import { NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { z } from "zod"
import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, readJson, route } from "@/lib/auth/request"
import { EXT, deleteObjects, headObject, ownsKey, publicUrl } from "@/lib/storage"
import { MEDIA_FOLDER } from "@/lib/media"

export const runtime = "nodejs"

export const fileSchema = z.object({
  type: z.literal("image", { error: "Only images can be added" }),
  key: z.string().min(1).max(300),
  mime: z.string().max(60),
})

/** Checks the uploaded file is really ours and in R2, and returns its stored size. */
export async function verifyFile(f: z.infer<typeof fileSchema>) {
  if (!EXT[f.mime] || f.mime === "application/pdf") throw new ApiError(415, "Only JPG, PNG, WebP or GIF images are allowed")
  if (!ownsKey(f.key, MEDIA_FOLDER)) throw new ApiError(400, "Unknown file")
  const head = await headObject(f.key)
  if (!head) throw new ApiError(400, "The file did not finish uploading. Please try again.")
  return { ...f, url: publicUrl(f.key), size: head.size }
}

const createSchema = fileSchema.extend({
  title: z.string().trim().min(1, "Add a title").max(120),
  caption: z.string().trim().max(400).optional(),
})

/** Save an uploaded file as a new gallery item, at the end of the list. */
export const POST = route(async (req: Request) => {
  const actor = await apiAuth(req, "media:create")
  const input = createSchema.parse(await readJson(req))
  let file
  try {
    file = await verifyFile(input)
  } catch (e) {
    // Don't leave an orphan file behind if we refuse it.
    if (ownsKey(input.key, MEDIA_FOLDER)) await deleteObjects([input.key]).catch(() => {})
    throw e
  }
  const last = await db.mediaItem.aggregate({ _max: { sortOrder: true } })
  const item = await db.mediaItem.create({
    data: {
      type: file.type,
      title: input.title,
      caption: input.caption || null,
      key: file.key,
      url: file.url,
      mime: file.mime,
      size: file.size,
      sortOrder: (last._max.sortOrder ?? -1) + 1,
      uploadedBy: actor.id,
    },
  })
  await audit({ actor, action: "media.create", target: `media:${item.id}`, meta: { type: item.type, title: item.title }, ip: clientIp(req) })
  revalidateTag("media", { expire: 0 })
  return NextResponse.json({ item }, { status: 201 })
})

const orderSchema = z.object({ ids: z.array(z.string().min(1)).max(1000) })

/** Save a new order: ids from first to last. */
export const PUT = route(async (req: Request) => {
  const actor = await apiAuth(req, "media:edit")
  const { ids } = orderSchema.parse(await readJson(req, 60_000))
  await db.$transaction(ids.map((id, i) => db.mediaItem.updateMany({ where: { id }, data: { sortOrder: i } })))
  await audit({ actor, action: "media.reorder", target: "media", meta: { count: ids.length }, ip: clientIp(req) })
  revalidateTag("media", { expire: 0 })
  return NextResponse.json({ ok: true })
})
