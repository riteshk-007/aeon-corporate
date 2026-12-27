import { NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { z } from "zod"
import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, readJson, route } from "@/lib/auth/request"
import { deleteObjects, ownsKey } from "@/lib/storage"
import { MEDIA_FOLDER } from "@/lib/media"
import { fileSchema, verifyFile } from "../route"

export const runtime = "nodejs"

type Ctx = { params: Promise<{ id: string }> }

const patchSchema = z.object({
  title: z.string().trim().min(1, "Add a title").max(120).optional(),
  caption: z.string().trim().max(400).nullable().optional(),
  isPublished: z.boolean().optional(),
  /** a newly uploaded file that replaces the current one (the old file is deleted from R2) */
  replace: fileSchema.optional(),
})

/** Edit title/caption, show/hide, or replace the file. */
export const PATCH = route(async (req: Request, { params }: Ctx) => {
  const { id } = await params
  const actor = await apiAuth(req, "media:edit")
  const input = patchSchema.parse(await readJson(req))
  const current = await db.mediaItem.findUnique({ where: { id } })
  if (!current) throw new ApiError(404, "Item not found")

  let file: Awaited<ReturnType<typeof verifyFile>> | undefined
  if (input.replace) {
    try {
      file = await verifyFile(input.replace)
    } catch (e) {
      if (ownsKey(input.replace.key, MEDIA_FOLDER)) await deleteObjects([input.replace.key]).catch(() => {})
      throw e
    }
  }

  const item = await db.mediaItem.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.caption !== undefined ? { caption: input.caption || null } : {}),
      ...(input.isPublished !== undefined ? { isPublished: input.isPublished } : {}),
      ...(file ? { type: file.type, key: file.key, url: file.url, mime: file.mime, size: file.size } : {}),
    },
  })
  // The old file is removed only after the new one is saved.
  if (file && current.key !== file.key) await deleteObjects([current.key]).catch((e) => console.error("[media] old file", e))

  await audit({
    actor,
    action: file ? "media.replace" : "media.update",
    target: `media:${id}`,
    meta: { title: item.title, ...(input.isPublished !== undefined ? { published: input.isPublished } : {}) },
    ip: clientIp(req),
  })
  revalidateTag("media", { expire: 0 })
  return NextResponse.json({ item })
})

/** Delete the item and its file in R2. */
export const DELETE = route(async (req: Request, { params }: Ctx) => {
  const { id } = await params
  const actor = await apiAuth(req, "media:delete")
  const item = await db.mediaItem.delete({ where: { id } }).catch(() => null)
  if (!item) throw new ApiError(404, "Item not found")
  await deleteObjects([item.key]).catch((e) => console.error("[media] delete file", e))
  await audit({ actor, action: "media.delete", target: `media:${id}`, meta: { title: item.title }, ip: clientIp(req) })
  revalidateTag("media", { expire: 0 })
  return NextResponse.json({ ok: true })
})
