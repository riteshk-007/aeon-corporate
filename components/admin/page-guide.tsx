"use client"

import { usePathname } from "next/navigation"
import { Tabs } from "@base-ui/react/tabs"
import { Check, Info, Lightbulb, UploadCloud } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { guideFor, type Guide, type Piece } from "@/lib/admin-help"
import { cn } from "@/lib/utils"

const hotRing = "ring-2 ring-sun ring-offset-2"

/** One piece of an example screen: a picture of the control, not a working one. */
function Mock({ p }: { p: Piece }) {
  switch (p.t) {
    case "button":
      return <span className={cn("w-fit rounded-lg bg-brand px-4 py-2 text-[13px] font-bold text-white", p.hot && hotRing)}>{p.label}</span>
    case "field":
      return (
        <span className="grid gap-1">
          <b className="text-[12px] text-ink">{p.label}</b>
          <span className={cn("rounded-lg border border-line bg-white px-3 py-2 text-[13px] text-ink [overflow-wrap:anywhere]", p.hot && hotRing)}>{p.value}</span>
        </span>
      )
    case "switch":
      return (
        <span className="flex items-center gap-2.5 text-[13px] font-semibold text-ink">
          <span className={cn("flex h-5 w-9 items-center rounded-full p-0.5", p.on ? "justify-end bg-brand" : "bg-ink/25", p.hot && hotRing)}>
            <span className="size-4 rounded-full bg-white" />
          </span>
          {p.label}: {p.on ? "on" : "off"}
        </span>
      )
    case "upload":
      return (
        <span className={cn("grid justify-items-center gap-1 rounded-xl border-2 border-dashed border-line bg-white px-4 py-5 text-[13px] font-bold text-ink", hotRing)}>
          <UploadCloud size={22} className="text-brand" /> {p.label}
        </span>
      )
    case "website":
      return (
        <span className="grid overflow-hidden rounded-xl border border-line bg-white">
          <small className="border-b border-line bg-pale px-3 py-1.5 text-[11px] font-bold text-mute">On the website</small>
          <span className="grid gap-1 p-3">
            <b className="text-[15px] text-ink">{p.title}</b>
            <span className="text-[13px] text-mute">{p.text}</span>
          </span>
        </span>
      )
    case "done":
      return (
        <span className="flex w-fit items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-[13px] font-bold text-emerald-700">
          <Check size={15} /> {p.text}
        </span>
      )
    case "table":
    case "ticks": {
      const head = p.t === "table" ? p.head : ["Page", "View", "Create", "Edit", "Delete"]
      const rows = p.t === "table" ? p.rows : p.rows.map(([page, on]) => [page, ...[..."vced"].map((a) => on.includes(a))])
      return (
        <span className="block overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-pale text-mute">
              <tr>{head.map((h) => <th key={h} className="px-2.5 py-2 font-bold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line text-ink">
              {rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className="px-2.5 py-2 [overflow-wrap:anywhere]">
                      {typeof c === "string" ? c : (
                        <span className={cn("grid size-5 place-items-center rounded-[5px] border", c ? "border-brand bg-brand text-white" : "border-line bg-white")}>
                          {c && <Check size={13} />}
                          <span className="sr-only">{c ? "ticked" : "not ticked"}</span>
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </span>
      )
    }
  }
}

const Num = ({ n }: { n: number }) => (
  <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-[#dcebff] text-[13px] font-extrabold text-brand">{n}</span>
)

function HowItWorks({ guide }: { guide: Guide }) {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <section>
        <h3 className="mb-4 text-[17px] font-bold text-ink">Step by step</h3>
        <ol className="grid gap-3.5">
          {guide.steps.map((s, i) => (
            <li key={s} className="flex gap-3 text-[14.5px] leading-[1.6] text-ink"><Num n={i + 1} /><span className="pt-0.5">{s}</span></li>
          ))}
        </ol>
      </section>
      <section>
        <h3 className="mb-4 text-[17px] font-bold text-ink">What each thing does</h3>
        <dl className="divide-y divide-line rounded-xl border border-line">
          {guide.parts.map(([name, does]) => (
            <div key={name} className="px-4 py-3">
              <dt className="text-[14px] font-bold text-ink">{name}</dt>
              <dd className="text-[13.5px] leading-[1.6] text-mute">{does}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="rounded-xl bg-amber-50 p-4 lg:col-span-2">
        <h3 className="mb-2 flex items-center gap-2 text-[15px] font-bold text-amber-900"><Lightbulb size={17} /> Good to know</h3>
        <ul className="grid list-disc gap-1.5 pl-5 text-[13.5px] leading-[1.6] text-amber-900">
          {guide.tips.map((t) => <li key={t}>{t}</li>)}
          <li>If you do not see a button described here, your role does not include it. Ask an administrator.</li>
        </ul>
      </section>
    </div>
  )
}

function Example({ guide }: { guide: Guide }) {
  return (
    <>
      <h3 className="text-[17px] font-bold text-ink">{guide.example.goal}</h3>
      <p className="mt-1 mb-5 text-[13.5px] text-mute">These are sample pictures, so nothing here can be clicked. The orange outline shows what to click or fill in.</p>
      <ol className="grid gap-4">
        {guide.example.steps.map((s, i) => (
          <li key={s.text} className="grid gap-4 rounded-2xl border border-line p-4 md:grid-cols-2 md:items-center md:gap-6 md:p-5">
            <div className="flex gap-3 text-[14.5px] leading-[1.6] text-ink"><Num n={i + 1} /><span className="pt-0.5">{s.text}</span></div>
            <div className="grid min-w-0 gap-3.5 rounded-xl bg-[#f4f7ff] p-4">
              {s.screen.map((p, k) => <Mock key={k} p={p} />)}
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}

const tabClass =
  "-mb-px cursor-pointer border-b-2 border-transparent px-1 py-3 text-[14px] font-bold text-mute outline-none hover:text-ink rounded-t-md focus-visible:bg-[#dcebff] data-active:border-brand data-active:text-brand"
const panelClass = "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 outline-none sm:px-8"

/** Info button in the admin header: explains the page that is open. */
export function PageGuide() {
  const guide = guideFor(usePathname())
  if (!guide) return null
  return (
    <Dialog>
      <DialogTrigger
        aria-label={`How this page works: ${guide.title}`}
        title="How this page works"
        className="relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-[#dcebff] text-brand outline-none transition hover:bg-brand hover:text-white focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
      >
        <span aria-hidden="true" className="absolute inset-1.5 animate-ping rounded-full bg-brand/30 [animation-duration:2.6s] motion-reduce:hidden" />
        <Info size={19} className="relative" />
      </DialogTrigger>
      <DialogContent className="flex h-dvh max-w-none flex-col gap-0 overflow-hidden rounded-none p-0 sm:h-[94dvh] sm:max-w-[min(1240px,calc(100%-2rem))] sm:rounded-2xl">
        <div className="px-5 pt-5 pr-14 sm:px-8 sm:pt-7">
          <DialogTitle className="text-[22px] leading-tight font-extrabold tracking-[-0.02em] text-ink">{guide.title}</DialogTitle>
          <DialogDescription className="mt-1.5 max-w-[720px] text-[14px] leading-[1.6]">{guide.about}</DialogDescription>
        </div>
        <Tabs.Root defaultValue="how" className="flex min-h-0 flex-1 flex-col">
          <Tabs.List className="mt-3 flex gap-6 border-b border-line px-5 sm:px-8">
            <Tabs.Tab value="how" className={tabClass}>How it works</Tabs.Tab>
            <Tabs.Tab value="example" className={tabClass}>Example</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="how" className={panelClass}><HowItWorks guide={guide} /></Tabs.Panel>
          <Tabs.Panel value="example" className={panelClass}><Example guide={guide} /></Tabs.Panel>
        </Tabs.Root>
      </DialogContent>
    </Dialog>
  )
}
