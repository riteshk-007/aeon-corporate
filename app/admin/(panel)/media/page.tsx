import { db } from "@/lib/db"
import { requirePagePermission } from "@/lib/auth/guards"
import { PageHeader } from "@/components/admin/ui"
import { storageConfigured } from "@/lib/storage"
import { MediaManager, type AdminMedia } from "./media-manager"

export const metadata = { title: "Media" }

export default async function Page() {
  const user = await requirePagePermission("media:view")
  const rows = await db.mediaItem.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] })
  const items: AdminMedia[] = rows.map((r) => ({
    id: r.id,
    type: r.type === "video" ? "video" : "image",
    title: r.title,
    caption: r.caption,
    url: r.url,
    size: r.size,
    isPublished: r.isPublished,
  }))
  const can = (a: "create" | "edit" | "delete") => user.permissions.includes(`media:${a}`)

  return (
    <>
      <PageHeader
        title="Media"
        description="Photos shown on the website's Media page. Drag to change the order, hide an item without deleting it, or replace its file. Files are stored in Cloudflare R2."
      />
      <MediaManager initial={items} canCreate={can("create")} canEdit={can("edit")} canDelete={can("delete")} storageReady={storageConfigured()} />
    </>
  )
}
