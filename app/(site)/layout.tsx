import { ScrollToTop } from "@/components/ui/scroll-to-top"
import { SiteHeader } from "@/components/site/site-header"
import { SiteFooter } from "@/components/site/site-footer"
import { MenuLinksProvider } from "@/components/site/menu-links"
import { SiteGuards } from "@/components/site/site-guards"
import { GetInTouchHost } from "@/components/site/get-in-touch"
import { JsonLd } from "@/components/site/json-ld"
import { getMenu } from "@/lib/menu"
import { organizationLd, websiteLd } from "@/lib/seo"

/** Public website chrome: header, footer, scroll button and site-wide schema. */
export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const menu = await getMenu()
  return (
    <MenuLinksProvider menu={menu}>
      {/* display:contents keeps the layout; the class scopes justified copy to the public site */}
      <div className="site-copy contents">
      <SiteHeader menu={menu} />
      {children}
      <SiteFooter menu={menu} />
      </div>
      <ScrollToTop />
      <SiteGuards />
      <GetInTouchHost />
      <JsonLd data={[organizationLd, websiteLd]} />
    </MenuLinksProvider>
  )
}
