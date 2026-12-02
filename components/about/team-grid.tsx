"use client"

import { useEffect, useState } from "react"
import { ArrowRight, UserRound, X } from "lucide-react"

export type Member = { name: string; role: string; photo?: string; brief: string; quote?: string; profile: string[] }

/** Team: photo, name, designation and a short brief; "View more" opens the full profile. */
export function TeamGrid({ members }: { members: Member[] }) {
  const [open, setOpen] = useState<Member | null>(null)
  const [lead, ...rest] = members
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null)
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open])

  return (
    <>
      {/* Founder: featured card */}
      {lead && (
        <article className="group relative mt-10 grid grid-cols-[300px_1fr] overflow-hidden rounded-3xl bg-white shadow-[0_24px_60px_rgba(11,27,77,.1)] ring-1 ring-line max-[860px]:grid-cols-1">
          <div className="relative overflow-hidden bg-[linear-gradient(160deg,#0b1b4d,#0248A9)] max-[860px]:h-72">
            <Photo m={lead} className="h-full min-h-72 transition duration-500 group-hover:scale-105" dark />
            <span className="absolute top-4 left-4 rounded-full bg-sun px-3 py-1 text-[11px] font-black tracking-[.16em] text-white shadow-[0_8px_18px_rgba(253,105,2,.4)]">FOUNDER</span>
          </div>
          <div className="relative flex flex-col justify-center p-8 max-[560px]:p-5">
            <span aria-hidden="true" className="pointer-events-none absolute -top-10 -right-6 text-[180px] leading-none font-black text-brand/[.05]">&ldquo;</span>
            <b className="text-[clamp(24px,2.4vw,30px)] leading-tight tracking-[-0.02em] text-brand">{lead.name}</b>
            <span className="mt-1 inline-flex w-fit rounded-full bg-[#fff4ec] px-3 py-1 text-[13px] font-bold text-sun">{lead.role}</span>
            <p className="mt-4 max-w-[640px] text-[15.5px] leading-[1.75] text-ink/75">{lead.brief}</p>
            {lead.quote && (
              <blockquote className="mt-4 max-w-[640px] border-l-4 border-sun bg-[#fff4ec] py-3 pr-4 pl-4 text-[15.5px] leading-[1.65] font-semibold text-brand italic">
                &ldquo;{lead.quote}&rdquo;
              </blockquote>
            )}
            {lead.profile.length > 0 && (
              <button type="button" onClick={() => setOpen(lead)} className="mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-brand px-5 py-3 text-[14px] font-bold text-white shadow-[0_10px_23px_rgba(2,72,169,.22)] transition hover:-translate-y-0.5 hover:bg-[#01398a]">
                View full profile <ArrowRight size={15} />
              </button>
            )}
          </div>
        </article>
      )}

      {/* Rest of the team */}
      <ul className="mt-5 grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
        {rest.map((m, i) => (
          <li key={m.name + i} className="group relative flex flex-col items-center overflow-hidden rounded-3xl bg-white px-5 pt-8 pb-6 text-center shadow-[0_14px_36px_rgba(11,27,77,.07)] ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_46px_rgba(2,72,169,.14)]">
            <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-28${i % 2 ? "bg-[linear-gradient(135deg,#ffd9bf,#fff4ec)]" : "bg-[linear-gradient(135deg,#cfe5ff,#eaf3ff)]"}`} />
            <div className="relative size-44 overflow-hidden rounded-full ring-[6px] max-[560px]:size-40 ring-white shadow-[0_12px_26px_rgba(11,27,77,.15)]">
              <Photo m={m} className="size-full transition duration-500 group-hover:scale-110" />
            </div>
            <b className="mt-4 text-[18px] leading-tight tracking-[-0.02em] text-brand">{m.name}</b>
            <span className="mt-1 rounded-full bg-[#eaf3ff] px-3 py-0.5 text-[12.5px] font-bold text-brand">{m.role}</span>
            <p className="mt-3 text-[14px] leading-[1.65] text-mute">{m.brief}</p>
            {m.quote && <p className="mt-3 border-t border-line pt-3 text-[13.5px] leading-[1.6] font-semibold text-brand italic">&ldquo;{m.quote}&rdquo;</p>}
            <button
              type="button"
              onClick={() => setOpen(m)}
              disabled={m.profile.length === 0}
              className="mt-auto pt-4 text-[13.5px] font-bold text-sun hover:underline disabled:text-mute disabled:no-underline"
            >
              {m.profile.length ? "View profile →" : "Profile coming soon"}
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/55 p-3 backdrop-blur-sm sm:p-4" onClick={() => setOpen(null)}>
          <div role="dialog" aria-modal="true" aria-label={open.name} className="relative max-h-[calc(100dvh-24px)] w-[min(820px,100%)] overflow-y-auto overscroll-contain rounded-xl bg-white shadow-[0_30px_90px_rgba(0,0,0,.35)]" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-sun text-white shadow-[0_6px_16px_rgba(0,0,0,.2)]">
              <X size={20} />
            </button>
            <div className="grid grid-cols-[240px_1fr] gap-6 p-6 max-[640px]:grid-cols-1 max-[560px]:p-5">
              <div>
                <Photo m={open} className="aspect-[4/5] rounded-lg max-[640px]:max-w-[220px]" />
                <b className="mt-4 block text-[20px] tracking-[-0.02em] text-brand">{open.name}</b>
                <span className="text-[14px] font-bold text-sun">{open.role}</span>
              </div>
              <div className="grid content-start gap-4 pr-6 text-[15px] leading-[1.8] text-ink/75 max-[640px]:pr-0">
                {open.quote && <p className="border-l-4 border-sun bg-[#fff4ec] py-2.5 pl-4 font-semibold text-brand italic">&ldquo;{open.quote}&rdquo;</p>}
                {open.profile.map((p, i) =>
                  p.startsWith("## ") ? (
                    <h3 key={i} className="mt-2 text-[17px] font-extrabold tracking-[-0.01em] text-brand">{p.slice(3)}</h3>
                  ) : (
                    <p key={i}>{p}</p>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function Photo({ m, className, dark = false }: { m: Member; className: string; dark?: boolean }) {
  return m.photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={m.photo} alt={m.name} loading="lazy" className={`w-full object-cover object-top ${className}`} />
  ) : (
    <div className={`grid w-full place-items-center ${dark ? "text-white/35" : "bg-[linear-gradient(160deg,#eaf3ff,#cfe5ff)] text-brand/45"} ${className}`}>
      <UserRound size={80} strokeWidth={1.2} />
    </div>
  )
}
