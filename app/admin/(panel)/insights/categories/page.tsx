import { db } from "@/lib/db"
import { requirePagePermission } from "@/lib/auth/guards"
import { PageHeader } from "@/components/admin/ui"
import { CategoryManager } from "./category-manager"

export const metadata = { title: "Categories" }

export default async function Page() {
  const user = await requirePagePermission("insights:view")
  const [categories, counts] = await Promise.all([
    db.publicationCategory.findMany({ orderBy: { name: "asc" } }),
    db.publication.groupBy({ by: ["category"], _count: { _all: true } }),
  ])
  const used = new Map(counts.map((c) => [c.category, c._count._all]))
  const can = (a: "create" | "edit" | "delete") => user.permissions.includes(`insights:${a}`)

  return (
    <>
      <PageHeader title="Categories" description="Topics used to group articles, newsletters and e-books. Renaming one updates everything filed under it." />
      <CategoryManager
        rows={categories.map((c) => ({ id: c.id, name: c.name, count: used.get(c.name) ?? 0 }))}
        canCreate={can("create")}
        canEdit={can("edit")}
        canDelete={can("delete")}
      />
    </>
  )
}
