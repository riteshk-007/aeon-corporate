import SiteLayout from "./(site)/layout"
import { NotFoundView } from "@/components/site/not-found-view"

export const metadata = { title: "Page not found" }

/** Any URL that matches no route. It sits outside (site), so the site header and footer are added here. */
export default function NotFound() {
  return (
    <SiteLayout>
      <NotFoundView />
    </SiteLayout>
  )
}
