import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { ApiError, assertSameOrigin, clientIp, readJson, route } from "@/lib/auth/request"

export const runtime = "nodejs"

const schema = z.object({ email: z.email("Enter a valid email address").max(200) })

// Simple in-memory per-IP limit: 10 requests / 10 min.
const hits = new Map<string, number[]>()

/**
 * Withdraw newsletter consent (DPDP Act: withdrawing must be as easy as giving it).
 * Always answers "ok", so the form can't be used to find out who is subscribed.
 */
export const POST = route(async (req: Request) => {
  assertSameOrigin(req)
  const ip = clientIp(req)
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000)
  if (recent.length >= 10) throw new ApiError(429, "Too many requests. Please try again later.")
  hits.set(ip, [...recent, now])

  const { email } = schema.parse(await readJson(req))
  if (!process.env.DATABASE_URL) throw new ApiError(503, "Please email privacy@aeoncorporate.com to unsubscribe.")

  const { count } = await db.lead.updateMany({
    where: { kind: "newsletter", email: email.toLowerCase(), status: { not: "unsubscribed" } },
    data: { status: "unsubscribed", marketingOptIn: false },
  })
  if (count > 0) await audit({ actorEmail: "subscriber", action: "newsletter.unsubscribe", target: "self-service" })
  return NextResponse.json({ ok: true })
})
