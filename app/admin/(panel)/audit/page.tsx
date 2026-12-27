import Link from "next/link"
import { db } from "@/lib/db"
import { requirePagePermission } from "@/lib/auth/guards"
import { Badge, Card, PageHeader, adminBtn, adminInput } from "@/components/admin/ui"
import { formatDate } from "@/lib/admin-client"
import { AUDIT_AREAS, actionText, targetText } from "@/lib/audit-text"
import { AUDIT_MAX, AUDIT_PRUNE } from "@/lib/auth/audit"
import { cn } from "@/lib/utils"

export const metadata = { title: "Audit Log" }

const PAGE_SIZE = 40

const tone = (action: string) =>
  action.includes("failed") ||
  action.includes("locked") ||
  action.includes("delete")
    ? "red"
    : action.startsWith("auth.login") || action.startsWith("auth.logout")
      ? "gray"
      : "blue"

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; who?: string; area?: string }>
}) {
  await requirePagePermission("audit:view")
  const sp = await searchParams
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1)
  const who = (sp.who ?? "").slice(0, 254)
  const area = AUDIT_AREAS.some((x) => x.key === sp.area) ? sp.area : undefined
  const where = { ...(who ? { actorEmail: who } : {}), ...(area ? { action: { startsWith: area } } : {}) }

  const [rows, total, people] = await Promise.all([
    db.auditLog.findMany({
      where,
      include: { actor: { select: { name: true, isSuperAdmin: true, role: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    }),
    db.auditLog.count({ where }),
    // Everyone who did something, deleted admins included; mistyped sign-in emails are left out.
    db.auditLog.groupBy({ by: ["actorEmail"], where: { actorEmail: { not: null }, action: { notIn: ["auth.login_failed", "auth.locked"] } }, orderBy: { actorEmail: "asc" } }),
  ])
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const href = (to: number) => `/admin/audit?${new URLSearchParams({ ...(who ? { who } : {}), ...(area ? { area } : {}), page: String(to) })}`
  const person = (r: (typeof rows)[number]) => (
    <>
      <b className="block">{r.actor?.name ?? r.actorEmail ?? "System"}</b>
      <span className="block text-[12px] font-normal text-mute">
        {r.actor ? `${r.actor.isSuperAdmin ? "Super admin" : r.actor.role.name} · ${r.actorEmail}` : r.actorEmail ? "Not signed in, or the account was deleted" : ""}
      </span>
    </>
  )

  return (
    <>
      <PageHeader
        title="Audit Log"
        description={`Who did what, and when: sign-ins, wrong passwords and every change. The latest ${AUDIT_MAX.toLocaleString("en-IN")} entries are kept; past that, the oldest ${AUDIT_PRUNE} are removed automatically.`}
      />
      <Card className="mb-4 p-3">
        <form method="get" className="flex flex-wrap gap-2">
          <select name="who" defaultValue={who} aria-label="Person" className={cn(adminInput, "min-w-[200px] flex-1")}>
            <option value="">Everyone</option>
            {people.map((p) => (<option key={p.actorEmail} value={p.actorEmail!}>{p.actorEmail}</option>))}
          </select>
          <select name="area" defaultValue={area ?? ""} aria-label="Area" className={cn(adminInput, "min-w-[160px] flex-1")}>
            <option value="">Everything</option>
            {AUDIT_AREAS.map((x) => (<option key={x.key} value={x.key}>{x.label}</option>))}
          </select>
          <button type="submit" className={adminBtn.primary}>Show</button>
          {(who || area) && <Link href="/admin/audit" className={adminBtn.ghost}>Clear</Link>}
        </form>
      </Card>
      <Card className="overflow-hidden max-[760px]:hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="bg-pale text-[11px] font-black tracking-[.12em] text-mute uppercase">
              <tr>
                <th className="px-5 py-3.5">When</th>
                <th className="px-3 py-3.5">Action</th>
                <th className="px-3 py-3.5">Who</th>
                <th className="px-3 py-3.5">What</th>
                <th className="px-5 py-3.5">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="align-top hover:bg-pale/50">
                  <td className="px-5 py-3 whitespace-nowrap text-mute">
                    {formatDate(r.createdAt)}
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={tone(r.action)}>{actionText(r.action)}</Badge>
                  </td>
                  <td className="px-3 py-3 font-semibold">
                    {person(r)}
                  </td>
                  <td className="max-w-[320px] px-3 py-3 text-mute [overflow-wrap:anywhere]">{targetText(r.target, r.meta)}</td>
                  <td className="px-5 py-3 font-mono text-[12px] text-mute">
                    {r.ip ?? "–"}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-mute">
                    No activity yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Phones: one card per entry */}
      <ul className="grid gap-3 min-[761px]:hidden">
        {rows.map((r) => (
          <li key={r.id}>
            <Card className="grid gap-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone={tone(r.action)}>{actionText(r.action)}</Badge>
                <span className="text-[12px] text-mute">{formatDate(r.createdAt)}</span>
              </div>
              <div className="text-[13px] font-semibold [overflow-wrap:anywhere]">{person(r)}</div>
              <p className="text-[12px] text-mute [overflow-wrap:anywhere]">{targetText(r.target, r.meta)}</p>
              {r.ip && <p className="font-mono text-[11px] text-mute">{r.ip}</p>}
            </Card>
          </li>
        ))}
        {rows.length === 0 && <li className="p-6 text-center text-[13px] text-mute">No activity yet.</li>}
      </ul>

      {pages > 1 && (
        <nav
          className="mt-5 flex items-center justify-between"
          aria-label="Pagination"
        >
          <Link
            href={href(page - 1)}
            aria-disabled={page <= 1}
            className={cn(
              adminBtn.ghost,
              page <= 1 && "pointer-events-none opacity-40",
            )}
          >
            Newer
          </Link>
          <span className="text-[13px] font-semibold text-mute">
            Page {page} of {pages}
          </span>
          <Link
            href={href(page + 1)}
            aria-disabled={page >= pages}
            className={cn(
              adminBtn.ghost,
              page >= pages && "pointer-events-none opacity-40",
            )}
          >
            Older
          </Link>
        </nav>
      )}
    </>
  )
}
