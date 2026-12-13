import { PublicationList } from "../publication-list"

export const metadata = { title: "Newsletters" }

export default function Page() {
  return <PublicationList type="newsletter" title="Newsletters" description="Aeon Express issues: cover picture and PDF." />
}
