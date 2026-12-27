/** Plain words for the codes stored in the audit log. A code that is missing here is shown as it is. */
const ACTIONS: Record<string, string> = {
  "auth.login": "Signed in",
  "auth.logout": "Signed out",
  "auth.login_failed": "Wrong password",
  "auth.locked": "Account locked after wrong passwords",
  "auth.password_changed": "Changed own password",
  "user.create": "Added an admin",
  "user.update": "Changed an admin",
  "user.delete": "Deleted an admin",
  "role.create": "Added a role",
  "role.update": "Changed a role",
  "role.delete": "Deleted a role",
  "menu.update": "Saved the header menu",
  "service.create": "Added a service page",
  "service.update": "Edited a service page",
  "service.delete": "Deleted a service page",
  "job.create": "Added a job",
  "job.update": "Edited a job",
  "job.delete": "Deleted a job",
  "media.upload": "Uploaded a photo",
  "media.create": "Added a photo to Media",
  "media.update": "Edited a Media photo",
  "media.replace": "Replaced a Media photo",
  "media.reorder": "Changed the photo order",
  "media.delete": "Deleted a Media photo",
  "asset.upload": "Uploaded a picture",
  "insights.upload": "Uploaded a cover or PDF",
  "insights.create": "Added to Insights",
  "insights.update": "Edited in Insights",
  "insights.quick-edit": "Quick-edited in Insights",
  "insights.delete": "Deleted from Insights",
  "insights.category.create": "Added a category",
  "insights.category.rename": "Renamed a category",
  "insights.category.delete": "Deleted a category",
  "lead.view": "Opened an enquiry",
  "lead.status": "Changed an enquiry's status",
  "lead.delete": "Deleted an enquiry",
  "newsletter.export": "Downloaded the subscriber list",
  "newsletter.unsubscribe": "Unsubscribed a person",
  "newsletter.delete": "Deleted a subscriber",
}

/** Filter on the Audit Log page: the start of the stored code, and its name. */
export const AUDIT_AREAS = [
  { key: "auth.", label: "Sign-ins" },
  { key: "lead.", label: "Enquiries" },
  { key: "newsletter.", label: "Subscribers" },
  { key: "service.", label: "Service pages" },
  { key: "menu.", label: "Menus" },
  { key: "job.", label: "Careers" },
  { key: "media.", label: "Media" },
  { key: "insights.", label: "Insights" },
  { key: "user.", label: "Admin users" },
  { key: "role.", label: "Roles" },
] as const

export const actionText = (action: string) => ACTIONS[action] ?? action

/** What was changed: the item's name when it is known, plus what happened to it. */
export function targetText(target: string | null, meta: unknown) {
  const m = (meta && typeof meta === "object" ? meta : {}) as Record<string, unknown>
  const text = (k: string) => (typeof m[k] === "string" ? (m[k] as string) : "")
  const name = text("title") || (text("from") && text("to") ? `${text("from")} → ${text("to")}` : text("name")) || target || ""
  const published = m.published ?? m.isPublished
  const extra = [
    text("status") && `marked ${text("status")}`,
    Array.isArray(m.changes) && m.changes.join(", "),
    text("role") && `role: ${text("role")}`,
    typeof published === "boolean" && (published ? "published" : "hidden"),
    typeof m.count === "number" && `${m.count} items`,
  ].filter(Boolean)
  return [name, ...extra].filter(Boolean).join(" · ") || "–"
}
