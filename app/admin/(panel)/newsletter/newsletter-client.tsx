"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { api, formatDate } from "@/lib/admin-client"
import { Badge, Card, adminBtn } from "@/components/admin/ui"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { cn } from "@/lib/utils"

export type SubscriberRow = {
  id: string
  emailMasked: string
  active: boolean
  consentAt: string
  policy: string
  source: string
  retainUntil: string
}

export function NewsletterClient({ rows, canEdit, canDelete }: { rows: SubscriberRow[]; canEdit: boolean; canDelete: boolean }) {
  const router = useRouter()
  const [confirm, setConfirm] = useState<{ row: SubscriberRow; action: "unsubscribe" | "delete" } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const run = async () => {
    if (!confirm) return
    const { row, action } = confirm
    setConfirm(null)
    setBusy(row.id)
    const res = await api(action === "delete" ? "DELETE" : "PATCH", `/api/admin/newsletter/${row.id}`, action === "delete" ? undefined : {}, {
      success: action === "delete" ? "Subscriber deleted" : "Unsubscribed",
    })
    setBusy(null)
    if (res.ok) router.refresh()
  }

  if (rows.length === 0) {
    return <Card className="p-8 text-center text-[14px] text-mute">No subscribers here yet.</Card>
  }

  return (
    <>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13.5px]">
            <thead className="bg-pale text-[11px] font-black tracking-[.08em] text-mute uppercase">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Consent given</th>
                <th className="px-4 py-3">Signed up on</th>
                <th className="px-4 py-3">Auto-delete</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={cn("border-t border-line", busy === r.id && "opacity-50")}>
                  <td className="px-4 py-3 font-semibold">{r.emailMasked}</td>
                  <td className="px-4 py-3">{r.active ? <Badge tone="green">Active</Badge> : <Badge tone="gray">Unsubscribed</Badge>}</td>
                  <td className="px-4 py-3">
                    {formatDate(r.consentAt)}
                    <span className="block text-[11.5px] text-mute">Policy v{r.policy}</span>
                  </td>
                  <td className="max-w-[180px] truncate px-4 py-3 text-mute" title={r.source}>{r.source}</td>
                  <td className="px-4 py-3 text-mute">{new Date(r.retainUntil).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" })}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {canEdit && r.active && (
                        <button type="button" disabled={busy === r.id} onClick={() => setConfirm({ row: r, action: "unsubscribe" })} className={cn(adminBtn.ghost, "h-8 px-3 text-[12.5px]")}>
                          Unsubscribe
                        </button>
                      )}
                      {canDelete && (
                        <button type="button" disabled={busy === r.id} onClick={() => setConfirm({ row: r, action: "delete" })} className={cn(adminBtn.danger, "h-8 px-3 text-[12.5px]")}>
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm?.action === "delete" ? "Delete this subscriber?" : "Unsubscribe this person?"}
        description={
          confirm?.action === "delete"
            ? `${confirm.row.emailMasked} and their consent record will be permanently deleted. This cannot be undone.`
            : `${confirm?.row.emailMasked ?? ""} will stop receiving Aeon Express. They can only re-join by subscribing again themselves.`
        }
        confirmLabel={confirm?.action === "delete" ? "Delete" : "Unsubscribe"}
        onConfirm={run}
      />
    </>
  )
}
