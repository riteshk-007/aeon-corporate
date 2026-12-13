import { PublicationList } from "../publication-list"

export const metadata = { title: "E-Books" }

export default function Page() {
  return <PublicationList type="ebook" title="E-Books" description="Guides visitors can read or download." />
}
