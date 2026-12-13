"use client"

import { useState } from "react"
import type { Editor } from "@tiptap/react"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { Field, Spinner } from "@/components/admin/ui"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { PdfDrop } from "./pdf-drop"
import { Pick } from "./pick"

const COLORS = [
  { value: "dl-btn-blue", label: "Blue" },
  { value: "dl-btn-orange", label: "Orange" },
  { value: "dl-btn-outline", label: "White with blue border" },
]
const SOURCES = [
  { value: "main", label: "The PDF attached on the right" },
  { value: "upload", label: "Upload another PDF" },
  { value: "link", label: "A web link" },
]

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/** Puts a coloured download button wherever the cursor is in the text. */
export function DownloadButtonTool({ editor, hasPdf }: { editor: Editor; hasPdf: boolean }) {
  const [open, setOpen] = useState(false)
  const [label, setLabel] = useState("Download E-Book")
  const [color, setColor] = useState("dl-btn-blue")
  const [source, setSource] = useState("main")
  const [href, setHref] = useState("")
  const [busy, setBusy] = useState(false)

  const upload = async (file?: File) => {
    if (!file) return
    setBusy(true)
    const body = new FormData()
    body.append("file", file)
    try {
      const res = await fetch("/api/admin/insights/upload", { method: "POST", body, credentials: "same-origin" })
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
      if (!res.ok || !json.url) toast.error(json.error ?? "Upload failed")
      else setHref(json.url)
    } catch {
      toast.error("Network error while uploading")
    } finally {
      setBusy(false)
    }
  }

  const insert = () => {
    const target = source === "main" ? "#download" : href.trim()
    if (!label.trim()) return toast.error("Write the button text")
    if (source !== "main" && !/^https:\/\//.test(target)) return toast.error(source === "upload" ? "Upload the PDF first" : "The link must start with https://")
    editor.chain().focus().insertContent(`<p><a href="${esc(target)}" target="_blank" class="dl-btn ${color}">${esc(label.trim())}</a></p><p></p>`).run()
    setOpen(false)
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        <Download /> Add download button
      </Button>
      <span className="text-[12px] text-mute">Click in the text first; the button goes there.</span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-32px)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add download button</DialogTitle>
            <DialogDescription>You can add as many as you like.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <Field id="dl-label" label="Button text">
              <Input id="dl-label" maxLength={60} value={label} onChange={(e) => setLabel(e.target.value)} />
            </Field>
            <Field id="dl-color" label="Colour">
              <Pick id="dl-color" label="Colour" value={color} onChange={setColor} options={COLORS} />
              <span className="rich-content mt-1"><a className={`dl-btn ${color}`}>{label || "Button"}</a></span>
            </Field>
            <Field id="dl-source" label="It downloads" hint={source === "main" && !hasPdf ? "Remember to attach the PDF before publishing." : undefined}>
              <Pick id="dl-source" label="It downloads" value={source} onChange={(s) => { setSource(s); setHref("") }} options={SOURCES} />
            </Field>
            {source === "upload" && (
              <Field id="dl-file" label="PDF">
                <PdfDrop id="dl-file" url={href} busy={busy} onFile={(f) => void upload(f)} onRemove={() => setHref("")} />
              </Field>
            )}
            {source === "link" && (
              <Field id="dl-link" label="Link">
                <Input id="dl-link" type="url" value={href} onChange={(e) => setHref(e.target.value)} placeholder="https://" />
              </Field>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="lg" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="button" size="lg" disabled={busy} onClick={insert}>{busy && <Spinner />} Add button</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
