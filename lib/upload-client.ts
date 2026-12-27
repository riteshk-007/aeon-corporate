/** The hosting (Vercel) refuses any request over 4.5 MB, so pictures are made smaller and PDFs go up in pieces. */
export const MAX_REQUEST_BYTES = 4 * 1024 * 1024
const MAX_SIDE = 2400

/** Large photos become a lighter WebP before uploading; small ones and GIFs are left as they are. */
async function shrinkImage(file: File): Promise<File> {
  if (file.type === "image/gif" || file.size < 1024 * 1024) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const encode = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.86))
    let blob = await encode("image/webp")
    // Safari cannot write WebP and hands back a PNG instead.
    if (blob?.type !== "image/webp" && file.type === "image/jpeg") blob = await encode("image/jpeg")
    return blob && blob.size < file.size ? new File([blob], file.name, { type: blob.type }) : file
  } catch {
    return file // not a readable picture: the server explains what is allowed
  }
}

/** Uploads one file to one of our upload routes. Throws an Error whose message can be shown to the person. */
export async function uploadFile<T extends { url: string }>(url: string, picked: File, fields: Record<string, string> = {}): Promise<T> {
  const file = await shrinkImage(picked)
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name)
  if (!isPdf && file.size > MAX_REQUEST_BYTES) throw new Error(`${picked.name}: the picture is too large (max 4 MB)`)
  if (isPdf && file.size > 15 * 1024 * 1024) throw new Error(`${picked.name}: the PDF is too large (max 15 MB)`)

  const parts = Math.max(1, Math.ceil(file.size / MAX_REQUEST_BYTES))
  const upload = crypto.randomUUID()
  let json: Partial<T> & { error?: string } = {}
  for (let part = 0; part < parts; part++) {
    const body = new FormData()
    body.append("file", parts === 1 ? file : file.slice(part * MAX_REQUEST_BYTES, (part + 1) * MAX_REQUEST_BYTES), file.name)
    for (const [k, v] of Object.entries(fields)) body.append(k, v)
    if (parts > 1) for (const [k, v] of Object.entries({ upload, part, parts })) body.append(k, String(v))
    const res = await fetch(url, { method: "POST", body, credentials: "same-origin" }).catch(() => null)
    if (!res) throw new Error("Network error while uploading")
    json = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(json.error ?? "Upload failed. Please try again.")
  }
  if (!json.url) throw new Error("Upload failed. Please try again.")
  return json as T
}
