import { db } from "@/lib/db"
import { requirePagePermission } from "@/lib/auth/guards"
import { PageHeader } from "@/components/admin/ui"
import { PUBLICATION_TYPES, type PublicationType } from "@/lib/publications-shared"
import { PublicationForm } from "../publication-form"

export const metadata = { title: "Add to Insights" }

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  await requirePagePermission("insights:create")
  const { type: wanted } = await searchParams
  const type: PublicationType = wanted && wanted in PUBLICATION_TYPES ? (wanted as PublicationType) : "article"
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })

  const categories = (await db.publicationCategory.findMany({ orderBy: { name: "asc" } })).map((c) => c.name)

  return (
    <>
      <PageHeader title={`Add ${PUBLICATION_TYPES[type].label.toLowerCase()}`} />
      <PublicationForm
        categories={categories}
        canDelete={false}
        initial={{ type, title: "", slug: "", category: "", excerpt: "", bodyHtml: "", publishedAt: today, isPublished: false, coverUrl: "", fileUrl: "" }}
      />
    </>
  )
}
