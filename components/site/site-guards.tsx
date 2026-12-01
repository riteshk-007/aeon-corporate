"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { GetInTouchDialog } from "@/components/site/get-in-touch"

const EXIT_KEY = "aeon-exit-offer-at"
const COOLDOWN_MS = 90_000

/**
 * Client requests for the public site:
 * - copying page text puts only the page address on the clipboard (form fields still copy normally);
 * - a one-time "Didn't find what you were looking for?" enquiry when a desktop visitor moves to leave
 *   (same design as the Get in Touch form, client doc 30.11.2026).
 */
export function SiteGuards() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    const onCopy = (e: ClipboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t?.closest("input, textarea, [contenteditable='true']")) return
      e.preventDefault()
      e.clipboardData?.setData("text/plain", window.location.href)
    }
    document.addEventListener("copy", onCopy)
    return () => document.removeEventListener("copy", onCopy)
  }, [])

  // Shown each time a visitor moves to leave (towards the tab bar / address bar), with a short
  // pause between two showings so it never nags. Not on the contact page.
  useEffect(() => {
    if (pathname.startsWith("/contact-us")) return
    if (!window.matchMedia("(pointer: fine)").matches) return
    const armedAt = Date.now()
    const onLeave = (e: MouseEvent) => {
      if (e.clientY > 8 || Date.now() - armedAt < 3000) return
      if (document.querySelector("[aria-labelledby='git-title']")) return // a form is already open
      try {
        const last = Number(sessionStorage.getItem(EXIT_KEY) ?? 0)
        if (Date.now() - last < COOLDOWN_MS) return
        sessionStorage.setItem(EXIT_KEY, String(Date.now()))
      } catch {}
      setOpen(true)
    }
    document.documentElement.addEventListener("mouseleave", onLeave)
    return () => document.documentElement.removeEventListener("mouseleave", onLeave)
  }, [pathname])

  if (!open) return null
  return (
    <GetInTouchDialog
      onClose={close}
      title="Didn't find what you were looking for?"
      subtitle="Send us your query. An Aeon expert will reply within 24 hours."
      source="Exit enquiry pop-up"
    />
  )
}
