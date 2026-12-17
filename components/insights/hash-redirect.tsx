"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

const MAP: Record<string, string> = {
  "#articles": "/aeon-insights/articles",
  "#newsletters": "/aeon-insights/newsletters",
  "#e-books": "/aeon-insights/e-books",
}

/** Old links like /aeon-insights#e-books now open the matching page. */
export function HashRedirect() {
  const router = useRouter()
  useEffect(() => {
    const to = MAP[window.location.hash]
    if (to) router.replace(to)
  }, [router])
  return null
}
