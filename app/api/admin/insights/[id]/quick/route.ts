import { NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { z } from "zod"
import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, readJson, route } from "@/lib/auth/request"
import { assertPublishable } from "@/lib/publications"

export const runtime = "nodejs"

const schema = z.object({
  title: z.string().trim().min(3, "Add a title").max(200).optional(),
  category: z.string().trim().max(60).optional(),
  publishedAt: z.iso.date("Pick a date").optional(),
  isPublished: z.boolean().optional(),
})

/** Quick edit from the list: headline, category, date and published/draft. */
export const PATCH = route(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  const actor = await apiAuth(req, "insights:edit")
  const { publishedAt, ...input } = schema.parse(await readJson(req))
  const current = await db.publication.findUnique({ where: { id } })
  if (!current) throw new ApiError(404, "Item not found")
  const data = { ...input, ...(publishedAt ? { publishedAt: new Date(`${publishedAt}T06:30:00Z`) } : {}) }
  assertPublishable({ ...current, ...data })
  await db.publication.update({ where: { id }, data })
  await audit({ actor, action: "insights.quick-edit", target: `publication:${id}`, meta: input, ip: clientIp(req) })
  revalidateTag("insights", { expire: 0 })
  return NextResponse.json({ ok: true })
})
