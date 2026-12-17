import { ContentBlocks } from "@/components/site/content-blocks"
import { privacy } from "@/lib/content/privacy"
import { JsonLd } from "@/components/site/json-ld"
import { LegalLayout, type LegalSection } from "@/components/site/legal-layout"
import { breadcrumbLd, pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Aeon Corporate collects, uses, stores and protects your personal data under India's Digital Personal Data Protection Act, 2023, and how you can exercise your rights.",
  path: "/privacy-policy",
})

const sections: LegalSection[] = [
  ...privacy.sections.map(({ id, title, blocks }) => ({
    id,
    title,
    body: <ContentBlocks blocks={blocks} />,
  })),
]

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ])}
      />
      <LegalLayout
        current="privacy"
        eyebrow="PRIVACY"
        title="Privacy Policy"
        intro="How Aeon Corporate collects, uses and protects the information you share with us."
        preamble={<ContentBlocks blocks={privacy.preamble} />}
        sections={sections}
      />
    </>
  )
}
