import Link from "next/link"
import { db } from "@/lib/db"
import { requirePagePermission } from "@/lib/auth/guards"
import { Card, PageHeader, adminBtn, adminInput } from "@/components/admin/ui"
import { cn } from "@/lib/utils"
import { RETENTION_DAYS, retentionLabel } from "@/lib/legal"
import { NewsletterClient, type SubscriberRow } from "./newsletter-client"

export const metadata = { title: "Newsletter" }

const PAGE_SIZE = 30
const FILTERS = [
  { key: "", label: "Active" },
  { key: "unsubscribed", label: "Unsubscribed" },
  { key: "all", label: "All" },
] as const

/** Shown masked in the list (data minimisation); the full list is only in the logged CSV export. */
const maskEmail = (email: string | null) => {
  if (!email) return "–"
  const [user, domain] = email.split("@")
  return `${user.slice(0, 2)}${"•".repeat(Math.max(1, user.length - 2))}@${domain}`
}

export default async function Page({ searchParams }: { searchParams: Promise<{ f?: string; q?: string; page?: string }> }) {
  const user = await requirePagePermission("newsletter:view")
  const sp = await searchParams
  const f = FILTERS.some((x) => x.key === sp.f) ? (sp.f ?? "") : ""
  const q = (sp.q ?? "").trim().toLowerCase().slice(0, 80)
  const page = Math.max(1, Number(sp.page) || 1)

  const where = {
    kind: "newsletter",
    ...(f === "" ? { status: { not: "unsubscribed" } } : f === "unsubscribed" ? { status: "unsubscribed" } : {}),
    ...(q ? { email: { contains: q } } : {}),
  }
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1)

  const [rows, total, active, unsub, thisMonth] = await Promise.all([
    db.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
      select: { id: true, email: true, status: true, consentAt: true, consentPrivacyVersion: true, source: true, retainUntil: true },
    }),
    db.lead.count({ where }),
    db.lead.count({ where: { kind: "newsletter", status: { not: "unsubscribed" } } }),
    db.lead.count({ where: { kind: "newsletter", status: "unsubscribed" } }),
    db.lead.count({ where: { kind: "newsletter", status: { not: "unsubscribed" }, consentAt: { gte: monthStart } } }),
  ])
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const list: SubscriberRow[] = rows.map((r) => ({
    id: r.id,
    emailMasked: maskEmail(r.email),
    active: r.status !== "unsubscribed",
    consentAt: r.consentAt.toISOString(),
    policy: r.consentPrivacyVersion,
    source: r.source ?? "–",
    retainUntil: r.retainUntil.toISOString(),
  }))

  const href = (over: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    for (const [k, v] of Object.entries({ f, q, page: String(page), ...over })) if (v) p.set(k, v)
    const s = p.toString()
    return `/admin/newsletter${s ? `?${s}` : ""}`
  }
  const canEdit = user.permissions.includes("newsletter:edit")

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="People who subscribed to Aeon Express from the website. Only active subscribers may be emailed."
        actions={
          canEdit ? (
            <a href="/api/admin/newsletter/export" className={adminBtn.primary}>
              Export active (CSV)
            </a>
          ) : undefined
        }
      />

      <div className="mb-4 grid grid-cols-3 gap-3 max-[560px]:gap-2">
        {[
          ["Active", active],
          ["New this month", thisMonth],
          ["Unsubscribed", unsub],
        ].map(([label, n]) => (
          <div key={label as string} className="rounded-2xl border border-line bg-white p-4 max-[560px]:p-3">
            <span className="block text-[11px] font-black tracking-[.1em] text-mute uppercase max-[560px]:text-[10px]">{label}</span>
            <b className="text-[26px] tracking-[-0.03em] max-[560px]:text-[22px]">{n as number}</b>
          </div>
        ))}
      </div>

      <Card className="mb-4 grid gap-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((x) => (
            <Link key={x.key} href={href({ f: x.key || undefined, page: "1" })} aria-current={f === x.key ? "page" : undefined} className={cn("rounded-lg px-3 py-2 text-[13px] font-bold transition", f === x.key ? "bg-brand text-white" : "bg-pale text-ink hover:bg-sky")}>
              {x.label}
            </Link>
          ))}
        </div>
        <form method="get" className="flex flex-wrap gap-2">
          {f && <input type="hidden" name="f" value={f} />}
          <input name="q" defaultValue={q} placeholder="Find an email (e.g. to unsubscribe or delete someone)" aria-label="Search subscribers" className={cn(adminInput, "min-w-[200px] flex-1")} />
          <button type="submit" className={adminBtn.primary}>Search</button>
          {(q || f) && <Link href="/admin/newsletter" className={adminBtn.ghost}>Clear</Link>}
        </form>
      </Card>

      <p className="mb-2 text-[12px] leading-relaxed text-mute">
        DPDP Act: each subscriber gave consent on the website (date and policy version are stored). Email only active
        subscribers, include an unsubscribe link (<b>/newsletter/unsubscribe</b>) in every newsletter, never share the
        list outside the company, and delete a person when they ask. Records are deleted automatically after{" "}
        {retentionLabel(RETENTION_DAYS.newsletter)}. Exports, unsubscribes and deletions are recorded in the Audit Log.
      </p>

      <NewsletterClient rows={list} canEdit={canEdit} canDelete={user.permissions.includes("newsletter:delete")} />

      {pages > 1 && (
        <nav className="mt-5 flex items-center justify-between" aria-label="Pagination">
          <Link href={href({ page: String(page - 1) })} aria-disabled={page <= 1} className={cn(adminBtn.ghost, page <= 1 && "pointer-events-none opacity-40")}>Newer</Link>
          <span className="text-[13px] font-semibold text-mute">Page {page} of {pages}</span>
          <Link href={href({ page: String(page + 1) })} aria-disabled={page >= pages} className={cn(adminBtn.ghost, page >= pages && "pointer-events-none opacity-40")}>Older</Link>
        </nav>
      )}
    </>
  )
}
