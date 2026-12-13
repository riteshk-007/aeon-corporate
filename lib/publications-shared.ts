export const PUBLICATION_TYPES = {
  article: { label: "Article", plural: "Articles", admin: "/admin/insights/articles" },
  newsletter: { label: "Newsletter", plural: "Newsletter", admin: "/admin/insights/newsletters" },
  ebook: { label: "E-Book", plural: "E-Books", admin: "/admin/insights/e-books" },
} as const

export type PublicationType = keyof typeof PUBLICATION_TYPES

export const PUBLICATION_FOLDER = "insights"
export const MAX_COVER_BYTES = 8 * 1024 * 1024
export const MAX_PDF_BYTES = 15 * 1024 * 1024

export const publicationHref = (p: { slug: string }) => `/aeon-insights/${p.slug}`

export const formatDate = (date: Date | string) =>
  new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })
