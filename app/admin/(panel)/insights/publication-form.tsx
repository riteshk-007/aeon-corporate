"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Card, Field, Spinner } from "@/components/admin/ui"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { RichTextEditor } from "@/components/editor/rich-text-editor"
import { api } from "@/lib/admin-client"
import { PUBLICATION_TYPES, type PublicationType } from "@/lib/publications-shared"
import { ImagePlus, Plus } from "lucide-react"
import { NONE, Pick, categoryOptions } from "./pick"
import { DownloadButtonTool } from "./download-button-tool"
import { PdfDrop } from "./pdf-drop"

export type PublicationFormValue = {
  type: PublicationType
  title: string
  slug: string
  category: string
  excerpt: string
  bodyHtml: string
  publishedAt: string
  isPublished: boolean
  coverUrl: string
  fileUrl: string
}

export function PublicationForm({
  id,
  initial,
  canDelete,
  categories: saved,
}: {
  id?: string
  initial: PublicationFormValue
  canDelete: boolean
  categories: string[]
}) {
  const router = useRouter()
  const [v, setV] = useState(initial)
  // undefined = keep what is saved, null = remove it, {key} = a new upload
  const [cover, setCover] = useState<{ key: string } | null | undefined>(undefined)
  const [file, setFile] = useState<{ key: string } | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [categories, setCategories] = useState(saved)
  const [newCategory, setNewCategory] = useState<string | null>(null)
  const set = <K extends keyof PublicationFormValue>(k: K, val: PublicationFormValue[K]) => setV((p) => ({ ...p, [k]: val }))
  const label = PUBLICATION_TYPES[v.type].label.toLowerCase()

  const upload = async (picked: File | undefined, kind: "cover" | "file") => {
    if (!picked) return
    setBusy(true)
    const progress = toast.loading("Uploading…")
    const body = new FormData()
    body.append("file", picked)
    try {
      const res = await fetch("/api/admin/insights/upload", { method: "POST", body, credentials: "same-origin" })
      const json = (await res.json().catch(() => ({}))) as { key?: string; url?: string; error?: string }
      if (!res.ok || !json.key || !json.url) {
        toast.error(json.error ?? "Upload failed", { id: progress })
        return
      }
      if (kind === "cover") {
        setCover({ key: json.key })
        set("coverUrl", json.url)
      } else {
        setFile({ key: json.key })
        set("fileUrl", json.url)
      }
      toast.success("Uploaded. Save to keep it.", { id: progress })
    } catch {
      toast.error("Network error while uploading", { id: progress })
    } finally {
      setBusy(false)
    }
  }

  const addCategory = async () => {
    const name = (newCategory ?? "").trim()
    if (name.length < 2) return
    const res = await api("POST", "/api/admin/insights/categories", { name }, { success: "Category added" })
    if (!res.ok) return
    setCategories((list) => [...list, name].sort())
    set("category", name)
    setNewCategory(null)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const { coverUrl: _c, fileUrl: _f, ...fields } = v
    const body = { ...fields, cover, file }
    const res = id
      ? await api("PATCH", `/api/admin/insights/${id}`, body, { success: "Saved" })
      : await api("POST", "/api/admin/insights", body, { success: "Created" })
    setBusy(false)
    if (!res.ok) return
    router.push(PUBLICATION_TYPES[v.type].admin)
    router.refresh()
  }

  const remove = async () => {
    if (!id) return
    setBusy(true)
    const res = await api("DELETE", `/api/admin/insights/${id}`, undefined, { success: "Deleted" })
    setBusy(false)
    if (!res.ok) return
    router.push(PUBLICATION_TYPES[v.type].admin)
    router.refresh()
  }

  return (
    <form onSubmit={save} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* Writing column */}
      <div className="grid min-w-0 gap-5">
        <Card className="grid gap-4 p-5">
          <Field id="pub-title" label="Headline" required>
            <Input id="pub-title" required minLength={3} maxLength={200} value={v.title} onChange={(e) => set("title", e.target.value)} placeholder="Write a clear headline" className="h-11 text-[17px] font-semibold" />
          </Field>
          <Field id="pub-excerpt" label="Two-line summary" hint={`${v.excerpt.length}/400 characters, shown on the card`}>
            <Textarea id="pub-excerpt" rows={2} maxLength={400} value={v.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
          </Field>
        </Card>

        <Card className="p-5">
          <Label htmlFor="pub-body" className="mb-2 text-[13px] font-bold text-ink">
            Content {v.type !== "article" && <span className="font-normal text-mute">(optional when a PDF is attached)</span>}
          </Label>
          <RichTextEditor
            id="pub-body"
            aria-label="Content"
            value={v.bodyHtml}
            onChange={(html) => set("bodyHtml", html)}
            upload={{ scope: "insight" }}
            placeholder="Write here, or paste from Word…"
            minHeight={460}
            tools={(editor) => <DownloadButtonTool editor={editor} hasPdf={!!v.fileUrl} />}
          />
        </Card>
      </div>

      {/* Settings column */}
      <aside className="grid gap-4">
        <Card className="grid gap-4 p-4">
          <label className="flex items-center justify-between gap-3">
            <span>
              <b className="block text-[14px]">{v.isPublished ? "Published" : "Draft"}</b>
              <span className="text-[12px] text-mute">{v.isPublished ? "Visible on the website" : "Only visible here"}</span>
            </span>
            <Switch aria-label="Published" checked={v.isPublished} onCheckedChange={(c) => set("isPublished", c)} />
          </label>
          <Field id="pub-date" label="Date of posting" required>
            <Input id="pub-date" type="date" required value={v.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
          </Field>
          <Button type="submit" size="lg" disabled={busy}>
            {busy && <Spinner />} {busy ? "Please wait…" : id ? "Update" : v.isPublished ? `Publish ${label}` : "Save draft"}
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => router.push(PUBLICATION_TYPES[v.type].admin)}>Cancel</Button>
            {id && canDelete && (
              <Button type="button" variant="destructive" className="flex-1" disabled={busy} onClick={() => setConfirmOpen(true)}>Delete</Button>
            )}
          </div>
        </Card>

        <Card className="grid gap-4 p-4">
          <Field id="pub-type" label="Type">
            <Pick id="pub-type" label="Type" value={v.type} onChange={(t) => set("type", t as PublicationType)} options={Object.entries(PUBLICATION_TYPES).map(([value, t]) => ({ value, label: t.label }))} />
          </Field>
          <Field id="pub-category" label="Category">
            <Pick id="pub-category" label="Category" value={v.category || NONE} onChange={(c) => set("category", c === NONE ? "" : c)} options={categoryOptions(categories, v.category)} />
            {newCategory === null ? (
              <button type="button" onClick={() => setNewCategory("")} className="flex w-fit items-center gap-1 text-[12.5px] font-bold text-brand">
                <Plus size={13} /> New category
              </button>
            ) : (
              <div className="flex gap-2">
                <Input
                  autoFocus
                  aria-label="New category name"
                  maxLength={60}
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      void addCategory()
                    }
                    if (e.key === "Escape") setNewCategory(null)
                  }}
                />
                <Button type="button" onClick={() => void addCategory()}>Add</Button>
              </div>
            )}
          </Field>
          <Field id="pub-slug" label="Web address" hint="Leave empty to make it from the headline">
            <Input id="pub-slug" maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={v.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"))} />
          </Field>
        </Card>

        <Card className="grid gap-2 p-4">
          <b className="text-[13px]">Cover picture</b>
          <label className={`${v.type === "ebook" ? "mx-auto w-2/3 aspect-[3/4]" : "aspect-[16/9]"} group relative grid cursor-pointer place-items-center overflow-hidden rounded-lg border-2 border-dashed border-line bg-pale/50 text-center transition hover:border-brand focus-within:border-brand`}>
            {v.coverUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={v.coverUrl} alt="Current cover" className="absolute inset-0 size-full object-cover" />
                <span className="relative rounded-full bg-ink/75 px-3 py-1.5 text-[12px] font-bold text-white opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">Replace picture</span>
              </>
            ) : (
              <span className="grid justify-items-center gap-1 text-[12.5px] font-semibold text-mute">
                <ImagePlus size={24} /> Click to add a picture
              </span>
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => void upload(e.target.files?.[0], "cover")} className="sr-only" />
          </label>
          <p className="text-[12px] text-mute">JPG, PNG or WebP, up to 8 MB, {v.type === "ebook" ? "tall like a book cover (3:4)" : "wide (16:9)"}.</p>
          {v.coverUrl && (
            <button type="button" className="w-fit text-[12.5px] font-semibold text-destructive underline" onClick={() => { setCover(null); set("coverUrl", "") }}>
              Remove picture
            </button>
          )}
        </Card>

        <Card className="grid gap-2 p-4">
          <b className="text-[13px]">PDF {v.type === "article" && <span className="font-normal text-mute">(optional)</span>}</b>
          <PdfDrop
            id="pub-pdf"
            url={v.fileUrl}
            busy={busy}
            onFile={(f) => void upload(f, "file")}
            onRemove={() => { setFile(null); set("fileUrl", "") }}
          />
        </Card>
      </aside>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete this ${label}?`}
        description="It will be removed from the website, along with its uploaded pictures and PDF. This cannot be undone."
        onConfirm={() => { setConfirmOpen(false); void remove() }}
      />
    </form>
  )
}
