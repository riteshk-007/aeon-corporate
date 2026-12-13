import { NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, readJson, route } from "@/lib/auth/request"
import { assertPublishable, publicationSchema, verifyUpload } from "@/lib/publications"
import { slugify } from "@/lib/rich-text"

export const runtime = "nodejs"

export const POST = route(async (req: Request) => {
  const actor = await apiAuth(req, "insights:create")
  const { cover, file, slug: wanted, publishedAt, ...input } = publicationSchema.parse(await readJson(req, 600_000))
  const slug = wanted || slugify(input.title)
  if (await db.publication.findUnique({ where: { slug } })) throw new ApiError(409, "That web address is already used. Change it.")
  const c = cover ? await verifyUpload(cover.key, "cover") : null
  const f = file ? await verifyUpload(file.key, "file") : null
  const data = {
    ...input,
    slug,
    publishedAt: new Date(`${publishedAt}T06:30:00Z`),
    coverUrl: c?.url ?? "",
    coverKey: c?.key ?? null,
    fileUrl: f?.url ?? "",
    fileKey: f?.key ?? null,
  }
  assertPublishable(data)
  const item = await db.publication.create({ data })
  await audit({ actor, action: "insights.create", target: `publication:${item.id}`, meta: { type: item.type, title: item.title }, ip: clientIp(req) })
  revalidateTag("insights", { expire: 0 })
  return NextResponse.json({ id: item.id }, { status: 201 })
})
