import type { MenuTop } from "@/lib/menu"

export const catSlug = (s: string) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

/** The "all services" page of a header menu (Services, Startup, Finance Advisory); "More" has none. */
export const topHref = (t: MenuTop) =>
  t.label.toLowerCase() !== "more" && t.categories.some((c) => c.links.length > 0) ? `/categories/${catSlug(t.label)}` : ""

/** Home "Our Expertise" boxes that cover several menu groups. */
export const COMBINED = [
  { slug: "regulatory-services", title: "Regulatory Services", match: /^(SEBI|IRDAI)$/i },
  { slug: "aif-services", title: "AIF Services", match: /^AIF /i },
]

export type CategoryPage = {
  slug: string
  title: string
  parent: string
  groups: { label: string; href: string; links: { label: string; href: string }[] }[]
}

/**
 * Category pages built from the header menu: one per menu group (e.g. "Legal Support") and one per
 * top menu with groups (e.g. "Startup", which lists all its groups).
 */
export function categoryPages(menu: MenuTop[]): CategoryPage[] {
  const out: CategoryPage[] = []
  for (const t of menu) {
    const groups = t.categories.filter((c) => c.links.length > 0)
    if (groups.length === 0) continue
    if (t.categories.length > 1 && t.label.toLowerCase() !== "more")
      out.push({ slug: catSlug(t.label), title: t.label, parent: t.label, groups })
    for (const c of groups) {
      const slug = catSlug(c.label)
      if (!out.some((p) => p.slug === slug)) out.push({ slug, title: c.label, parent: t.label, groups: [c] })
    }
  }
  // Combined pages for home-page boxes that span several menu groups.
  const all = menu.flatMap((t) => t.categories.filter((c) => c.links.length > 0).map((c) => ({ c, top: t.label })))
  for (const v of COMBINED) {
    const groups = all.filter(({ c }) => v.match.test(c.label)).map(({ c }) => c)
    if (groups.length) out.push({ slug: v.slug, title: v.title, parent: all.find(({ c }) => v.match.test(c.label))!.top, groups })
  }
  return out
}
