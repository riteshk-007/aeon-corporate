import { InsightsListing } from "@/components/insights/listing"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "E-Books | Aeon Insights",
  description: "Downloadable e-books and guides from Aeon Corporate.",
  path: "/aeon-insights/e-books",
  image: "/illustrations/insight-compliance.jpg",
})

export default async function EBooksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <InsightsListing searchParams={await searchParams} shelf="e-books" />
}
