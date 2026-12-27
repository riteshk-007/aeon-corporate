import { z } from "zod"
import { ApiError } from "@/lib/auth/request"
import { deleteObjects, getObject, putTemp, tempKey } from "@/lib/storage"

const schema = z
  .object({ upload: z.uuid(), part: z.coerce.number().int().min(0), parts: z.coerce.number().int().min(2) })
  .refine((v) => v.part < v.parts, "Invalid upload")

/**
 * A file over the hosting's request limit arrives in pieces, one request each and in order (see
 * lib/upload-client.ts). Returns the whole file, or null while more pieces are still to come.
 */
export async function joinPieces(data: FormData, buf: Buffer, owner: string, maxParts: number): Promise<Buffer | null> {
  if (!data.has("parts")) return buf
  const { upload, part, parts } = schema.parse({ upload: data.get("upload"), part: data.get("part"), parts: data.get("parts") })
  if (parts > maxParts) throw new ApiError(413, "File is too large")
  const pieces = Array.from({ length: parts - 1 }, (_, i) => tempKey(`${owner}/${upload}/${i}`))
  if (part < parts - 1) {
    await putTemp(pieces[part], buf)
    return null
  }
  const earlier = await Promise.all(pieces.map(getObject))
  if (earlier.some((p) => !p)) throw new ApiError(400, "The file did not finish uploading. Please try again.")
  // shortcut: pieces of an upload that was never finished stay in R2 under tmp/, add a lifecycle rule there if they pile up
  await deleteObjects(pieces).catch((e) => console.error("[upload] temp pieces", e))
  return Buffer.concat([...(earlier as Buffer[]), buf])
}
