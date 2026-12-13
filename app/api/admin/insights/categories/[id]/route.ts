import { NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, readJson, route } from "@/lib/auth/request"
import { categorySchema } from "../route"

export const runtime = "nodejs"

type Ctx = { params: Promise<{ id: string }> }

/** Rename: everything filed under the old name moves to the new one. */
export const PATCH = route(async (req: Request, { params }: Ctx) => {
  const { id } = await params
  const actor = await apiAuth(req, "insights:edit")
  const { name } = categorySchema.parse(await readJson(req))
  const current = await db.publicationCategory.findUnique({ where: { id } })
  if (!current) throw new ApiError(404, "Category not found")
  if (await db.publicationCategory.findFirst({ where: { id: { not: id }, name: { equals: name, mode: "insensitive" } } })) {
    throw new ApiError(409, "That category already exists")
  }
  await db.$transaction([
    db.publicationCategory.update({ where: { id }, data: { name } }),
    db.publication.updateMany({ where: { category: current.name }, data: { category: name } }),
  ])
  await audit({ actor, action: "insights.category.rename", target: `category:${id}`, meta: { from: current.name, to: name }, ip: clientIp(req) })
  revalidateTag("insights", { expire: 0 })
  return NextResponse.json({ ok: true })
})

/** Delete: the items stay, they just have no category. */
export const DELETE = route(async (req: Request, { params }: Ctx) => {
  const { id } = await params
  const actor = await apiAuth(req, "insights:delete")
  const current = await db.publicationCategory.findUnique({ where: { id } })
  if (!current) throw new ApiError(404, "Category not found")
  await db.$transaction([
    db.publication.updateMany({ where: { category: current.name }, data: { category: "" } }),
    db.publicationCategory.delete({ where: { id } }),
  ])
  await audit({ actor, action: "insights.category.delete", target: `category:${id}`, meta: { name: current.name }, ip: clientIp(req) })
  revalidateTag("insights", { expire: 0 })
  return NextResponse.json({ ok: true })
})
