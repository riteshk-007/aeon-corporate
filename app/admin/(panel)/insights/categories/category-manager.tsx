"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { Card, Field, Spinner } from "@/components/admin/ui"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api } from "@/lib/admin-client"

type Row = { id: string; name: string; count: number }

export function CategoryManager({ rows, canCreate, canEdit, canDelete }: { rows: Row[]; canCreate: boolean; canEdit: boolean; canDelete: boolean }) {
  const router = useRouter()
  const [name, setName] = useState("")
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<Row | null>(null)
  const [deleting, setDeleting] = useState<Row | null>(null)

  const send = async (method: "POST" | "PATCH" | "DELETE", path: string, body: object | undefined, success: string) => {
    setBusy(true)
    const res = await api(method, path, body, { success })
    setBusy(false)
    if (res.ok) router.refresh()
    return res.ok
  }

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    if (await send("POST", "/api/admin/insights/categories", { name }, "Category added")) setName("")
  }

  const rename = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editing && (await send("PATCH", `/api/admin/insights/categories/${editing.id}`, { name: editing.name }, "Updated"))) setEditing(null)
  }

  return (
    <div className="grid max-w-[760px] gap-4">
      {canCreate && (
        <Card className="p-4">
          <form onSubmit={add} className="flex flex-wrap items-end gap-3">
            <Field id="new-category" label="New category" className="min-w-[220px] flex-1">
              <Input id="new-category" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Corporate Law" />
            </Field>
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? <Spinner /> : <Plus />} Add category
            </Button>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        <Table>
          <TableHeader className="bg-pale/60">
            <TableRow>
              <TableHead className="pl-4">Name</TableHead>
              <TableHead>Items</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="pl-4 font-semibold">{r.name}</TableCell>
                <TableCell className="text-mute">{r.count}</TableCell>
                <TableCell className="pr-4 text-right whitespace-nowrap">
                  {canEdit && (
                    <Button type="button" variant="ghost" size="icon" aria-label={`Rename ${r.name}`} onClick={() => setEditing(r)}><Pencil size={16} /></Button>
                  )}
                  {canDelete && (
                    <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${r.name}`} className="text-destructive" onClick={() => setDeleting(r)}><Trash2 size={16} /></Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow><TableCell colSpan={3} className="py-10 text-center text-mute">No categories yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          {editing && (
            <form onSubmit={rename} className="grid gap-4">
              <DialogHeader><DialogTitle>Rename category</DialogTitle></DialogHeader>
              <Field id="rename-category" label="Name">
                <Input id="rename-category" required minLength={2} maxLength={60} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </Field>
              <DialogFooter>
                <Button type="button" variant="outline" size="lg" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" size="lg" disabled={busy}>{busy && <Spinner />} Update</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this category?"
        description={`“${deleting?.name ?? ""}” will be removed. Its ${deleting?.count ?? 0} item(s) stay on the site without a category.`}
        onConfirm={() => { const r = deleting; setDeleting(null); if (r) void send("DELETE", `/api/admin/insights/categories/${r.id}`, undefined, "Category deleted") }}
      />
    </div>
  )
}
