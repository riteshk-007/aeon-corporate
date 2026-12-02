"use client"

import Link from "next/link"
import { MotionConfig, motion } from "framer-motion"
import { ArrowRight, ArrowUpRight, CalendarCheck, Clock, Mail, Phone, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import { Eyebrow, btnBlue, reveal, wrap, TwoTone } from "@/components/site/ui"
import { Highlight, PageHero } from "@/components/site/page-hero"
import { LeadForm, type LeadField } from "@/components/site/lead-form"
import { GET_IN_TOUCH, contactInfo } from "@/lib/site-data"
import { FlagIN, FlagUS } from "@/components/site/flags"
import { SocialIcons } from "@/components/site/social-icons"
import { SectionShapes } from "@/components/site/section-shapes"

const fields: LeadField[] = [
  {
    name: "name",
    label: "Full name",
    required: true,
    autoComplete: "name",
    placeholder: "Your name",
  },
  {
    name: "email",
    label: "Email ID",
    type: "email",
    required: true,
    autoComplete: "email",
    placeholder: "you@example.com",
  },
  {
    name: "phone",
    label: "Mobile number",
    type: "tel",
    required: true,
    autoComplete: "tel",
    placeholder: "10-digit mobile number",
    full: true,
  },
  {
    name: "message",
    label: "How can we help you?",
    type: "textarea",
    placeholder: "Tell us about your requirement",
  },
]

export function ContactContent() {
  return (
    <MotionConfig reducedMotion="user">
      <main id="top" className="relative overflow-hidden">
      <SectionShapes variant="b" />
        <PageHero
          crumbs={[{ label: "Contact Us" }]}
          eyebrow="CONTACT US"
          title={
            <>
              Let&apos;s talk about your <Highlight>next milestone.</Highlight>
            </>
          }
          description="Consult with chartered accountants, company secretaries, lawyers and consultants. One-to-one guidance across business consulting, compliance, tax and more."
          actions={
            <Link href="#quick-support" className={btnBlue}>
              Send a message <ArrowRight size={16} />
            </Link>
          }
          chips={["Consulting", "Compliance", "Tax filing", "Business support"]}
          image={{
            src: "/illustrations/hero.png",
            alt: "Illustration of a consultant presenting a compliance dashboard",
            width: 1400,
            height: 1032,
          }}
          note={{ title: "We reply promptly", sub: "Working days" }}
          icons={["mail", "advisory", "bolt"]}
        />

        <section id="quick-support" className={cn(wrap, "scroll-mt-24 py-14 max-[560px]:py-10")}>
          <div className="grid grid-cols-[0.85fr_1.15fr] items-stretch gap-6 max-[960px]:grid-cols-1">
            {/* Left: ways to reach us */}
            <motion.aside
              {...reveal()}
              className="relative overflow-hidden rounded-3xl bg-[linear-gradient(150deg,#0b1b4d,#0248A9_75%,#1a6fe0)] p-8 text-white shadow-[0_28px_70px_rgba(2,72,169,.3)] max-[560px]:p-5"
            >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.08)_1px,transparent_1.5px)] [background-size:20px_20px]" />
              <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-sun/30 blur-3xl" />
              <div className="relative">
                <p className="text-[12px] font-black tracking-[.2em] text-sun">TALK TO US</p>
                <h2 className="mt-1 text-[clamp(24px,2.6vw,32px)] leading-tight font-extrabold tracking-[-0.03em]">We&apos;re a call away.</h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/75">Pick what suits you. Our team replies within 24 hours on working days.</p>

                <div className="mt-6 grid gap-3">
                  {[
                    { href: `tel:+${contactInfo.phone}`, label: "Call us", sub: contactInfo.phoneDisplay, icon: <Phone size={19} />, bg: "bg-[linear-gradient(135deg,#1a6fe0,#0248A9)]" },
                    {
                      href: `https://wa.me/${contactInfo.whatsapp}`,
                      label: "WhatsApp",
                      sub: "Chat with us",
                      // eslint-disable-next-line @next/next/no-img-element
                      icon: <img src="/brand/whatsapp.png" alt="" aria-hidden="true" width={24} height={24} className="size-6" />,
                      bg: "bg-white",
                      ext: true,
                    },
                    { href: GET_IN_TOUCH, label: "Book a consultation", sub: "Pick a 30-minute slot", icon: <CalendarCheck size={19} />, bg: "bg-[linear-gradient(135deg,#ff9a52,#FD6902)]", booking: true },
                  ].map((x) => (
                    <a
                      key={x.label}
                      href={x.booking && contactInfo.bookingUrl ? contactInfo.bookingUrl : x.href}
                      {...(x.ext || (x.booking && contactInfo.bookingUrl) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center gap-4 rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/15"
                    >
                      <span className={`grid size-12 shrink-0 place-items-center rounded-full text-white shadow-[0_8px_18px_rgba(0,0,0,.25)] transition group-hover:scale-110 ${x.bg}`}>{x.icon}</span>
                      <span className="min-w-0 flex-1">
                        <b className="block text-[16px]">{x.label}</b>
                        <span className="text-[13px] text-white/70">{x.sub}</span>
                      </span>
                      <ArrowUpRight size={18} className="shrink-0 text-sun" />
                    </a>
                  ))}
                </div>

                <div className="mt-6 grid gap-2 border-t border-white/15 pt-5 text-[14px]">
                  <b className="text-[12px] font-black tracking-[.18em] text-white/60">EMAIL US</b>
                  {[
                    ["Business enquiries", "support@aeoncorporate.com"],
                    ["Help & support", "help@aeoncorporate.com"],
                    ["Careers", "hr@aeoncorporate.com"],
                  ].map(([k, v]) => (
                    <a key={v} href={`mailto:${v}`} className="flex flex-wrap items-center justify-between gap-x-3 rounded-lg px-1 py-1 hover:text-sun">
                      <span className="text-white/65">{k}</span>
                      <span className="flex items-center gap-1.5 font-semibold"><Mail size={14} className="text-sun" /> {v}</span>
                    </a>
                  ))}
                </div>

                <div className="mt-5 border-t border-white/15 pt-5">
                  <b className="text-[12px] font-black tracking-[.18em] text-white/60">OUR OFFICES</b>
                  <p className="mt-2 flex items-center gap-2 text-[14px]"><FlagIN className="h-3.5 w-5 shrink-0" /> {contactInfo.cities.join(" · ")}</p>
                  {contactInfo.globalCities.map((c) => (
                    <p key={c} className="mt-1.5 flex items-center gap-2 text-[14px]"><FlagUS className="h-3.5 w-5 shrink-0" /> {c}</p>
                  ))}
                  <p className="mt-2 flex items-center gap-2 text-[13px] text-white/70"><Clock size={14} className="text-sun" /> We reply within 24 hours on working days</p>
                </div>

                <div className="mt-5 border-t border-white/15 pt-5">
                  <b className="text-[12px] font-black tracking-[.18em] text-white/60">FOLLOW US</b>
                  <SocialIcons className="mt-3" />
                </div>
              </div>
            </motion.aside>

            {/* Right: the form */}
            <motion.div {...reveal(1)} className="rounded-3xl bg-white p-8 shadow-[0_24px_60px_rgba(11,27,77,.1)] ring-1 ring-line max-[560px]:p-5">
              <Eyebrow>QUICK SUPPORT</Eyebrow>
              <h2 className="text-[clamp(26px,3vw,36px)] leading-[1.1] font-extrabold tracking-[-0.03em]">
                <TwoTone text="Send us a message" />
              </h2>
              <p className="mt-2 mb-6 text-[14.5px] text-mute">Tell us what you need. Fields marked * are required.</p>
              <LeadForm
                fields={fields}
                kind="contact"
                formName="Contact page form"
                marketing
                submitLabel="Send message"
                successTitle="Thanks, we got your message"
                successText="A member of our team will get back to you within 24 hours. We have also emailed you a confirmation."
              />
              <p className="mt-4 flex items-start gap-2 text-[12.5px] leading-relaxed text-mute">
                <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand" />
                Your details are used only to reply to you, as per our Privacy Policy (DPDP Act, 2023). You can ask us to delete them any time.
              </p>
            </motion.div>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}
