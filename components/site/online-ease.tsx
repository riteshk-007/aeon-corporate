"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { cn } from "@/lib/utils"
import { contactInfo } from "@/lib/site-data"
import { ColorIcon, Eyebrow, TwoTone, h2Class, sectionY, wrap } from "@/components/site/ui"
import { FlagIN, FlagUS } from "@/components/site/flags"

const reveal = (i = 0) => ({
  initial: { opacity: 0, y: -24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.5, delay: i * 0.06 },
})

/** "Online Ease, Local Reach: Technology with a Personal Touch" with offices and quick enquiries. */
export function OnlineEase() {
  return (
    <section className={cn(wrap, "grid grid-cols-[1fr_1fr] items-center gap-14 max-[900px]:grid-cols-1", sectionY)}>
      <motion.div {...reveal()}>
        <Eyebrow>ONLINE EASE, LOCAL REACH</Eyebrow>
        <h2 className={h2Class}>
          <TwoTone text="Technology with a Personal Touch." />
        </h2>
        <p className="mt-5 text-[15.5px] leading-[1.8] text-mute">
          We combine technology with a personalised human approach to deliver business and professional services across India and select international jurisdictions. Our in-house team works with a network of independent professionals with deep domain expertise in more than 15 cities and towns, so services stay responsive, efficient and locally informed across India&apos;s key business and commercial centres.
        </p>
        <Image
          src="/photos/online-ease-vector.jpg"
          alt="An Aeon advisor meeting a client on a video call, with a colleague taking notes"
          width={1280}
          height={720}
          className="mt-6 w-full rounded-lg border border-line shadow-[0_18px_44px_rgba(11,27,77,.1)]"
        />
      </motion.div>
      <motion.div {...reveal(1)} className="grid gap-4">
        {/* Our presence */}
        <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(150deg,#0b1b4d,#0248A9_75%,#1a6fe0)] p-6 text-white shadow-[0_24px_60px_rgba(2,72,169,.28)] max-[560px]:p-5">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.08)_1px,transparent_1.5px)] [background-size:20px_20px]" />
          <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-sun/30 blur-3xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[12px] font-black tracking-[.2em] text-sun">OUR PRESENCE</p>
              <b className="mt-1 block text-[22px] leading-tight tracking-[-0.02em]">Local teams, wherever you are</b>
            </div>
            <span className="shrink-0 rounded-2xl bg-white px-4 py-2.5 text-center text-brand shadow-[0_10px_24px_rgba(0,0,0,.2)]">
              <b className="block text-[26px] leading-none font-black">15+</b>
              <span className="text-[11px] font-bold tracking-wide text-mute">cities &amp; towns</span>
            </span>
          </div>

          <div className="relative mt-5">
            <p className="flex items-center gap-2 text-[12.5px] font-bold text-white/75">
              <FlagIN className="h-3.5 w-5 rounded-[2px]" /> INDIA
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {contactInfo.cities.map((c, i) => (
                <li key={c} className="inline-flex items-center gap-2 rounded-full bg-white/10 py-2 pr-4 pl-2.5 text-[14px] font-bold ring-1 ring-white/20 backdrop-blur transition hover:bg-white hover:text-brand">
                  <span className="relative grid size-5 place-items-center">
                    <span className="absolute inset-0 animate-ping rounded-full bg-sun/60 motion-reduce:animate-none" style={{ animationDelay: `${i * 0.4}s`, animationDuration: "2.4s" }} />
                    <MapPin size={14} className="relative text-sun" />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-center gap-2 text-[12.5px] font-bold text-white/75">
              <FlagUS className="h-3.5 w-5 rounded-[2px]" /> INTERNATIONAL
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {contactInfo.globalCities.map((c) => (
                <li key={c} className="inline-flex items-center gap-2 rounded-full bg-sun py-2 pr-4 pl-2.5 text-[14px] font-bold text-white shadow-[0_8px_18px_rgba(253,105,2,.35)]">
                  <span className="grid size-5 place-items-center rounded-full bg-white/25">
                    <MapPin size={13} />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Quick enquiries */}
        <div className="rounded-3xl border border-line bg-white p-5 shadow-[0_14px_34px_rgba(11,27,77,.06)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <b className="text-[12px] font-black tracking-[.18em] text-brand">QUICK ENQUIRIES</b>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f8ee] px-3 py-1 text-[12px] font-bold text-[#178a45]">
              <Clock size={13} /> We reply within 24 hours
            </span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 max-[640px]:grid-cols-1">
            {[
              { href: `tel:+${contactInfo.phone}`, label: "Call us", sub: contactInfo.phoneDisplay, icon: <Phone size={19} />, bg: "bg-[linear-gradient(135deg,#1a6fe0,#0248A9)]" },
              { href: `https://wa.me/${contactInfo.whatsapp}`, label: "WhatsApp", sub: "Chat with us", icon: (
                // Same WhatsApp logo as the header
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/brand/whatsapp.png" alt="" aria-hidden="true" width={26} height={26} className="size-[26px]" />
              ), bg: "bg-white ring-1 ring-[#25D366]/30", ext: true },
              { href: `mailto:${contactInfo.email}`, label: "Email", sub: "Write to us", icon: <Mail size={19} />, bg: "bg-[linear-gradient(135deg,#ff9a52,#FD6902)]" },
            ].map((x) => (
              <a
                key={x.label}
                href={x.href}
                title={x.label === "Email" ? contactInfo.email : undefined}
                {...(x.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex items-center gap-3 rounded-2xl border border-line bg-[#f8fbff] p-3 transition hover:-translate-y-0.5 hover:border-brand/30 hover:bg-white hover:shadow-[0_12px_26px_rgba(2,72,169,.12)] min-[641px]:flex-col min-[641px]:text-center"
              >
                <span className={`grid size-11 shrink-0 place-items-center rounded-full text-white shadow-[0_8px_18px_rgba(11,27,77,.18)] transition group-hover:scale-110 ${x.bg}`}>{x.icon}</span>
                <span className="w-full min-w-0">
                  <b className="block text-[14.5px] text-ink">{x.label}</b>
                  <span className="block truncate text-[12px] text-mute">{x.sub}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
