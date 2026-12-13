import { ContentBlocks } from "@/components/site/content-blocks"
import { privacy } from "@/lib/content/privacy"
import { JsonLd } from "@/components/site/json-ld"
import { LegalLayout, type LegalSection } from "@/components/site/legal-layout"
import { LEGAL } from "@/lib/legal"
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
  {
    id: "your-rights",
    title: "Your rights as a Data Principal",
    body: (
      <>
        <p>Under the DPDP Act you can ask us to:</p>
        <ul>
          <li>
            <strong>Access:</strong> give you a summary of the personal data we
            hold about you and how we use it.
          </li>
          <li>
            <strong>Correct or update:</strong> fix inaccurate or incomplete data.
          </li>
          <li>
            <strong>Erase:</strong> delete your data when it is no longer needed
            or you withdraw consent.
          </li>
          <li>
            <strong>Grievance redressal:</strong> answer a complaint about how we
            handle your data.
          </li>
          <li>
            <strong>Nominate:</strong> name someone who can exercise these rights
            for you if you die or cannot act yourself.
          </li>
        </ul>
        <p>
          Email <a href={`mailto:${LEGAL.privacyEmail}`}>{LEGAL.privacyEmail}</a>{" "}
          from the address you used with us so we can verify it is you. We reply
          within a reasonable time and aim for 30 days. If you are not
          satisfied with our response, you may complain to the{" "}
          <strong>Data Protection Board of India</strong>.
        </p>
      </>
    ),
  },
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
        intro="We respect your privacy. This page explains in plain language what personal data we collect, why, how long we keep it, and the rights you have under India's Digital Personal Data Protection Act, 2023."
        preamble={<ContentBlocks blocks={privacy.preamble} />}
        sections={sections}
      />
    </>
  )
}
