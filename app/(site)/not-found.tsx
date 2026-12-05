import { NotFoundView } from "@/components/site/not-found-view"

export const metadata = { title: "Page not found" }

/** notFound() inside the public site: the (site) layout already provides header and footer. */
export default function SiteNotFound() {
  return <NotFoundView />
}
