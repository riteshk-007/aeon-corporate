import { notFound } from "next/navigation"
import { db } from "@/lib/db"
import { requirePagePermission } from "@/lib/auth/guards"
import { PageHeader } from "@/components/admin/ui"
import { PUBLICATION_TYPES, type PublicationType } from "@/lib/publications-shared"
import { PublicationForm } from "../publication-form"

export const metadata = { title: "Edit insight" }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePagePermission("insights:edit")
  const { id } = await params
  const item = await db.publication.findUnique({ where: { id } })
  if (!item) notFound()
  const type = item.type as PublicationType

  const categories = (await db.publicationCategory.findMany({ orderBy: { name: "asc" } })).map((c) => c.name)

  return (
    <>
      <PageHeader title={`Edit ${PUBLICATION_TYPES[type].label.toLowerCase()}`} />
      <PublicationForm
        categories={categories}
        id={item.id}
        canDelete={user.permissions.includes("insights:delete")}
        initial={{
          type,
          title: item.title,
          slug: item.slug,
          category: item.category,
          excerpt: item.excerpt,
          bodyHtml: item.bodyHtml,
          publishedAt: item.publishedAt.toISOString().slice(0, 10),
          isPublished: item.isPublished,
          coverUrl: item.coverUrl,
          fileUrl: item.fileUrl,
        }}
      />
    </>
  )
}
