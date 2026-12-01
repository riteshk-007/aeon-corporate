"use client"

import { useState } from "react"
import { Check, Mail } from "lucide-react"

export function UnsubscribeForm() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle")
  const [error, setError] = useState("")

  if (state === "done") {
    return (
      <p role="status" className="mt-6 flex items-start gap-3 rounded-2xl bg-[#e8f8ee] p-4 text-[14.5px] font-semibold text-[#178a45]">
        <Check size={20} className="mt-0.5 shrink-0" />
        Done. If that email was subscribed, it will not receive Aeon Express any more.
      </p>
    )
  }

  return (
    <form
      className="mt-6 grid gap-3"
      onSubmit={async (e) => {
        e.preventDefault()
        const email = String(new FormData(e.currentTarget).get("email") ?? "")
        setState("busy")
        setError("")
        try {
          const res = await fetch("/api/newsletter/unsubscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          })
          if (!res.ok) {
            const j = (await res.json().catch(() => null)) as { error?: string } | null
            throw new Error(j?.error ?? "Could not unsubscribe right now.")
          }
          setState("done")
        } catch (err) {
          setError((err as Error).message)
          setState("error")
        }
      }}
    >
      <label className="flex h-12 items-center gap-2.5 rounded-xl border border-line bg-[#f6faff] px-4 focus-within:border-brand focus-within:bg-white">
        <Mail size={18} className="shrink-0 text-mute" />
        <input type="email" name="email" required autoComplete="email" placeholder="you@example.com" aria-label="Email address" className="w-full bg-transparent text-[15px] outline-none" />
      </label>
      {error && <p role="alert" className="text-[13px] font-semibold text-red-500">{error}</p>}
      <button type="submit" disabled={state === "busy"} className="h-12 rounded-xl bg-brand text-[15px] font-bold text-white transition hover:bg-[#01398a] disabled:opacity-60">
        {state === "busy" ? "Please wait…" : "Unsubscribe"}
      </button>
    </form>
  )
}
