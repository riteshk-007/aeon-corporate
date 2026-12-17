import { InsightsListing } from "@/components/insights/listing"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Aeon Insights: Articles, Newsletters and E-Books",
  description:
    "Aeon Insights: articles, the Aeon Express newsletter and e-books on legal developments, regulatory changes, corporate updates and business trends.",
  path: "/aeon-insights",
  image: "/illustrations/insight-compliance.jpg",
})

export default function AeonInsightsPage() {
  return <InsightsListing shelf="all" />
}
