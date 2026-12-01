import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react"
import { contactInfo } from "@/lib/site-data"
import { Eyebrow, wrap } from "@/components/site/ui"
import { cn } from "@/lib/utils"

/** Short addresses per city: to be supplied by the client. */
const ADDRESS: Record<string, string> = {}

/** "Our Presence" (client's About Us document, page 4): replaces the old "Online ease, local reach" section. */
export function OurPresence() {
  return (
    <section className="bg-pale py-[90px] max-[560px]:py-14">
      <div className={cn(wrap, "grid grid-cols-[1.1fr_0.9fr] gap-10 max-[900px]:grid-cols-1")}>
        <div>
          <Eyebrow>OUR PRESENCE</Eyebrow>
          <h2 className="text-[clamp(30px,3.7vw,46px)] leading-[1.06] font-extrabold tracking-[-0.035em] text-brand">
            Let&apos;s talk about your <span className="text-sun">next milestone</span>
          </h2>
          <ul className="mt-7 grid grid-cols-2 gap-3 max-[560px]:grid-cols-1">
            {contactInfo.cities.map((city) => (
              <li key={city} className="flex items-start gap-3 rounded-lg border border-line bg-white p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#eaf3ff] text-brand"><MapPin size={19} /></span>
                <div className="min-w-0">
                  <b className="block text-[15.5px] text-ink">{city}</b>
                  <span className="text-[13px] leading-snug text-mute">{ADDRESS[city] ?? "Address coming soon"}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <aside className="self-start rounded-xl bg-ink p-7 text-white max-[560px]:p-5">
          <b className="text-[12px] font-black tracking-[.16em] text-sun">QUICK ENQUIRIES</b>
          <ul className="mt-4 grid gap-3 text-[15px]">
            <li>
              <a href={`mailto:${contactInfo.email}`} className="flex items-center gap-3 rounded-lg bg-white/[.07] px-4 py-3 hover:bg-white/[.12]">
                <Mail size={18} className="shrink-0 text-sun" /> <span className="min-w-0 [overflow-wrap:anywhere]">{contactInfo.email}</span>
              </a>
            </li>
            <li>
              <a href={`https://wa.me/${contactInfo.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg bg-white/[.07] px-4 py-3 hover:bg-white/[.12]">
                <MessageCircle size={18} className="shrink-0 text-sun" /> WhatsApp: {contactInfo.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`tel:+${contactInfo.phone}`} className="flex items-center gap-3 rounded-lg bg-white/[.07] px-4 py-3 hover:bg-white/[.12]">
                <Phone size={18} className="shrink-0 text-sun" /> {contactInfo.phoneDisplay}
              </a>
            </li>
          </ul>
          <p className="mt-5 flex items-start gap-3 border-t border-white/15 pt-5 text-[14.5px] leading-relaxed text-white/85">
            <Clock size={18} className="mt-0.5 shrink-0 text-sun" />
            <span><b className="text-white">Support:</b> Our team will get back to you promptly within 24 Hours.</span>
          </p>
        </aside>
      </div>
    </section>
  )
}
