"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { ColorIcon, SectionHeading, sectionY, wrap } from "@/components/site/ui"
import { useMenuLinks } from "@/components/site/menu-links"
import { SectionShapes } from "@/components/site/section-shapes"

type Box = { icon: string; image: string; title: string; text: string; group: string }

/** Heads and sub-heads exactly as in the client doc (30.11.2026). `group` = the menu group the box opens. */
const SERVICES: Box[] = [
  { icon: "briefcase", image: "/photos/expertise/legal-vector.jpg", group: "Legal Support", title: "Legal Support", text: "Contract and Agreements, litigation management, Fundraising and M&A, Shareholders Agreements, JV, Collaboration Agreements, IPR, POSH Compliances and more.." },
  { icon: "government", image: "/photos/expertise/corporate-vector.jpg", group: "Corporate Laws and Secretarial", title: "Corporate Laws and Secretarial", text: "Incorporation & Registration, Recurring and event-based compliance, Board and General Meetings, Secretarial audit, Due Diligence and more.." },
  { icon: "tax", image: "/photos/expertise/finance-accounts-vector.jpg", group: "Finance & Accounts", title: "Finance & Accounts", text: "Accounting & Tax Compliance, Payroll Outsourcing, MIS & Budgeting, Financial Modelling, Due Diligence, Business Plans, Virtual CFO Services and more.." },
  { icon: "approved", image: "/photos/expertise/regulatory-vector.jpg", group: "@regulatory-services", title: "Regulatory Services", text: "SEBI and IRDAI registrations, Regulatory Compliances and reporting, Strategic advisory support for regulatory filings and communication." },
  { icon: "bank", image: "/photos/expertise/aif-vector.jpg", group: "@aif-services", title: "AIF Services", text: "AIF Registration, Investment Support, AIF Lifecycle assistance & Compliance, AIF exit support and more" },
  { icon: "network", image: "/photos/expertise/foreign-business-vector.jpg", group: "Setting Up of Foreign Business", title: "Setting Up Foreign Business", text: "Foreign Entity Incorporation and Local Setup, Parent-Subsidiary Structuring and Transfer Pricing" },
  { icon: "target", image: "/photos/expertise/india-entry-vector.jpg", group: "India Entry Services", title: "India Entry Services", text: "Entity setup, Legal, Tax and accounting advisory for indian entity" },
  { icon: "license", image: "/photos/expertise/gift-city-vector.jpg", group: "GIFT City IFSC Setup", title: "GIFT CITY IFSC Setup", text: "GIFT IFSC Setup Assistance, Regulatory & Tax Advisory, Legal and Compliance support for GIFT City" },
]
const VERTICALS: (Box & { section: string; sub: string })[] = [
  { icon: "rocket", image: "/photos/expertise/startup-vector.jpg", group: "", section: "Startup", sub: "For founders: set up, fund and grow", title: "STARTUP SUPPORT", text: "Legal and Compliance Support, Regulatory advisory, Virtual CFO Support, Esop & Advisor Equity, Securities Valuation Support and more.." },
  { icon: "bank", image: "/photos/expertise/finance-advisory-vector.jpg", group: "Finance Advisory", section: "Finance Advisory", sub: "Debt and capital advisory, a separate desk", title: "FINANCE ADVISORY", text: "Project finance & term loans structuring, Working capital solutions, Co-lending arrangements, Asset finance and operational lease and more.." },
]

/** "Our Expertise": one uniform box per service category, each opening its category page. */
export function Expertise() {
  const links = useMenuLinks()
  return (
    <section id="services" className={cn("relative overflow-hidden bg-sky", sectionY)}>
    <SectionShapes variant="a" />
      <div className={cn(wrap, "relative")}>
        <SectionHeading
          eyebrow="OUR EXPERTISE"
          title="Everything Your Business Needs. All in One Place."
          description="Explore a broad range of services designed to support every stage of your business journey."
        />

        <ul className="mt-10 grid grid-cols-4 gap-4 max-[1100px]:grid-cols-3 max-[860px]:grid-cols-2 max-[560px]:grid-cols-1">
          {SERVICES.map((b) => (
            <li key={b.title}>
              <Link
                href={b.group.startsWith("@") ? `/categories/${b.group.slice(1)}` : links.category(b.group)}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_18px_40px_rgba(2,72,169,.14)] motion-reduce:transition-none"
              >
                <span className="relative block h-40 overflow-hidden">
                  <Image src={b.image} alt="" fill sizes="(max-width: 560px) 100vw, (max-width: 1100px) 33vw, 280px" className="object-cover transition duration-500 group-hover:scale-105" />
                </span>
                <span className="relative flex flex-1 flex-col p-5 pt-9">
                  {/* Badge sits on the body (not inside the clipped photo), half over the photo edge */}
                  <span className="absolute -top-7 left-5 z-10 grid size-14 place-items-center rounded-full bg-[linear-gradient(135deg,#1a6fe0,#0248A9)] shadow-[0_8px_18px_rgba(2,72,169,.35)] ring-4 ring-white">
                    <ColorIcon name={b.icon} size={26} tone="white" />
                  </span>
                  <b className="text-[17px] leading-snug font-extrabold tracking-[-0.01em] text-brand">{b.title}</b>
                  <span className="mt-2 flex-1 text-[13.5px] leading-[1.6] text-ink/75">{b.text}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-sun">
                    Explore service <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <ul className="mt-4 grid grid-cols-2 gap-4 max-[860px]:grid-cols-1">
          {VERTICALS.map((b) => (
            <li key={b.title}>
              <Link
                href={b.group ? links.category(b.group) : links.section(b.section)}
                className="group relative grid h-full grid-cols-[210px_1fr] overflow-hidden rounded-xl border-2 border-brand/25 bg-white transition duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-[0_18px_40px_rgba(2,72,169,.18)] max-[1100px]:grid-cols-[150px_1fr] max-[560px]:grid-cols-1 motion-reduce:transition-none"
              >
                <span className="relative block min-h-40 max-[560px]:aspect-square">
                  <Image src={b.image} alt="" fill sizes="(max-width: 560px) 100vw, 220px" className="object-cover" />
                </span>
                <span className="flex flex-col p-6 max-[560px]:p-5">
                  <span className="w-fit rounded-full bg-sun px-3 py-1 text-[11.5px] font-black tracking-[.16em] text-white">{b.title}</span>
                  <b className="mt-3 text-[20px] leading-snug font-extrabold tracking-[-0.02em] text-brand">{b.sub}</b>
                  <span className="mt-2 flex-1 text-[14.5px] leading-[1.6] text-ink">{b.text}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-sun">
                    Explore service <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
