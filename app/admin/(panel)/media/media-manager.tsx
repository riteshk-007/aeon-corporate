"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Maximize2, Play, RefreshCw, Trash2, Upload } from "lucide-react"
import { api } from "@/lib/admin-client"
import { Badge, Card, Spinner, adminBtn, adminInput } from "@/components/admin/ui"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { MediaLightbox } from "@/components/site/media-lightbox"
import { cn } from "@/lib/utils"

export type AdminMedia = {
  id: string
  type: "image" | "video"
  title: string
  caption: string | null
  url: string
  size: number
  isPublished: boolean
}

type Uploaded = { key: string; url: string; mime: string; size: number; type: "image" | "video" }

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]
const MB = 1024 * 1024
const fmt = (n: number) => (n >= MB ? `${(n / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

/** Uploads one photo to R2 through our server (type checked there by its bytes). */
async function uploadFile(file: File, onProgress: (pct: number) => void): Promise<Uploaded> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error(`${file.name}: only JPG, PNG, WebP or GIF photos can be added`)
  if (file.size > 8 * MB) throw new Error(`${file.name}: photo is too large (max 8 MB)`)
  const form = new FormData()
  form.append("file", file)
  onProgress(30)
  const res = await fetch("/api/admin/media/upload", { method: "POST", body: form, credentials: "same-origin" })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error ?? "Upload failed")
  onProgress(100)
  return json as Uploaded
}
export function MediaManager({
  initial,
  canCreate,
  canEdit,
  canDelete,
  storageReady,
}: {
  initial: AdminMedia[]
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  storageReady: boolean
}) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [uploads, setUploads] = useState<{ name: string; pct: number }[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [orderDirty, setOrderDirty] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<AdminMedia | null>(null)
  const [view, setView] = useState<number | null>(null)
  const addInput = useRef<HTMLInputElement>(null)
  const replaceInput = useRef<HTMLInputElement>(null)
  const replaceFor = useRef<string | null>(null)

  const setProgress = (name: string, pct: number) => setUploads((u) => u.map((x) => (x.name === name ? { ...x, pct } : x)))

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return
    const list = [...files]
    setUploads((u) => [...u, ...list.map((f) => ({ name: f.name, pct: 0 }))])
    for (const file of list) {
      try {
        const up = await uploadFile(file, (p) => setProgress(file.name, p))
        const title = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim().slice(0, 120) || "Untitled"
        const res = await api<{ item: AdminMedia & { sortOrder: number } }>("POST", "/api/admin/media", { ...up, title })
        if (res.ok) setItems((i) => [...i, { ...res.data.item, type: res.data.item.type === "video" ? "video" : "image" }])
      } catch (e) {
        toast.error((e as Error).message)
      } finally {
        setUploads((u) => u.filter((x) => x.name !== file.name))
      }
    }
    toast.success("Upload finished")
    router.refresh()
  }

  const replaceFile = async (files: FileList | null) => {
    const id = replaceFor.current
    const file = files?.[0]
    if (!id || !file) return
    setBusy(id)
    try {
      const up = await uploadFile(file, () => {})
      const res = await api<{ item: AdminMedia }>("PATCH", `/api/admin/media/${id}`, { replace: { type: up.type, key: up.key, mime: up.mime } }, { success: "File replaced (old file deleted from R2)" })
      if (res.ok) setItems((i) => i.map((x) => (x.id === id ? { ...x, url: res.data.item.url, type: up.type, size: res.data.item.size } : x)))
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(null)
      replaceFor.current = null
    }
  }

  const patch = async (id: string, data: Partial<Pick<AdminMedia, "title" | "caption" | "isPublished">>, success?: string) => {
    setBusy(id)
    const res = await api("PATCH", `/api/admin/media/${id}`, data, { success })
    setBusy(null)
    if (res.ok) setItems((i) => i.map((x) => (x.id === id ? { ...x, ...data } : x)))
  }

  const saveOrder = async (next = items) => {
    const res = await api("PUT", "/api/admin/media", { ids: next.map((x) => x.id) }, { success: "Order saved" })
    if (res.ok) setOrderDirty(false)
  }

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return
    const next = [...items]
    const [m] = next.splice(from, 1)
    next.splice(to, 0, m)
    setItems(next)
    return next
  }

  const remove = async () => {
    const item = confirmDelete
    setConfirmDelete(null)
    if (!item) return
    setBusy(item.id)
    const res = await api("DELETE", `/api/admin/media/${item.id}`, undefined, { success: "Deleted (file removed from R2)" })
    setBusy(null)
    if (res.ok) setItems((i) => i.filter((x) => x.id !== item.id))
  }

  return (
    <div className="grid gap-4">
      {!storageReady && (
        <Card className="border-amber-300 bg-amber-50 p-4 text-[13.5px] text-amber-800">
          Cloudflare R2 is not configured, so files can't be uploaded yet.
        </Card>
      )}

      {canCreate && storageReady && (
        <Card
          className="grid place-items-center gap-3 border-2 border-dashed border-line p-8 text-center"
          // drop files anywhere on the card
          {...{
            onDragOver: (e: React.DragEvent) => !dragId && e.preventDefault(),
            onDrop: (e: React.DragEvent) => {
              if (dragId) return
              e.preventDefault()
              addFiles(e.dataTransfer.files)
            },
          }}
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-[#eaf3ff] text-brand">
            <Upload size={26} />
          </span>
          <div>
            <b className="block text-[16px]">Drop photos here</b>
            <span className="text-[13px] text-mute">JPG, PNG, WebP or GIF, up to 8 MB each · you can pick many at once</span>
          </div>
          <button type="button" onClick={() => addInput.current?.click()} className={adminBtn.primary}>
            Choose files
          </button>
          <input ref={addInput} type="file" multiple hidden accept={IMAGE_TYPES.join(",")} onChange={(e) => { addFiles(e.target.files); e.target.value = "" }} />
          {uploads.length > 0 && (
            <ul className="grid w-full max-w-[520px] gap-2 text-left">
              {uploads.map((u) => (
                <li key={u.name} className="rounded-lg bg-pale p-2.5 text-[12.5px]">
                  <div className="flex justify-between gap-2">
                    <span className="truncate font-semibold">{u.name}</span>
                    <span className="tabular-nums text-mute">{u.pct}%</span>
                  </div>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white">
                    <span className="block h-full rounded-full bg-brand transition-all" style={{ width: `${u.pct}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {canEdit && orderDirty && (
        <div className="sticky top-2 z-10 flex items-center justify-between gap-3 rounded-xl bg-ink px-4 py-3 text-[13.5px] text-white shadow-lg">
          <span>The order has changed.</span>
          <button type="button" onClick={() => saveOrder()} className="rounded-lg bg-sun px-4 py-2 font-bold">Save order</button>
        </div>
      )}

      {items.length === 0 ? (
        <Card className="p-10 text-center text-[14px] text-mute">No photos yet. The Media page shows “Coming soon” until you add some.</Card>
      ) : (
        <ul className="grid grid-cols-4 gap-4 max-[1200px]:grid-cols-3 max-[860px]:grid-cols-2 max-[520px]:grid-cols-1">
          {items.map((m, i) => (
            <li
              key={m.id}
              draggable={canEdit}
              onDragStart={() => setDragId(m.id)}
              onDragEnd={() => setDragId(null)}
              onDragOver={(e) => {
                if (!dragId || dragId === m.id) return
                e.preventDefault()
                const from = items.findIndex((x) => x.id === dragId)
                if (from !== i) { move(from, i); setOrderDirty(true) }
              }}
              className={cn(
                "group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_8px_24px_rgba(11,27,77,.05)] transition",
                dragId === m.id ? "border-brand opacity-50" : "border-line",
                !m.isPublished && "opacity-70",
                busy === m.id && "pointer-events-none opacity-50",
              )}
            >
              <div className="relative aspect-video bg-ink">
                {m.type === "video" ? (
                  <video src={`${m.url}#t=0.5`} preload="metadata" muted className="size-full object-cover" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt="" loading="lazy" className="size-full object-cover" />
                )}
                <button type="button" onClick={() => setView(i)} aria-label={`Preview ${m.title}`} className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
                  {m.type === "video" ? <Play size={34} /> : <Maximize2 size={28} />}
                </button>
                <span className="absolute top-2 left-2 flex gap-1.5">
                  <Badge tone="navy">#{i + 1}</Badge>
                  <Badge tone={m.type === "video" ? "amber" : "blue"}>{m.type === "video" ? "Video" : "Photo"}</Badge>
                  {!m.isPublished && <Badge tone="gray">Hidden</Badge>}
                </span>
                {canEdit && (
                  <span className="absolute top-2 right-2 grid size-8 cursor-grab place-items-center rounded-lg bg-white/90 text-ink" title="Drag to reorder">
                    <GripVertical size={16} />
                  </span>
                )}
              </div>

              <div className="grid gap-2 p-3">
                <input
                  defaultValue={m.title}
                  disabled={!canEdit}
                  maxLength={120}
                  aria-label="Title"
                  className={cn(adminInput, "font-semibold")}
                  onBlur={(e) => {
                    const v = e.target.value.trim()
                    if (!v) { e.target.value = m.title; return }
                    if (v !== m.title) patch(m.id, { title: v }, "Title saved")
                  }}
                />
                <textarea
                  defaultValue={m.caption ?? ""}
                  disabled={!canEdit}
                  maxLength={400}
                  rows={2}
                  placeholder="Caption (optional)"
                  aria-label="Caption"
                  className={cn(adminInput, "h-auto resize-none py-2")}
                  onBlur={(e) => {
                    const v = e.target.value.trim()
                    if (v !== (m.caption ?? "")) patch(m.id, { caption: v || null }, "Caption saved")
                  }}
                />
                <span className="text-[11.5px] text-mute">{fmt(m.size)}</span>
                <div className="flex flex-wrap items-center gap-1">
                  {canEdit && (
                    <>
                      <button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => { const n = move(i, i - 1); if (n) saveOrder(n) }} className={cn(adminBtn.ghost, "h-8 px-2")}><ArrowUp size={15} /></button>
                      <button type="button" aria-label="Move later" disabled={i === items.length - 1} onClick={() => { const n = move(i, i + 1); if (n) saveOrder(n) }} className={cn(adminBtn.ghost, "h-8 px-2")}><ArrowDown size={15} /></button>
                      <button type="button" onClick={() => patch(m.id, { isPublished: !m.isPublished }, m.isPublished ? "Hidden from the website" : "Shown on the website")} className={cn(adminBtn.ghost, "h-8 px-2.5 text-[12.5px]")}>
                        {m.isPublished ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Show</>}
                      </button>
                      <button type="button" onClick={() => { replaceFor.current = m.id; replaceInput.current?.click() }} className={cn(adminBtn.ghost, "h-8 px-2.5 text-[12.5px]")}>
                        {busy === m.id ? <Spinner /> : <RefreshCw size={14} />} Replace
                      </button>
                    </>
                  )}
                  {canDelete && (
                    <button type="button" aria-label="Delete" onClick={() => setConfirmDelete(m)} className={cn(adminBtn.danger, "ml-auto h-8 px-2.5")}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <input ref={replaceInput} type="file" hidden accept={IMAGE_TYPES.join(",")} onChange={(e) => { replaceFile(e.target.files); e.target.value = "" }} />



      <MediaLightbox items={items} index={view} onChange={setView} onClose={() => setView(null)} />
      <ConfirmDialog
        open={!!confirmDelete}
        onOpenChange={(o) => !o && setConfirmDelete(null)}
        title="Delete this item?"
        description={`"${confirmDelete?.title ?? ""}" will be removed from the website and its file deleted from R2. This cannot be undone.`}
        onConfirm={remove}
      />
    </div>
  )
}
