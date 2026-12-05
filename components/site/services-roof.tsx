"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { ColorIcon } from "@/components/site/ui"
import { useMenuLinks } from "@/components/site/menu-links"

/**
 * "All Services Under One Roof" (client doc 30.11.2026), built in code instead of the client's
 * screenshot image: six service tiles with brand-coloured icons and a closing bar underneath.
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
      {/* Full-width bar that closes the six tiles */}
      <div className="relative mt-4 overflow-hidden rounded-xl bg-[linear-gradient(100deg,#0b1b4d_0%,#0248A9_55%,#0b1b4d_100%)] px-5 py-4 text-center shadow-[0_14px_30px_rgba(2,72,169,.22)] max-[560px]:mt-3 max-[560px]:px-3 max-[560px]:py-3.5">
        <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.14)_1px,transparent_1.5px)] [background-size:18px_18px]" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-[#FD6902]" />
        <p className="relative text-[clamp(16px,2vw,24px)] leading-tight font-extrabold tracking-[-0.02em] text-white">
          All Services Under <span className="text-sun">One Roof</span>
        </p>
      </div>
    </div>
  )
}
