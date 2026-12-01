"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ConsentCheckbox } from "@/components/site/consent-checkbox"
import { Eyebrow, Logo, btnBlueFlat, wrap } from "@/components/site/ui"
import { GET_IN_TOUCH, contactInfo, footerLinks } from "@/lib/site-data"
import { COMBINED, catSlug } from "@/lib/categories"
import { FlagIN, FlagUS } from "@/components/site/flags"
import { SocialIcons } from "@/components/site/social-icons"
import type { MenuTop } from "@/lib/menu"

const footerHref: Record<string, string> = {
  "About Us": "/about",
  "Contact Us": "/contact-us",
  "Refund Policy": "/terms-and-conditions#fees",
  Sitemap: "/sitemap.xml",
  "Privacy Policy": "/privacy-policy",
  "Terms & Conditions": "/terms-and-conditions",
}

export function SiteFooter({ menu }: { menu: MenuTop[] }) {
  // Footer columns follow the header menu (admin panel). Groups open their category page; "More" items
  // open their own page; a single-group menu (Finance Advisory) lists its services.
  const columns = menu
    .filter((t) => t.categories.length > 0)
    .map((t) => ({
      title: t.label.toLowerCase() === "more" ? "Company" : t.label,
      links:
        t.categories.length === 1
          ? t.categories[0].links.map((l) => ({ label: l.label, href: l.href || "/contact-us" }))
          : t.categories.slice(0, 10).map((c) => ({
              label: c.label,
              href: c.links.length && t.label.toLowerCase() !== "more" ? `/categories/${catSlug(c.label)}` : c.href || c.links[0]?.href || "/contact-us",
            })),
    }))
  // Services: SEBI + IRDAI shown as "Regulatory Services", the four AIF groups as "AIF Services".
  const services = columns.find((c) => c.title.toLowerCase() === "services")
  if (services) {
    const seen = new Set<string>()
    services.links = menu
      .find((t) => t.label.toLowerCase() === "services")!
      .categories.filter((c) => c.links.length > 0)
      .map((c) => {
        const combo = COMBINED.find((v) => v.match.test(c.label))
        return combo ? { label: combo.title, href: `/categories/${combo.slug}` } : { label: c.label, href: `/categories/${catSlug(c.label)}` }
      })
      .filter((l) => !seen.has(l.href) && !!seen.add(l.href))
  }
  const company = columns.find((c) => c.title === "Company")
  if (company) company.links = [{ label: "About Us", href: "/about" }, ...company.links, { label: "Contact Us", href: "/contact-us" }]
  const [newsletterNotice, setNewsletterNotice] = useState("")

  return (
    <>
      <footer className="relative overflow-hidden bg-ink pt-16 pb-6 text-white max-[560px]:pt-12">
        <div
          aria-hidden="true"
          className="absolute -top-32 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-brand/25 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.07)_1px,transparent_1.5px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_60%)]"
        />
        <div className={cn(wrap, "relative")}>
          {/* TODO(client): shape and colour of this box to be settled with Ritesh ("too dark"); lighter version for now. */}
          <div className="relative overflow-hidden rounded-xl bg-[#fff4ec] p-9 text-ink ring-1 ring-[#ffd9bf] max-[560px]:rounded-lg max-[560px]:p-6">
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-16 size-72 rounded-full border border-sun/20"
            />
            <div
              aria-hidden="true"
              className="absolute -top-10 -right-2 size-44 rounded-full border border-sun/20"
            />
            <div className="relative grid grid-cols-[1.1fr_1fr] items-center gap-8 max-[900px]:grid-cols-1 max-[900px]:gap-6">
              <div>
                <Eyebrow>
                  OUR NEWSLETTER <b className="font-black text-sun">AEON EXPRESS</b>
                </Eyebrow>
                <h2 className="max-w-[520px] text-[clamp(24px,2.8vw,32px)] leading-[1.15] font-extrabold tracking-[-0.03em] text-brand">
                  Insights That Keep You <span className="text-sun">Ahead.</span>
                </h2>
                <p className="mt-3 max-w-[500px] text-[14.5px] leading-[1.65] text-ink/80">
                  <b className="text-sun">Get</b> curated insights on the latest legal developments, regulatory
                  changes, corporate updates and emerging business trends — delivered straight to your inbox.
                  Subscribe to Aeon Express. <b className="text-sun">It&apos;s complimentary.</b>
                </p>
                <p className="mt-2 text-[13.5px] font-bold text-ink">
                  Stay informed. Stay prepared. Stay ahead.
                </p>
              </div>
              <div>
                <form
                  id="newsletter-form"
                  className="flex gap-2 rounded-lg bg-white p-2 shadow-[0_14px_34px_rgba(11,27,77,.14)] max-[560px]:flex-col"
                  onSubmit={async (e) => {
                    e.preventDefault()
                    const form = e.currentTarget
                    if (!form.checkValidity()) {
                      form.reportValidity()
                      return
                    }
                    const data = new FormData(form)
                    if (data.get("consent") !== "on") {
                      setNewsletterNotice(
                        "Please tick the consent box to subscribe.",
                      )
                      return
                    }
                    try {
                      const res = await fetch("/api/enquiries", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          kind: "newsletter",
                          email: data.get("email"),
                          consent: true,
                          source: window.location.pathname,
                          form: "Newsletter form (footer)",
                        }),
                      })
                      if (!res.ok) throw new Error()
                      const json = (await res.json().catch(() => ({}))) as { already?: boolean }
                      setNewsletterNotice(
                        json.already
                          ? "You're already subscribed to Aeon Express. You can unsubscribe any time."
                          : "Thanks! You're subscribed to Aeon Express. You can unsubscribe any time.",
                      )
                      form.reset()
                    } catch {
                      setNewsletterNotice(
                        "Could not subscribe right now. Please try again later.",
                      )
                    }
                  }}
                >
                  <div className="flex h-12 min-w-0 flex-1 items-center gap-2.5 px-3">
                    <Mail size={18} className="shrink-0 text-mute" />
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      placeholder="Your email address"
                      aria-label="Email address"
                      className="w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-mute/80"
                    />
                  </div>
                  <button
                    className={cn(btnBlueFlat, "h-12 px-6 max-[560px]:w-full")}
                    type="submit"
                  >
                    Subscribe <ArrowRight size={15} />
                  </button>
                </form>
                <div className="mt-3">
                  <ConsentCheckbox
                    light
                    purpose="to send me the Aeon Express newsletter by email"
                    name="consent"
                    form="newsletter-form"
                  />
                </div>
                {newsletterNotice && (
                  <p
                    className="mt-3 text-[13px] font-semibold text-ink"
                    role="status"
                  >
                    {newsletterNotice}
                  </p>
                )}
                <p className="mt-2 text-[12px] text-ink/60">
                  No spam. Unsubscribe in one click:{" "}
                  <Link href="/newsletter/unsubscribe" className="font-bold text-brand hover:underline">unsubscribe here</Link>.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-[1.35fr_repeat(4,1fr)] gap-x-8 gap-y-10 pt-14 pb-10 max-[1100px]:grid-cols-3 max-[700px]:grid-cols-2 max-[560px]:gap-x-5 max-[560px]:pt-10">
            <div className="max-[1100px]:col-span-3 max-[700px]:col-span-2">
              <Logo light />
              <p className="mt-5 max-w-[340px] text-[14px] leading-[1.7] text-white/70">
                Aeon Corporate provides integrated legal, financial, regulatory
                and business advisory solutions and support across industries
                and geographies through flexible, client-centric engagement
                models, including retainer ship arrangements.
              </p>
              <address className="mt-6 grid gap-3 not-italic max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
                {[
                  [Mail, contactInfo.email, `mailto:${contactInfo.email}`],
                  [Phone, contactInfo.phoneDisplay, `tel:+${contactInfo.phone}`],
                  [MessageCircle, "WhatsApp us", `https://wa.me/${contactInfo.whatsapp}`],
                ].map(([Icon, text, href]) => {
                  const ContactIcon = Icon as typeof Mail
                  return (
                    <a
                      key={text as string}
                      href={href as string}
                      {...((href as string).startsWith("https") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center gap-3"
                    >
                      {Icon === MessageCircle ? (
                        // Real WhatsApp logo (same as the header)
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white transition group-hover:scale-110">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/brand/whatsapp.png" alt="" aria-hidden="true" width={20} height={20} className="size-5" />
                        </span>
                      ) : (
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-sun transition group-hover:bg-sun group-hover:text-ink">
                          <ContactIcon size={16} />
                        </span>
                      )}
                      <span className="text-[14px] leading-snug text-white/85 group-hover:text-sun">{text as string}</span>
                    </a>
                  )
                })}
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-sun">
                    <MapPin size={16} />
                  </span>
                  <span className="grid gap-1.5 text-[14px] leading-snug text-white/85">
                    <span className="flex items-center gap-2"><FlagIN className="h-3 w-[18px] shrink-0" /> {contactInfo.cities.join(" · ")}</span>
                    {contactInfo.globalCities.map((c) => (
                      <span key={c} className="flex items-center gap-2"><FlagUS className="h-3 w-[18px] shrink-0" /> {c}</span>
                    ))}
                  </span>
                </div>
              </address>
              <SocialIcons size={38} className="mt-5" />
              <Link href={GET_IN_TOUCH} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-sun px-5 py-3 text-[14px] font-bold text-white transition hover:-translate-y-0.5 hover:brightness-95">
                Get in Touch <ArrowRight size={15} />
              </Link>
            </div>
            {columns.map(({ title, links }) => (
              <div key={title}>
                <h3 className="mb-4 inline-block border-b-2 border-sun pb-2 text-[12px] font-extrabold tracking-[.14em] text-white uppercase">
                  {title}
                </h3>
                <ul className="grid gap-2.5">
                  {links.map((link) => (
                    <li key={link.label + link.href}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-start gap-1.5 text-[14px] leading-snug text-white/70 transition-colors hover:text-sun"
                      >
                        <ChevronRight size={14} className="mt-[3px] shrink-0 text-sun/70 transition group-hover:translate-x-0.5" />
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <nav
            aria-label="Company and legal"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 py-6"
          >
            {footerLinks.map((link) => (
              <Link
                key={link}
                href={footerHref[link] ?? "/contact-us"}
                className="text-[13px] font-semibold text-white/85 transition-colors hover:text-sun"
              >
                {link}
              </Link>
            ))}
          </nav>
          <p className="text-[12px] leading-[1.7] text-white/60">
            <b className="text-white/80">Legal disclaimer:</b> The information
            on this website describes our corporate and business advisory
            services to people who want to know more about us. It is not
            intended to solicit work or advertise our capabilities. It is
            general in nature and should not be used for decisions without
            further professional and legal advice. Links to third-party sites
            are for reference only; we do not control their content and take no
            responsibility for it.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-[13px] text-white/60">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>© 2026 Aeon Corporate. All rights reserved.</span>
              <span aria-hidden="true" className="text-white/25 max-[560px]:hidden">|</span>
              <span>
                Designed &amp; developed with <span className="text-sun" aria-label="love">♥</span> by{" "}
                <a
                  href="https://groxmedia.in/"
                  target="_blank"
                  rel="noopener"
                  className="font-bold text-white/90 underline-offset-4 transition hover:text-sun hover:underline"
                >
                  Grox Media
                </a>
              </span>
            </span>
            <Link
              href="#top"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-semibold text-white/85 transition hover:border-sun hover:bg-sun hover:text-ink"
            >
              Back to top <ArrowUp size={14} />
            </Link>
          </div>
        </div>
      </footer>

      <a
        data-floater="mail" className="fixed right-[22px] bottom-[22px] z-30 grid size-[43px] place-items-center rounded-full bg-[#27b95a] text-white shadow-[0_8px_18px_rgba(11,27,77,.2)] max-[560px]:right-3.5 max-[560px]:bottom-3.5"
        href="mailto:support@aeoncorporate.com"
        aria-label="Email Aeon Corporate"
      >
        <Mail size={19} />
      </a>
    </>
  )
}
