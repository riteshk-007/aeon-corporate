/**
 * "All services at a glance" picture for a service page's hero. There is one version per service area:
 * that area is lit up in colour and the others are softly faded. The picture has a white background that is
 * multiplied into the blue hero, and so it melts into the page.
 */
type Zone = "legal" | "corporate" | "finance" | "regulatory" | "aif" | "foreign" | "india" | "gift" | "startup" | "advisory"

export const ZONE_LABEL: Record<Zone, string> = {
  legal: "Legal Support",
  corporate: "Corporate Laws & Secretarial",
  finance: "Finance & Accounts",
  regulatory: "SEBI & IRDAI",
  aif: "AIF & Fund Support",
  foreign: "Foreign Business Setup",
  india: "India Entry",
  gift: "GIFT City IFSC",
  startup: "Startup Support",
  advisory: "Finance Advisory",
}

/** Picks the zone from the menu path (menu, group) of the service page, falling back to its category. */
export function zoneFor(top: string, group: string, category: string, title = ""): Zone {
  // The menu path is the truth; the page's stored category is only a fallback.
  const g = group || top ? `${group} ${top}` : category
  // Pages that are not in the menu fall back to their stored category; the title then tells them apart.
  if (!group && !top) {
    if (/insurance|irdai/i.test(title)) return "regulatory"
    if (/cross-border|gift|ifsc/i.test(category)) {
      if (/india entry/i.test(title)) return "india"
      if (/gift|ifsc/i.test(title)) return "gift"
      return "foreign"
    }
  }
  if (/sebi|irda/i.test(g)) return "regulatory"
  if (/\baif\b|fund/i.test(g)) return "aif"
  if (/gift|ifsc/i.test(g)) return "gift"
  if (/foreign|cross-border/i.test(g)) return "foreign"
  if (/india entry/i.test(g)) return "india"
  if (/finance advisory/i.test(g)) return "advisory"
  if (/startup|start your business|virtual cfo|tax and regulatory/i.test(g)) return "startup"
  if (/corporate laws|secretarial/i.test(g)) return "corporate"
  if (/finance|account|payroll|tax/i.test(g)) return "finance"
  return "legal"
}

export function ServicesOverviewImage({ zone, group, className = "" }: { zone: Zone; group?: string; className?: string }) {
  return (
    <div className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/illustrations/services/${zone}.webp`}
        alt={`All Aeon services at a glance, with ${ZONE_LABEL[zone]} highlighted`}
        className="block w-full mix-blend-multiply"
      />
      {group && (
        <span className="absolute right-3 bottom-3 max-w-[80%] truncate rounded-full bg-white/90 px-3.5 py-1.5 text-[12px] font-bold text-brand shadow-[0_8px_20px_rgba(11,27,77,.12)] ring-1 ring-line backdrop-blur max-[560px]:right-2 max-[560px]:bottom-2 max-[560px]:text-[11px]">
          <span className="text-sun">You are here:</span> {group}
        </span>
      )}
    </div>
  )
}
