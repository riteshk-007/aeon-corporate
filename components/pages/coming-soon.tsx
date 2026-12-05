"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { GET_IN_TOUCH } from "@/lib/site-data"
import { PageHero } from "@/components/site/page-hero"
import { ColorIcon, btnBlue, sectionY, wrap } from "@/components/site/ui"
import { SectionShapes } from "@/components/site/section-shapes"

type Block = { id: string; icon: string; title: string; text: string }

/** Simple page for sections whose content the client will add later (Aeon Insights, Media). */
export function ComingSoonPage({
  crumb,
  eyebrow,
  title,
  description,
  image,
  blocks,
}: {
  crumb: string
  eyebrow: string
  title: React.ReactNode
  description: string
  image: string
  blocks: Block[]
}) {
  return (
    <main id="top" className="relative overflow-hidden">
    <SectionShapes variant="a" />
      <PageHero
        crumbs={[{ label: crumb }]}
        eyebrow={eyebrow}
        title={title}
        description={description}
        image={{ src: image, alt: "", width: 1600, height: 1195, blend: image.includes("/illustrations/hero/"), large: image.endsWith("-puzzle.png") }}
        actions={
          <Link href={GET_IN_TOUCH} className={btnBlue}>
            Get in Touch <ArrowRight size={16} />
          </Link>
        }
      />
      <section className={cn(wrap, "grid grid-cols-3 gap-5 max-[900px]:grid-cols-1", sectionY)}>
        {blocks.map((b) => (
          <article key={b.id} id={b.id} className="scroll-mt-32 rounded-xl border border-line bg-white p-7 shadow-[0_14px_34px_rgba(11,27,77,.06)]">
            <span className="grid size-14 place-items-center rounded-lg bg-[#eaf3ff]">
              <ColorIcon name={b.icon} size={34} />
            </span>
            <h2 className="mt-5 text-[22px] font-extrabold tracking-[-0.02em] text-brand">{b.title}</h2>
            <p className="mt-2 text-[14.5px] leading-[1.7] text-mute">{b.text}</p>
            <p className="mt-4 inline-flex rounded-full bg-[#fff4ec] px-3 py-1 text-[12px] font-bold text-sun">Coming soon</p>
          </article>
        ))}
      </section>
    </main>
  )
}
