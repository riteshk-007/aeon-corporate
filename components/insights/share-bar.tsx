"use client"

import { useState } from "react"
import { Check, Link2, Mail } from "lucide-react"
import { BRAND } from "@/components/site/social-icons"

const button =
  "inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white pl-2 pr-4 text-[13px] font-bold text-ink transition hover:border-brand hover:text-brand"

export function ShareBar({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  const links = [
    { label: "LinkedIn", key: "linkedin" as const, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "X", key: "x" as const, href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { label: "WhatsApp", key: null, href: `https://wa.me/?text=${t}%20${u}` },
    { label: "Facebook", key: "facebook" as const, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  ]
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <p className="mr-1 text-[14px] font-extrabold text-ink">Share this article</p>
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={button}>
          {l.key ? (
            <span className="grid size-6 place-items-center rounded-full" style={{ background: BRAND[l.key].bg }}>
              <svg viewBox="0 0 24 24" aria-hidden="true" width={13} height={13} fill="#fff"><path d={BRAND[l.key].path} /></svg>
            </span>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/brand/whatsapp.png" alt="" aria-hidden="true" width={24} height={24} className="size-6" />
          )}
          {l.label}
        </a>
      ))}
      <a href={`mailto:?subject=${t}&body=${u}`} className={button}>
        <Mail size={15} /> Email
      </a>
      <button
        type="button"
        className={button}
        onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true), () => setCopied(false))}
      >
        {copied ? <Check size={15} /> : <Link2 size={15} />}
        <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
      </button>
    </div>
  )
}
