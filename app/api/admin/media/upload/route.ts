import { NextResponse } from "next/server"
import { audit } from "@/lib/auth/audit"
import { apiAuth } from "@/lib/auth/guards"
import { ApiError, clientIp, route } from "@/lib/auth/request"
import { EXT, putObject, storageConfigured } from "@/lib/storage"
import { MAX_IMAGE_BYTES, MEDIA_FOLDER } from "@/lib/media"

export const runtime = "nodejs"

/** Identify an image by its first bytes, not by what the browser claims. */
function sniff(buf: Buffer): string | null {
  if (buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg"
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png"
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "image/webp"
  if (buf.subarray(0, 3).toString() === "GIF") return "image/gif"
  return null
}

/**
 * Uploads one gallery photo (multipart form, up to 8 MB) to R2 through the server, type checked by its
 * bytes. The item itself is saved afterwards with POST /api/admin/media (which re-checks the stored file).
 */
export const POST = route(async (req: Request) => {
  const actor = await apiAuth(req, ["media:create", "media:edit"], { multipart: true })
  if (!storageConfigured()) throw new ApiError(503, "File storage (Cloudflare R2) is not configured")

  const declared = Number(req.headers.get("content-length") ?? 0)
  if (declared > MAX_IMAGE_BYTES + 64 * 1024) throw new ApiError(413, "Image is too large (max 8 MB)")
  const file = (await req.formData()).get("file")
  if (!(file instanceof File)) throw new ApiError(400, "No file received")
  if (file.size > MAX_IMAGE_BYTES) throw new ApiError(413, "Image is too large (max 8 MB)")
  const buf = Buffer.from(await file.arrayBuffer())
  const mime = sniff(buf)
  if (!mime || !EXT[mime] || mime === "application/pdf") throw new ApiError(415, "Only JPG, PNG, WebP or GIF images are allowed")
  const { key, url } = await putObject({ folder: MEDIA_FOLDER, body: buf, mime })
  await audit({ actor, action: "media.upload", target: key, ip: clientIp(req) })
  return NextResponse.json({ key, url, mime, size: buf.length, type: "image" }, { status: 201 })
})
