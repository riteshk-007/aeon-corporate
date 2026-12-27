import { db } from "@/lib/db"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { clientIp, route } from "@/lib/auth/request"

export const runtime = "nodejs"

/** A value starting with = + - @ would run as a formula in Excel, so it gets a leading apostrophe. */
const csv = (v: string) => `"${v.replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`

/**
 * CSV of ACTIVE subscribers only (people who unsubscribed are never exported). Every export is logged
 * in the audit log (DPDP accountability). Needs "newsletter:edit".
 */
export const GET = route(async (req: Request) => {
  const actor = await apiAuth(req, "newsletter:edit")
  const rows = await db.lead.findMany({
    where: { kind: "newsletter", status: { not: "unsubscribed" } },
    orderBy: { createdAt: "asc" },
    select: { email: true, consentAt: true, consentPrivacyVersion: true, source: true },
  })
  await audit({ actor, action: "newsletter.export", target: "subscribers", meta: { count: rows.length }, ip: clientIp(req) })
  const body = [
    "email,subscribed_on,privacy_policy_version,signup_page",
    ...rows.map((r) => [csv(r.email ?? ""), csv(r.consentAt.toISOString().slice(0, 10)), csv(r.consentPrivacyVersion), csv(r.source ?? "")].join(",")),
  ].join("\n")
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="aeon-express-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  })
})
