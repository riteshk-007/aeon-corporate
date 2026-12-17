import { ContentBlocks } from "@/components/site/content-blocks"
import { terms } from "@/lib/content/terms"
import { JsonLd } from "@/components/site/json-ld"
import { LegalLayout, type LegalSection } from "@/components/site/legal-layout"
import { breadcrumbLd, pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Terms & Conditions",
  description:
    "The terms that apply when you use the Aeon Corporate website and our business registration, compliance and advisory services.",
  path: "/terms-and-conditions",
})

const sections: LegalSection[] = [
  ...terms.sections.map(({ id, title, blocks }) => ({
    id,
    title,
    body: <ContentBlocks blocks={blocks} />,
  })),
]

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Terms & Conditions", path: "/terms-and-conditions" },
        ])}
      />
      <LegalLayout
        current="terms"
        eyebrow="LEGAL"
        title="Terms & Conditions"
        intro="The terms that apply when you use the Aeon Corporate website."
        preamble={<ContentBlocks blocks={terms.preamble} />}
        sections={sections}
      />
    </>
  )
}
