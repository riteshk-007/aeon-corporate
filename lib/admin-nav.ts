import type { ModuleKey, Permission } from "@/lib/auth/permissions"

export type NavItem = {
  href: string
  label: string
  /** one short line under the label, so a new admin knows what the page is for */
  hint: string
  /** lucide icon name, resolved in the (client) shell */
  icon: "dashboard" | "navigation" | "careers" | "media" | "insights" | "article" | "issue" | "ebook" | "category" | "enquiries" | "newsletter" | "users" | "roles" | "audit"
  module: ModuleKey
}

export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      {
        href: "/admin",
        label: "Dashboard",
        hint: "Summary and recent activity",
        icon: "dashboard",
        module: "dashboard",
      },
    ],
  },
  {
    title: "Website",
    items: [
      {
        href: "/admin/navigation",
        label: "Menus & Pages",
        hint: "Header menus and each service page",
        icon: "navigation",
        module: "navigation",
      },
      {
        href: "/admin/careers",
        label: "Careers",
        hint: "Job openings shown on the site",
        icon: "careers",
        module: "careers",
      },
      {
        href: "/admin/media",
        label: "Media",
        hint: "Photos on the Media page",
        icon: "media",
        module: "media",
      },
    ],
  },
  {
    title: "Insights",
    items: [
      { href: "/admin/insights/articles", label: "Articles", hint: "Add, edit, delete articles", icon: "article", module: "insights" },
      { href: "/admin/insights/newsletters", label: "Newsletters", hint: "Aeon Express issues (PDF)", icon: "issue", module: "insights" },
      { href: "/admin/insights/e-books", label: "E-Books", hint: "Downloadable guides", icon: "ebook", module: "insights" },
      { href: "/admin/insights/categories", label: "Categories", hint: "Topics for articles", icon: "category", module: "insights" },
      { href: "/admin/insights", label: "All Insights", hint: "Everything in one list", icon: "insights", module: "insights" },
    ],
  },
  {
    title: "Leads",
    items: [
      {
        href: "/admin/enquiries",
        label: "Enquiries",
        hint: "Messages from the website forms",
        icon: "enquiries",
        module: "enquiries",
      },
      {
        href: "/admin/newsletter",
        label: "Subscribers",
        hint: "Aeon Express email list",
        icon: "newsletter",
        module: "newsletter",
      },
    ],
  },
  {
    title: "Team & Security",
    items: [
      {
        href: "/admin/users",
        label: "Admin Users",
        hint: "Add or remove people",
        icon: "users",
        module: "users",
      },
      {
        href: "/admin/roles",
        label: "Roles & Access",
        hint: "Choose what each person can open",
        icon: "roles",
        module: "roles",
      },
      {
        href: "/admin/audit",
        label: "Audit Log",
        hint: "Who did what, and when",
        icon: "audit",
        module: "audit",
      },
    ],
  },
]

/** Only the pages this person is allowed to open. */
export function navFor(permissions: Permission[]) {
  const allowed = new Set<string>(permissions)
  return NAV_GROUPS.map((group) => ({
    title: group.title,
    items: group.items.filter((item) => allowed.has(`${item.module}:view`)),
  })).filter((group) => group.items.length > 0)
}
