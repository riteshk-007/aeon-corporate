import { RESUME_FOLDER, deleteObjects, keyFromUrl, ownsKey, storageConfigured } from "./storage"

/** Deletes the uploaded resume (if any) that an enquiry points to, so erasure removes it from R2 too. */
export async function removeResume(details: unknown) {
  const url = (details as Record<string, unknown> | null)?.resumeUrl
  if (typeof url !== "string" || !storageConfigured()) return
  const key = keyFromUrl(url)
  // Only a resume: a link to any other stored file must never delete that file.
  if (key && ownsKey(key, RESUME_FOLDER)) await deleteObjects([key]).catch((e) => console.error("[resume] delete failed:", e.message))
}
