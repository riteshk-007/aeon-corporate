import { NextResponse } from "next/server"
import { z } from "zod"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, route } from "@/lib/auth/request"
import { deleteObjects, getObject, putObject, putTemp, storageConfigured, tempKey } from "@/lib/storage"
import { MAX_COVER_BYTES, MAX_PDF_BYTES, PUBLICATION_FOLDER } from "@/lib/publications-shared"

export const runtime = "nodejs"

const piecesSchema = z
  .object({ upload: z.uuid(), part: z.coerce.number().int().min(0), parts: z.coerce.number().int().min(2).max(4) })
  .refine((v) => v.part < v.parts, "Invalid upload")

/** Identify the file by its first bytes, not by what the browser claims. */
function sniff(buf: Buffer): string | null {
  if (buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg"
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png"
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "image/webp"
  if (buf.subarray(0, 5).toString() === "%PDF-") return "application/pdf"
  return null
}

/** Uploads a cover picture or a PDF to R2. It is attached when the form is saved. */
export const POST = route(async (req: Request) => {
  const actor = await apiAuth(req, ["insights:create", "insights:edit"], { multipart: true })
  if (!storageConfigured()) throw new ApiError(503, "File storage (Cloudflare R2) is not configured")
  if (Number(req.headers.get("content-length") ?? 0) > MAX_PDF_BYTES + 64 * 1024) throw new ApiError(413, "File is too large (max 15 MB)")
  const data = await req.formData()
  const file = data.get("file")
  if (!(file instanceof File)) throw new ApiError(400, "No file received")
  let buf: Buffer = Buffer.from(await file.arrayBuffer())

  // A big PDF arrives in pieces, one request each and in order (see lib/upload-client.ts).
  let pieces: string[] = []
  if (data.has("parts")) {
    const { upload, part, parts } = piecesSchema.parse({ upload: data.get("upload"), part: data.get("part"), parts: data.get("parts") })
    pieces = Array.from({ length: parts - 1 }, (_, i) => tempKey(`${actor.id}/${upload}/${i}`))
    if (part < parts - 1) {
      await putTemp(pieces[part], buf)
      return NextResponse.json({ ok: true })
    }
    const earlier = await Promise.all(pieces.map(getObject))
    if (earlier.some((p) => !p)) throw new ApiError(400, "The file did not finish uploading. Please try again.")
    buf = Buffer.concat([...(earlier as Buffer[]), buf])
    // shortcut: pieces of an upload that was never finished stay in R2 under tmp/, add a lifecycle rule there if they pile up
    await deleteObjects(pieces).catch((e) => console.error("[insights] temp pieces", e))
  }
  const mime = sniff(buf)
  if (!mime) throw new ApiError(415, "Only JPG, PNG, WebP pictures or PDF files are allowed")
  if (buf.length > (mime === "application/pdf" ? MAX_PDF_BYTES : MAX_COVER_BYTES)) throw new ApiError(413, "File is too large (pictures 8 MB, PDF 15 MB)")
  const { key, url } = await putObject({ folder: PUBLICATION_FOLDER, body: buf, mime })
  await audit({ actor, action: "insights.upload", target: key, ip: clientIp(req) })
  return NextResponse.json({ key, url }, { status: 201 })
})
