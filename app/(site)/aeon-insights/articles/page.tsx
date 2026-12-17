import { InsightsListing } from "@/components/insights/listing"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Articles | Aeon Insights",
  description: "Aeon Insights articles on legal developments, regulatory changes, corporate updates and business trends.",
  path: "/aeon-insights/articles",
  image: "/illustrations/insight-compliance.jpg",
})

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <InsightsListing searchParams={await searchParams} shelf="articles" />
}
