"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ExternalLink, ImageOff, MoreHorizontal, Pencil, Search, Trash2, Zap } from "lucide-react"
import { Badge, Card, Field, Spinner } from "@/components/admin/ui"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api } from "@/lib/admin-client"
import { PUBLICATION_TYPES, formatDate, publicationHref, type PublicationType } from "@/lib/publications-shared"
import { NONE, Pick, categoryOptions } from "./pick"

export type Row = {
  id: string
  type: PublicationType
  title: string
  slug: string
  category: string
  coverUrl: string
  /** YYYY-MM-DD */
  date: string
  isPublished: boolean
}

export function PublicationTable({
  rows,
  categories,
  showType,
  canEdit,
  canDelete,
}: {
  rows: Row[]
  categories: string[]
  showType: boolean
  canEdit: boolean
  canDelete: boolean
}) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("all")
  const [status, setStatus] = useState("all")
  const [busy, setBusy] = useState<string | null>(null)
  const [quick, setQuick] = useState<Row | null>(null)
  const [deleting, setDeleting] = useState<Row | null>(null)

  const shown = rows.filter(
    (r) =>
      r.title.toLowerCase().includes(query.trim().toLowerCase()) &&
      (category === "all" || r.category === category) &&
      (status === "all" || (status === "published") === r.isPublished),
  )

  const change = async (id: string, body: object, success: string) => {
    setBusy(id)
    const res = await api("PATCH", `/api/admin/insights/${id}/quick`, body, { success })
    setBusy(null)
    if (res.ok) router.refresh()
    return res.ok
  }

  const saveQuick = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quick) return
    const ok = await change(quick.id, { title: quick.title, category: quick.category, publishedAt: quick.date, isPublished: quick.isPublished }, "Saved")
    if (ok) setQuick(null)
  }

  const remove = async () => {
    const row = deleting
    setDeleting(null)
    if (!row) return
    setBusy(row.id)
    const res = await api("DELETE", `/api/admin/insights/${row.id}`, undefined, { success: "Deleted" })
    setBusy(null)
    if (res.ok) router.refresh()
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mute" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search headline…" aria-label="Search headline" className="pl-9" />
        </div>
        <Pick label="Filter by category" value={category} onChange={setCategory} className="w-[190px]" options={[{ value: "all", label: "All categories" }, ...categories.map((c) => ({ value: c, label: c }))]} />
        <Pick label="Filter by status" value={status} onChange={setStatus} className="w-[150px]" options={[{ value: "all", label: "All status" }, { value: "published", label: "Published" }, { value: "draft", label: "Drafts" }]} />
      </div>

      <Table>
        <TableHeader className="bg-pale/60">
          <TableRow>
            <TableHead className="w-[104px] pl-4">Cover</TableHead>
            <TableHead className="min-w-[220px]">Headline</TableHead>
            {showType && <TableHead className="max-[900px]:hidden">Type</TableHead>}
            <TableHead className="max-[760px]:hidden">Category</TableHead>
            <TableHead className="max-[760px]:hidden">Date</TableHead>
            <TableHead>Published</TableHead>
            <TableHead className="w-[60px] pr-4 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="pl-4">
                {r.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.coverUrl} alt="" className="h-12 w-20 rounded-md border border-line object-cover" />
                ) : (
                  <span className="grid h-12 w-20 place-items-center rounded-md bg-pale text-mute"><ImageOff size={16} /></span>
                )}
              </TableCell>
              <TableCell>
                {canEdit ? (
                  <Link href={`/admin/insights/${r.id}`} className="line-clamp-2 font-semibold text-ink hover:text-brand">{r.title}</Link>
                ) : (
                  <span className="line-clamp-2 font-semibold">{r.title}</span>
                )}
                <span className="mt-0.5 block max-w-[320px] truncate text-[12px] text-mute">/{r.slug}</span>
              </TableCell>
              {showType && <TableCell className="whitespace-nowrap max-[900px]:hidden">{PUBLICATION_TYPES[r.type]?.label}</TableCell>}
              <TableCell className="max-[760px]:hidden">{r.category ? <Badge tone="blue">{r.category}</Badge> : <span className="text-mute">—</span>}</TableCell>
              <TableCell className="whitespace-nowrap text-mute max-[760px]:hidden">{formatDate(r.date)}</TableCell>
              <TableCell>
                <span className="flex items-center gap-2">
                  <Switch
                    aria-label={`Published: ${r.title}`}
                    checked={r.isPublished}
                    disabled={!canEdit || busy === r.id}
                    onCheckedChange={(on) => void change(r.id, { isPublished: on }, on ? "Published" : "Moved to draft")}
                  />
                  <span className="text-[12px] font-semibold text-mute max-[1100px]:hidden">{r.isPublished ? "Live" : "Draft"}</span>
                </span>
              </TableCell>
              <TableCell className="pr-4 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon" aria-label={`Actions for ${r.title}`} />}>
                    {busy === r.id ? <Spinner /> : <MoreHorizontal size={18} />}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    {canEdit && (
                      <>
                        <DropdownMenuItem onClick={() => setQuick(r)}><Zap /> Quick edit</DropdownMenuItem>
                        <DropdownMenuItem render={<Link href={`/admin/insights/${r.id}`} />}><Pencil /> Full edit</DropdownMenuItem>
                      </>
                    )}
                    {r.isPublished && (
                      <DropdownMenuItem render={<Link href={publicationHref(r)} target="_blank" />}><ExternalLink /> View on site</DropdownMenuItem>
                    )}
                    {canDelete && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={() => setDeleting(r)}><Trash2 /> Delete</DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
          {shown.length === 0 && (
            <TableRow>
              <TableCell colSpan={showType ? 7 : 6} className="py-12 text-center text-mute">
                {rows.length ? "Nothing matches these filters." : "Nothing here yet. Use the Add button above."}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <p className="border-t border-line px-4 py-2.5 text-[12px] text-mute">Showing {shown.length} of {rows.length}</p>

      <Dialog open={!!quick} onOpenChange={(open) => !open && setQuick(null)}>
        <DialogContent className="sm:max-w-lg">
          {quick && (
            <form onSubmit={saveQuick} className="grid gap-4">
              <DialogHeader>
                <DialogTitle>Quick edit</DialogTitle>
                <DialogDescription>For the picture or the text, use Full edit.</DialogDescription>
              </DialogHeader>
              <Field id="quick-title" label="Headline" required>
                <Input id="quick-title" required minLength={3} maxLength={200} value={quick.title} onChange={(e) => setQuick({ ...quick, title: e.target.value })} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="quick-category" label="Category">
                  <Pick id="quick-category" label="Category" value={quick.category || NONE} onChange={(v) => setQuick({ ...quick, category: v === NONE ? "" : v })} options={categoryOptions(categories, quick.category)} />
                </Field>
                <Field id="quick-date" label="Date of posting">
                  <Input id="quick-date" type="date" required value={quick.date} onChange={(e) => setQuick({ ...quick, date: e.target.value })} />
                </Field>
              </div>
              <label className="flex items-center gap-3 text-[14px] font-semibold">
                <Switch checked={quick.isPublished} onCheckedChange={(on) => setQuick({ ...quick, isPublished: on })} />
                Published on the website
              </label>
              <DialogFooter>
                <Button type="button" variant="outline" size="lg" onClick={() => setQuick(null)}>Cancel</Button>
                <Button type="submit" size="lg" disabled={busy === quick.id}>{busy === quick.id && <Spinner />} Update</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this item?"
        description={`“${deleting?.title ?? ""}” will be removed from the website, along with its uploaded pictures and PDF. This cannot be undone.`}
        onConfirm={() => void remove()}
      />
    </Card>
  )
}
