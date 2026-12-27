import { createHmac } from "node:crypto"
import { NextResponse, after } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { notifyAdmin, sendAcknowledgement } from "@/lib/mail"
import { RESUME_FOLDER, keyFromUrl, ownsKey, storageConfigured } from "@/lib/storage"
import {
  ApiError,
  assertSameOrigin,
  clientIp,
  readJson,
  route,
} from "@/lib/auth/request"
import {
  PRIVACY_VERSION,
  RETENTION_DAYS,
  TERMS_VERSION,
} from "@/lib/legal"

export const runtime = "nodejs"

const text = (max: number) => z.string().trim().max(max)
const phone = text(20).refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a valid mobile number")

const base = {
  consent: z.literal(true, { error: "Please tick the consent box to continue" }),
  marketingOptIn: z.boolean().optional().default(false),
  source: text(120).optional(),
  /** which form on the site this came from, shown to the team (e.g. "Contact page form") */
  form: text(80).optional(),
  company_website: z.string().optional(), // honeypot
}

const schema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.enum(["contact", "partner", "career"]),
    name: text(120).min(2, "Name is required"),
    email: z.email("Enter a valid email address").max(200),
    phone,
    state: text(80).optional(),
    message: text(2000).optional(),
    details: z.record(z.string().max(60), text(500)).optional(),
    ...base,
  }),
  z.object({
    kind: z.literal("newsletter"),
    email: z.email("Enter a valid email address").max(200),
    ...base,
  }),
])

// Simple in-memory per-IP limit (per server instance): 8 submissions / 10 min.
const hits = new Map<string, number[]>()
function rateLimit(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000)
  if (recent.length >= 8) throw new ApiError(429, "Too many requests. Please try again later.")
  recent.push(now)
  hits.set(ip, recent)
}

function hashIp(ip: string) {
  const secret = process.env.APP_SECRET
  if (!secret) return null
  return createHmac("sha256", secret).update(ip).digest("hex")
}

export const POST = route(async (req: Request) => {
  assertSameOrigin(req)
  const ip = clientIp(req)
  rateLimit(ip)
  const input = schema.parse(await readJson(req))

  // Bots fill the honeypot: pretend success, store nothing.
  if (input.company_website) return NextResponse.json({ ok: true })

  if (!process.env.DATABASE_URL) {
    throw new ApiError(503, "We can't take enquiries right now. Please email us instead.")
  }

  // A resume link is accepted only if it points at a file we stored ourselves.
  if (input.kind !== "newsletter" && input.details?.resumeUrl) {
    const key = storageConfigured() ? keyFromUrl(input.details.resumeUrl) : null
    const ok = key && ownsKey(key, RESUME_FOLDER)
    if (!ok) {
      delete input.details.resumeUrl
      delete input.details.resumeName
    }
  }

  const days = RETENTION_DAYS[input.kind]
  const common = {
    kind: input.kind,
    email: input.email.toLowerCase(),
    source: input.source,
    marketingOptIn: input.kind === "newsletter" ? true : input.marketingOptIn,
    consentPrivacyVersion: PRIVACY_VERSION,
    consentTermsVersion: TERMS_VERSION,
    consentIpHash: hashIp(ip),
    retainUntil: new Date(Date.now() + days * 86_400_000),
  }

  if (input.kind === "newsletter") {
    // One record per email. Signing up again after unsubscribing records fresh consent (DPDP).
    const existing = await db.lead.findFirst({ where: { kind: "newsletter", email: common.email }, orderBy: { createdAt: "desc" } })
    if (existing?.status === "subscribed") return NextResponse.json({ ok: true, already: true })
    if (existing) {
      await db.lead.update({
        where: { id: existing.id },
        data: { ...common, status: "subscribed", consentGiven: true, consentAt: new Date(), details: { form: input.form || "Newsletter" } },
      })
    } else {
      await db.lead.create({ data: { ...common, status: "subscribed", details: { form: input.form || "Newsletter" } } })
    }
  } else {
    await db.lead.create({
      data: {
        ...common,
        name: input.name,
        phone: input.phone,
        state: input.state || null,
        message: input.message || null,
        details: { ...(input.details ?? {}), ...(input.form ? { form: input.form } : {}) },
      },
    })
  }

  // After the response is sent: tell the team, and confirm to the person (the lead is already saved).
  const kindLabel = { contact: "Contact enquiry", partner: "Partner enquiry", career: "Job application", newsletter: "Newsletter signup" }[input.kind]
  const d = input.kind === "newsletter" ? {} : (input.details ?? {})
  const who = input.kind === "newsletter" ? input.email : input.name
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "")
  const pageUrl = input.source ? `${site}${input.source}` : undefined
  after(async () => {
    await notifyAdmin(
      `New ${kindLabel.toLowerCase()}: ${d.service || d.job || who}`,
      `${kindLabel} received on the Aeon Corporate website${input.form ? ` through the ${input.form}` : ""}.`,
      [
        ["Type", kindLabel],
        ["Form", input.form],
        ["Page", pageUrl],
        ["Service / role", d.service || d.job],
        ["Name", input.kind === "newsletter" ? undefined : input.name],
        ["Email", input.email],
        ["Mobile", input.kind === "newsletter" ? undefined : input.phone],
        ...Object.entries(d)
          .filter(([k]) => !["service", "job", "jobId", "resumeUrl", "resumeName", "form"].includes(k))
          .map(([k, v]): [string, string] => [k.replace(/([a-z])([A-Z])/g, "$1 $2"), v]),
        ["Resume", d.resumeUrl],
        ["Message", input.kind === "newsletter" ? undefined : input.message],
        ["Consent", `Given on the form (Privacy Policy v${PRIVACY_VERSION}) on ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`],
        ["Updates opt-in", common.marketingOptIn ? "Yes" : "No"],
      ],
      input.email,
      d.resumeUrl,
      d.resumeName,
      // job applications go to the team inbox; everything else to ADMIN_EMAIL
      input.kind === "career" ? "team@aeoncorporate.com" : undefined,
    )
    await sendAcknowledgement(input.kind, input.email, input.kind === "newsletter" ? null : input.name, d.service || d.job || null)
  })
  return NextResponse.json({ ok: true }, { status: 201 })
})
