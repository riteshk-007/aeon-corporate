/**
 * Replaces only the "More" dropdown of the saved header menu with MORE_MENU (client doc 30.11.2026).
 * Every other menu item is left exactly as it is.
 *
 *   pnpm exec tsx prisma/apply-more-menu.ts
 */
import "dotenv/config"
import { db } from "../lib/db"
import { readMenuForAdmin, saveMenu } from "../lib/menu"
import { MORE_MENU } from "../lib/site-data"

async function main() {
  const tops = await readMenuForAdmin()
  const more = tops.find((t) => t.label.toLowerCase() === "more")
  if (!more) throw new Error('No "More" item in the saved menu. Add it under Admin > Navigation first.')
  more.categories = MORE_MENU.map((c) => ({ label: c.label, href: c.href, links: [...c.links] }))
  await saveMenu(tops)
  console.log(`"More" menu saved: ${MORE_MENU.map((c) => c.label).join(", ")}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => db.$disconnect())
