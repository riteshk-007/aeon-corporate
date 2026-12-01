import { Mail, Phone } from "lucide-react"
import { cn } from "@/lib/utils"
import { contactInfo } from "@/lib/site-data"

const link = "inline-flex items-center gap-2.5 transition-colors hover:text-sun"

/** Slim bar above the header (desktop) with phone, WhatsApp and email. Locations removed at the client's request. */
export function TopBar({ hidden }: { hidden: boolean }) {
  return (
    <div
      className={cn(
        "fixed inset-x-0 top-0 z-[51] h-10 border-b border-white/10 bg-ink text-[14px] font-semibold text-white/90 transition-transform duration-300 max-[1024px]:hidden",
        hidden && "-translate-y-full",
      )}
    >
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-end gap-8 px-4 sm:px-6 lg:px-8">
        <a href={`tel:+${contactInfo.phone}`} className={link}>
          <Phone size={19} className="text-sun" />
          {contactInfo.phoneDisplay}
        </a>
        <a href={`https://wa.me/${contactInfo.whatsapp}`} target="_blank" rel="noopener noreferrer" className={link}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/whatsapp.png" alt="" aria-hidden="true" width={20} height={20} className="size-5" />
          WhatsApp: {contactInfo.phoneDisplay}
        </a>
        <a href={`mailto:${contactInfo.email}`} className={link}>
          <Mail size={19} className="text-sun" />
          {contactInfo.email}
        </a>
      </div>
    </div>
  )
}

/** Phones and tablets: call, WhatsApp and email as round buttons next to the menu button. */
export function MobileContacts() {
  const btn = "grid size-10 max-[380px]:size-9 place-items-center rounded-full border border-line bg-white shadow-[0_4px_12px_rgba(11,27,77,.08)] transition active:scale-95"
  return (
    <div className="hidden items-center gap-1.5 max-[1024px]:flex max-[360px]:gap-1">
      <a href={`tel:+${contactInfo.phone}`} aria-label={`Call ${contactInfo.phoneDisplay}`} className={cn(btn, "text-brand")}>
        <Phone size={19} />
      </a>
      <a href={`https://wa.me/${contactInfo.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp us" className={btn}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/whatsapp.png" alt="" aria-hidden="true" width={21} height={21} className="size-[21px]" />
      </a>
      <a href={`mailto:${contactInfo.email}`} aria-label={`Email ${contactInfo.email}`} className={cn(btn, "text-sun max-[380px]:hidden")}>
        <Mail size={19} />
      </a>
    </div>
  )
}
