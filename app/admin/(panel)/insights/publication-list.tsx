import Link from "next/link"
import { db } from "@/lib/db"
import { requirePagePermission } from "@/lib/auth/guards"
import { PageHeader, adminBtn } from "@/components/admin/ui"
import { PUBLICATION_TYPES, type PublicationType } from "@/lib/publications-shared"
import { PublicationTable } from "./publication-table"

/** One list for all of Insights, or for a single kind (article, newsletter, e-book). */
export async function PublicationList({ type, title, description }: { type?: PublicationType; title: string; description: string }) {
  const user = await requirePagePermission("insights:view")
  const items = await db.publication.findMany({
    where: type ? { type } : {},
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: { id: true, type: true, title: true, slug: true, category: true, coverUrl: true, publishedAt: true, isPublished: true },
  })
  const categories = await db.publicationCategory.findMany({ orderBy: { name: "asc" }, select: { name: true } })
  const can = (a: "create" | "edit" | "delete") => user.permissions.includes(`insights:${a}`)
  const addable = type ? [type] : (Object.keys(PUBLICATION_TYPES) as PublicationType[])

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={
          can("create") && (
            <div className="flex flex-wrap gap-2">
              {addable.map((t, i) => (
                <Link key={t} href={`/admin/insights/new?type=${t}`} className={i === 0 ? adminBtn.primary : adminBtn.ghost}>
                  Add {PUBLICATION_TYPES[t].label.toLowerCase()}
                </Link>
              ))}
            </div>
          )
        }
      />
      <PublicationTable
        showType={!type}
        canEdit={can("edit")}
        canDelete={can("delete")}
        categories={categories.map((c) => c.name)}
        rows={items.map(({ publishedAt, ...item }) => ({ ...item, type: item.type as PublicationType, date: publishedAt.toISOString().slice(0, 10) }))}
      />
    </>
  )
}
