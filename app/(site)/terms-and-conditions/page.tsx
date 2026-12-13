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
  {
    id: "fees",
    title: "Fees, payments and refunds",
    body: (
      <p>
        Fees are as quoted or agreed in writing for each service. Government
        fees, stamp duty and third-party charges are separate unless we say
        otherwise. Work begins once the agreed formalities are complete. Any
        refund depends on the stage of work and what the authorities have already
        processed, and is described in your service agreement or our refund terms.
      </p>
    ),
  },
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
        intro="Please read these terms before using the Aeon Corporate website or our services. They explain what we do, what we expect from you, and how we limit our responsibility."
        preamble={<ContentBlocks blocks={terms.preamble} />}
        sections={sections}
      />
    </>
  )
}
