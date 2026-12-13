import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, readJson, route } from "@/lib/auth/request"

export const runtime = "nodejs"

export const categorySchema = z.object({ name: z.string().trim().min(2, "Type at least 2 letters").max(60) })

export const POST = route(async (req: Request) => {
  const actor = await apiAuth(req, "insights:create")
  const { name } = categorySchema.parse(await readJson(req))
  if (await db.publicationCategory.findFirst({ where: { name: { equals: name, mode: "insensitive" } } })) {
    throw new ApiError(409, "That category already exists")
  }
  const category = await db.publicationCategory.create({ data: { name } })
  await audit({ actor, action: "insights.category.create", target: `category:${category.id}`, meta: { name }, ip: clientIp(req) })
  return NextResponse.json({ category }, { status: 201 })
})
