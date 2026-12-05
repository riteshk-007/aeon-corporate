import { ComingSoonPage } from "@/components/pages/coming-soon"
import { Highlight } from "@/components/site/page-hero"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Aeon Insights: Newsletters, Articles and E-Books",
  description:
    "Aeon Insights: the Aeon Express newsletter, articles and e-books on legal developments, regulatory changes, corporate updates and business trends.",
  path: "/aeon-insights",
  image: "/illustrations/insight-compliance.jpg",
})

// TODO(client): newsletters, articles and e-books to be shared by the client.
export default function AeonInsightsPage() {
  return (
    <ComingSoonPage
      crumb="Aeon Insights"
      eyebrow="AEON INSIGHTS"
      title={
        <>
          Insights That Keep You <Highlight>Ahead.</Highlight>
        </>
      }
      description="Curated insights on the latest legal developments, regulatory changes, corporate updates and emerging business trends."
      image="/illustrations/hero/insights-puzzle.png"
      blocks={[
        { id: "newsletters", icon: "email", title: "Newsletters", text: "Aeon Express, our complimentary newsletter, delivered straight to your inbox." },
        { id: "articles", icon: "folder", title: "Articles", text: "Practical reads on compliance, regulation, startups and business growth." },
        { id: "e-books", icon: "license", title: "E-Books", text: "In-depth guides you can download and keep." },
      ]}
    />
  )
}
