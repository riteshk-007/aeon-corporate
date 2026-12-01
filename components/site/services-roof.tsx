"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { ColorIcon } from "@/components/site/ui"
import { useMenuLinks } from "@/components/site/menu-links"

/**
 * "All Services Under One Roof" (client doc 30.11.2026), built in code instead of the client's
 * screenshot image: six service tiles with brand-coloured icons and the ribbon underneath.
 */
const TILES: { icon: string; title: string; to: { category?: string; section?: string; href?: string } }[] = [
  { icon: "consulting", title: "Corporate Advisory", to: { category: "Corporate Laws and Secretarial" } },
  { icon: "license", title: "Legal & Regulatory", to: { category: "Legal Support" } },
  { icon: "checklist", title: "Compliance Management", to: { category: "SEBI" } },
  { icon: "rocket", title: "Startup Support", to: { section: "Startup" } },
  { icon: "bank", title: "Fundraising & Capital Structuring", to: { category: "Finance Advisory" } },
  { icon: "network", title: "Outsourcing & Business Support", to: { href: "/#outsourcing" } },
]

export function ServicesRoof({ className }: { className?: string }) {
  const links = useMenuLinks()
  const hrefOf = (t: (typeof TILES)[number]["to"]) =>
    t.href ?? (t.section ? links.section(t.section) : links.category(t.category ?? ""))

  return (
    <div className={cn("w-full", className)}>
      <ul className="grid grid-cols-6 gap-3 max-[1100px]:grid-cols-3 max-[560px]:grid-cols-2 max-[560px]:gap-2.5">
        {TILES.map((t, i) => (
          <li key={t.title}>
            <Link
              href={hrefOf(t.to)}
              className="group flex h-full flex-col items-center gap-3 rounded-xl border border-[#d6e4fb] bg-[linear-gradient(180deg,#ffffff,#eef5ff)] px-3 py-5 text-center shadow-[0_10px_24px_rgba(2,72,169,.08)] transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_18px_36px_rgba(2,72,169,.16)] max-[560px]:py-4 motion-reduce:transition-none"
            >
              <span
                className={cn(
                  "grid size-14 place-items-center rounded-full ring-4 ring-white transition group-hover:scale-105 max-[560px]:size-12",
                  i % 2
                    ? "bg-[linear-gradient(135deg,#ff9a52,#FD6902)] shadow-[0_8px_18px_rgba(253,105,2,.35)]"
                    : "bg-[linear-gradient(135deg,#1a6fe0,#0248A9)] shadow-[0_8px_18px_rgba(2,72,169,.35)]",
                )}
              >
                <ColorIcon name={t.icon} size={28} tone="white" />
              </span>
              <b className="text-[14px] leading-snug font-extrabold text-ink group-hover:text-brand max-[560px]:text-[13px]">
                {t.title}
              </b>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-center gap-4 max-[560px]:mt-4 max-[560px]:gap-2">
        <span aria-hidden="true" className="h-[3px] flex-1 rounded-full bg-[linear-gradient(90deg,transparent,#FD6902)]" />
        <p className="rounded-full bg-[linear-gradient(135deg,#0b1b4d,#0248A9)] px-7 py-2.5 text-[clamp(16px,1.6vw,21px)] font-extrabold tracking-[-0.01em] text-white italic shadow-[0_10px_24px_rgba(2,72,169,.25)] ring-2 ring-white max-[560px]:px-4 max-[560px]:py-2">
          All Services Under <span className="text-sun">One Roof</span>
        </p>
        <span aria-hidden="true" className="h-[3px] flex-1 rounded-full bg-[linear-gradient(90deg,#FD6902,transparent)]" />
      </div>
    </div>
  )
}
