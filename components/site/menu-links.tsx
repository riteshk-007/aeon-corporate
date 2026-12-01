"use client"

import { createContext, useContext, useMemo } from "react"
import type { MenuTop } from "@/lib/menu"
import { catSlug } from "@/lib/categories"

const MenuContext = createContext<MenuTop[]>([])

export function MenuLinksProvider({
  menu,
  children,
}: {
  menu: MenuTop[]
  children: React.ReactNode
}) {
  return <MenuContext.Provider value={menu}>{children}</MenuContext.Provider>
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()

/**
 * Resolves home-page cards to real pages from the admin-edited menu:
 * `service(title)` finds a menu link by name, `section(name)` the first page of a menu group.
 */
export function useMenuLinks() {
  const menu = useContext(MenuContext)
  return useMemo(() => {
    const all = menu.flatMap((t) => t.categories.flatMap((c) => c.links))
    return {
      service(title: string, fallback = "/contact-us") {
        const n = norm(title)
        const hit =
          all.find((l) => norm(l.label) === n) ??
          all.find((l) => norm(l.label).includes(n) || n.includes(norm(l.label)))
        return hit?.href ?? fallback
      },
      /** A menu group (e.g. "Legal Support") by name: its category page listing all its services. */
      category(name: string, fallback = "/contact-us") {
        const n = norm(name)
        const cats = menu.flatMap((t) => t.categories)
        const hit =
          cats.find((c) => norm(c.label) === n) ??
          cats.find((c) => norm(c.label).includes(n) || n.includes(norm(c.label)))
        if (!hit) return fallback
        return hit.links.length ? `/categories/${catSlug(hit.label)}` : hit.href || fallback
      },
      /** A top menu (e.g. "Startup"): its category page with all its groups. */
      section(name: string, fallback = "/contact-us") {
        const n = norm(name)
        const top = menu.find((t) => norm(t.label) === n)
        if (!top) return fallback
        if (top.categories.length > 1) return `/categories/${catSlug(top.label)}`
        if (top.categories[0]?.links.length) return `/categories/${catSlug(top.categories[0].label)}`
        return top.href || fallback
      },
    }
  }, [menu])
}

/** The whole admin-edited menu (for components that list it). */
export function useMenu() {
  return useContext(MenuContext)
}
