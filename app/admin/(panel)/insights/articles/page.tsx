import { PublicationList } from "../publication-list"

export const metadata = { title: "Articles" }

export default function Page() {
  return <PublicationList type="article" title="Articles" description="Add, edit or delete articles. Pictures are stored in Cloudflare R2." />
}
