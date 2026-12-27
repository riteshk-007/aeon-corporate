"use client"

import { useRef, useState } from "react"
import { ImagePlus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { uploadFile } from "@/lib/upload-client"
import { Spinner } from "@/components/admin/ui"

/** Single-image picker that uploads to Cloudflare R2 through /api/admin/upload. */
export function ImageField({
  value,
  onChange,
  scope,
  ownerId,
  label,
}: {
  value: string | null
  onChange: (url: string | null) => void
  scope: string
  ownerId?: string
  label: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const upload = async (file: File) => {
    setBusy(true)
    try {
      const { url } = await uploadFile(`/api/admin/upload?scope=${encodeURIComponent(scope)}`, file, ownerId ? { ownerId } : {})
      onChange(url)
      toast.success("Image uploaded. Save to keep it.")
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-2">
      <span className="text-[13px] font-bold text-ink">{label}</span>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="max-h-48 w-full max-w-sm rounded-xl border border-line object-cover" />
      ) : (
        <p className="text-[13px] text-mute">No image yet. JPG, PNG, WebP or GIF. Large photos are made smaller for you.</p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={busy} onClick={() => ref.current?.click()}>
          {busy ? <Spinner /> : <ImagePlus />} {value ? "Replace image" : "Upload image"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" className="text-destructive" onClick={() => onChange(null)}>
            <Trash2 /> Remove
          </Button>
        )}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ""
          if (f) void upload(f)
        }}
      />
    </div>
  )
}
