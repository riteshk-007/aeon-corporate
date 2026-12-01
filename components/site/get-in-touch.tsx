"use client"

import { useEffect, useState } from "react"
import { CalendarCheck, Clock, Mail, MapPin, Phone, X } from "lucide-react"
import { GET_IN_TOUCH, contactInfo } from "@/lib/site-data"
import { LeadForm, type LeadField } from "@/components/site/lead-form"
import { FlagIN, FlagUS } from "@/components/site/flags"

const fields: LeadField[] = [
  { name: "name", label: "Name", required: true, autoComplete: "name", placeholder: "Your name" },
  { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel", placeholder: "10-digit mobile number" },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", placeholder: "you@example.com", full: true },
  { name: "message", label: "Your message", type: "textarea", required: true, placeholder: "Tell us what you are looking for", rows: 3 },
]

/**
 * "Get in Touch" form (client doc 30.11.2026, modelled on the table they shared): support details on
 * the left, "Speak to Us!" form on the right, with Submit or Book a consultation.
 */
export function GetInTouchDialog({
  onClose,
  title = "Speak to Us!",
  subtitle = "Share your requirement. Our team will get back to you within 24 hours.",
  source = "Get in Touch",
}: {
  onClose: () => void
  title?: string
  subtitle?: string
  source?: string
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [onClose])

  const booking = contactInfo.bookingUrl || "/contact-us"
  const external = /^https?:/.test(booking)

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/55 p-3 backdrop-blur-sm sm:p-4" onClick={onClose}>
      <div className="relative w-[min(880px,100%)]" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-2.5 right-2.5 z-20 grid size-10 place-items-center rounded-full bg-sun text-ink shadow-[0_6px_16px_rgba(0,0,0,.25)] hover:brightness-95"
        >
          <X size={20} />
        </button>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="git-title"
          className="grid max-h-[calc(100dvh-24px)] grid-cols-[320px_1fr] overflow-y-auto overscroll-contain rounded-lg bg-white shadow-[0_30px_90px_rgba(0,0,0,.35)] max-[760px]:grid-cols-1 sm:max-h-[calc(100dvh-32px)]"
        >
          <aside className="relative overflow-hidden bg-brand p-8 text-white max-[760px]:order-2 max-[760px]:p-5">
            <span aria-hidden="true" className="absolute -right-16 -bottom-16 size-56 rounded-full border border-white/15" />
            <b className="relative block text-[18px] font-extrabold tracking-[-0.01em]">For Customer Support</b>
            <ul className="relative mt-6 grid gap-4 text-[14.5px] max-[760px]:mt-4 max-[760px]:gap-3">
              <li className="flex items-start gap-3 border-b border-white/15 pb-4">
                <Phone size={19} className="mt-0.5 shrink-0 text-sun" />
                <a href={`tel:+${contactInfo.phone}`} className="hover:text-sun">{contactInfo.phoneDisplay}</a>
              </li>
              <li className="flex items-start gap-3 border-b border-white/15 pb-4">
                <Mail size={19} className="mt-0.5 shrink-0 text-sun" />
                <a href={`mailto:${contactInfo.email}`} className="text-[13.5px] whitespace-nowrap hover:text-sun max-[400px]:whitespace-normal max-[400px]:[overflow-wrap:anywhere]">{contactInfo.email}</a>
              </li>
              <li className="flex items-start gap-3 border-b border-white/15 pb-4">
                <MapPin size={19} className="mt-0.5 shrink-0 text-sun" />
                <span className="grid gap-1.5">
                  <span className="flex items-center gap-2"><FlagIN /> {contactInfo.cities.join(" | ")}</span>
                  {contactInfo.globalCities.map((c) => (
                    <span key={c} className="flex items-center gap-2"><FlagUS /> {c}</span>
                  ))}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Clock size={19} className="mt-0.5 shrink-0 text-sun" />
                Our team will get back to you within 24 hours.
              </li>
            </ul>
          </aside>
          <div className="p-8 max-[560px]:p-5 max-[760px]:order-1">
            <h2 id="git-title" className="pr-12 text-[26px] leading-tight font-extrabold tracking-[-0.02em] text-brand max-[560px]:text-[21px]">
              {title}
            </h2>
            <p className="mt-2 mb-5 text-[14px] text-mute max-[560px]:mb-4 max-[560px]:text-[13px]">{subtitle}</p>
            <LeadForm
              fields={fields}
              kind="contact"
              formName={source === "Get in Touch" ? "Get in Touch pop-up" : source}
              submitLabel="Submit"
              successTitle="Thanks, we got your query"
              successText="An Aeon expert will reply within 24 hours."
              className="max-[560px]:gap-3"
              secondaryAction={
                <a
                  href={booking}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#1f8f4e] px-6 text-[14px] font-bold text-white transition hover:bg-[#187a41]"
                >
                  <CalendarCheck size={17} /> Book a consultation
                </a>
              }
            />
            <p className="mt-3 text-[12px] text-mute">Your information is confidential and secure.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Opens the Get in Touch form for any link pointing at "#get-in-touch", on every page. */
export function GetInTouchHost() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    // Capture phase: runs before Next.js <Link> handles the click (it would otherwise just change the
    // hash with pushState, which fires no event, so the form never opened).
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as HTMLElement | null)?.closest("a")
      const href = a?.getAttribute("href") ?? ""
      if (!href.endsWith(GET_IN_TOUCH)) return
      e.preventDefault()
      e.stopPropagation()
      setOpen(true)
    }
    const fromHash = () => window.location.hash === GET_IN_TOUCH && setOpen(true)
    document.addEventListener("click", onClick, true)
    window.addEventListener("hashchange", fromHash)
    fromHash()
    return () => {
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("hashchange", fromHash)
    }
  }, [])
  if (!open) return null
  return (
    <GetInTouchDialog
      onClose={() => {
        setOpen(false)
        if (window.location.hash === GET_IN_TOUCH) history.replaceState(null, "", window.location.pathname + window.location.search)
      }}
    />
  )
}
