"use client"

import { useState } from "react"
import { CheckCircle2, ExternalLink, FileText, Trash2, UploadCloud } from "lucide-react"
import { toast } from "sonner"
import { Spinner } from "@/components/admin/ui"
import { cn } from "@/lib/utils"

const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)

/**
 * Click-or-drag box for one PDF. Shows the uploading state, then the chosen file with
 * open, replace and remove.
 */
export function PdfDrop({
  id,
  url,
  busy,
  onFile,
  onRemove,
}: {
  id: string
  /** the uploaded PDF, or "" when there is none yet */
  url: string
  busy: boolean
  /** uploads it; false when that failed */
  onFile: (file: File) => Promise<boolean>
  onRemove: () => void
}) {
  const [over, setOver] = useState(false)
  const [picked, setPicked] = useState<{ name: string; size: number } | null>(null)

  const take = async (file?: File) => {
    if (!file || busy) return
    if (file.type !== "application/pdf") return void toast.error("Only a PDF can be attached")
    const before = picked
    setPicked({ name: file.name, size: file.size })
    if (!(await onFile(file))) setPicked(before)
  }
  const input = (
    <input
      id={id}
      type="file"
      accept="application/pdf"
      disabled={busy}
      className="sr-only"
      onChange={(e) => {
        void take(e.target.files?.[0])
        e.target.value = ""
      }}
    />
  )
  const drag = {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault()
      setOver(true)
    },
    onDragLeave: () => setOver(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault()
      setOver(false)
      void take(e.dataTransfer.files[0])
    },
  }

  if (url && !busy) {
    return (
      <div {...drag} className={cn("rounded-xl border bg-emerald-50/60 p-3", over ? "border-brand" : "border-emerald-200")}>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-white text-red-500 shadow-sm"><FileText size={22} /></span>
          <span className="min-w-0 flex-1">
            <b className="block truncate text-[13.5px] text-ink">{picked?.name ?? "PDF attached"}</b>
            <span className="flex items-center gap-1 text-[12px] font-semibold text-emerald-700">
              <CheckCircle2 size={13} /> Uploaded{picked ? ` · ${size(picked.size)}` : ""}
            </span>
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-[12.5px] font-bold">
          <a href={url} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-brand hover:border-brand">
            <ExternalLink size={13} /> Open
          </a>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-ink focus-within:border-brand hover:border-brand">
            <UploadCloud size={13} /> Replace
            {input}
          </label>
          <button type="button" onClick={() => { setPicked(null); onRemove() }} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-destructive hover:border-destructive">
            <Trash2 size={13} /> Remove
          </button>
        </div>
      </div>
    )
  }

  return (
    <label
      {...drag}
      className={cn(
        "grid cursor-pointer justify-items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition focus-within:border-brand hover:border-brand hover:bg-[#eef5ff]",
        over ? "border-brand bg-[#eef5ff]" : "border-line bg-pale/50",
        busy && "pointer-events-none opacity-70",
      )}
    >
      <span className="grid size-11 place-items-center rounded-full bg-white text-brand shadow-sm">
        {busy ? <Spinner className="size-5" /> : <UploadCloud size={22} />}
      </span>
      <b className="text-[13.5px] text-ink">{busy ? "Uploading…" : "Choose a PDF"}</b>
      <span className="text-[12px] text-mute">{busy && picked ? picked.name : "or drag it here · up to 15 MB"}</span>
      {input}
    </label>
  )
}
