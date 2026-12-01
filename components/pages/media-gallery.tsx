"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Images, Maximize2, Play } from "lucide-react"
import { cn } from "@/lib/utils"
import { sectionY, wrap } from "@/components/site/ui"
import { MediaLightbox } from "@/components/site/media-lightbox"
import type { PublicMedia } from "@/lib/media"



/** Public photo gallery for /media: grid and a full-screen lightbox. */
export function MediaGallery({ items }: { items: PublicMedia[] }) {
  const [view, setView] = useState<number | null>(null)
  const shown = items

  return (
    <section className={cn(wrap, sectionY)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[22px] font-extrabold tracking-[-0.02em] text-brand">
          <Images size={22} /> Gallery <span className="text-[15px] font-bold text-mute">({items.length})</span>
        </h2>

      </div>

      <ul className="mt-6 grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-[520px]:grid-cols-1">
        {shown.map((m, i) => (
          <motion.li key={m.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.4) }}>
            <button
              type="button"
              onClick={() => setView(i)}
              className="group relative block w-full overflow-hidden rounded-2xl bg-ink text-left shadow-[0_14px_34px_rgba(11,27,77,.1)] ring-1 ring-line"
            >
              <span className="block aspect-[4/3] overflow-hidden">
                {m.type === "video" ? (
                  <video src={`${m.url}#t=0.5`} preload="metadata" muted playsInline className="size-full object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.title} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
                )}
              </span>
              <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(6,13,36,.85))]" />
              <span className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-white/90 text-brand shadow-lg transition group-hover:scale-110 group-hover:bg-sun group-hover:text-white">
                {m.type === "video" ? <Play size={20} fill="currentColor" /> : <Maximize2 size={18} />}
              </span>
              <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                <b className="block text-[16px] leading-snug">{m.title}</b>
                {m.caption && <span className="mt-0.5 line-clamp-2 block text-[13px] text-white/75">{m.caption}</span>}
              </span>
            </button>
          </motion.li>
        ))}
      </ul>

      <MediaLightbox items={shown} index={view} onChange={setView} onClose={() => setView(null)} />
    </section>
  )
}
