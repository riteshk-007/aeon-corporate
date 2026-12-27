import { NextResponse } from "next/server"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, route } from "@/lib/auth/request"
import { putObject, storageConfigured } from "@/lib/storage"
import { joinPieces } from "@/lib/upload-pieces"
import { MAX_COVER_BYTES, MAX_PDF_BYTES, PUBLICATION_FOLDER } from "@/lib/publications-shared"

export const runtime = "nodejs"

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
  const buf = await joinPieces(data, Buffer.from(await file.arrayBuffer()), actor.id, 4)
  if (!buf) return NextResponse.json({ ok: true })
  const mime = sniff(buf)
  if (!mime) throw new ApiError(415, "Only JPG, PNG, WebP pictures or PDF files are allowed")
  if (buf.length > (mime === "application/pdf" ? MAX_PDF_BYTES : MAX_COVER_BYTES)) throw new ApiError(413, "File is too large (pictures 8 MB, PDF 15 MB)")
  const { key, url } = await putObject({ folder: PUBLICATION_FOLDER, body: buf, mime })
  await audit({ actor, action: "insights.upload", target: key, ip: clientIp(req) })
  return NextResponse.json({ key, url }, { status: 201 })
})
