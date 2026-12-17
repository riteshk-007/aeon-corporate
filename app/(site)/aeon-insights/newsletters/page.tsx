import { InsightsListing } from "@/components/insights/listing"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Newsletter | Aeon Insights",
  description: "The Aeon Express newsletter from Aeon Corporate: every issue in one place.",
  path: "/aeon-insights/newsletters",
  image: "/illustrations/insight-compliance.jpg",
})

export default function NewslettersPage() {
  return <InsightsListing shelf="newsletters" />
}
