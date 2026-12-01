import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, route } from "@/lib/auth/request"

type Ctx = { params: Promise<{ id: string }> }

/** Unsubscribe a person (e.g. they asked by email). They can only re-join by signing up again. */
export const PATCH = route(async (req: Request, { params }: Ctx) => {
  const { id } = await params
  const actor = await apiAuth(req, "newsletter:edit")
  const lead = await db.lead
    .update({ where: { id, kind: "newsletter" }, data: { status: "unsubscribed", marketingOptIn: false } })
    .catch(() => null)
  if (!lead) throw new ApiError(404, "Subscriber not found")
  await audit({ actor, action: "newsletter.unsubscribe", target: `newsletter:${id}`, ip: clientIp(req) })
  return NextResponse.json({ ok: true })
})

/** Right to erasure: permanently removes the subscriber's record. */
export const DELETE = route(async (req: Request, { params }: Ctx) => {
  const { id } = await params
  const actor = await apiAuth(req, "newsletter:delete")
  const lead = await db.lead.delete({ where: { id, kind: "newsletter" } }).catch(() => null)
  if (!lead) throw new ApiError(404, "Subscriber not found")
  await audit({ actor, action: "newsletter.delete", target: `newsletter:${id}`, ip: clientIp(req) })
  return NextResponse.json({ ok: true })
})
