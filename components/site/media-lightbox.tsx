"use client"

import { useCallback, useEffect, useRef } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

export type LightboxItem = { id: string; type: "image" | "video"; title: string; caption?: string | null; url: string }

/**
 * Full-screen viewer: left/right buttons, ← → and Esc keys, swipe on phones, a counter and the
 * caption. Videos play with controls and stop when you move to another item.
 */
export function MediaLightbox({
  items,
  index,
  onChange,
  onClose,
}: {
  items: LightboxItem[]
  index: number | null
  onChange: (i: number) => void
  onClose: () => void
}) {
  const open = index !== null && items.length > 0
  const item = open ? items[index] : null
  const go = useCallback((d: number) => index !== null && onChange((index + d + items.length) % items.length), [index, items.length, onChange])
  const touchX = useRef<number | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") go(1)
      if (e.key === "ArrowLeft") go(-1)
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open, go, onClose])

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          className="fixed inset-0 z-[90] flex flex-col bg-[#060d24]/95 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
            touchX.current = null
          }}
        >
          <div className="flex items-center justify-between gap-4 px-5 py-4 text-white" onClick={(e) => e.stopPropagation()}>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[13px] font-bold tabular-nums">
              {index! + 1} / {items.length}
            </span>
            <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-sun">
              <X size={22} />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-16 max-[640px]:px-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.id}
                className="flex max-h-full max-w-full items-center justify-center"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
              >
                {item.type === "video" ? (
                  <video key={item.url} src={item.url} controls autoPlay playsInline className="max-h-[calc(100dvh-190px)] max-w-full rounded-xl bg-black shadow-2xl" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.url} alt={item.title} className="max-h-[calc(100dvh-190px)] max-w-full rounded-xl object-contain shadow-2xl" />
                )}
              </motion.div>
            </AnimatePresence>

            {items.length > 1 && (
              <>
                <button type="button" aria-label="Previous" onClick={(e) => { e.stopPropagation(); go(-1) }} className="absolute left-4 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-sun max-[640px]:left-2 max-[640px]:size-10">
                  <ChevronLeft size={26} />
                </button>
                <button type="button" aria-label="Next" onClick={(e) => { e.stopPropagation(); go(1) }} className="absolute right-4 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-sun max-[640px]:right-2 max-[640px]:size-10">
                  <ChevronRight size={26} />
                </button>
              </>
            )}
          </div>

          <div className="px-5 pt-3 pb-6 text-center text-white" onClick={(e) => e.stopPropagation()}>
            <b className="block text-[17px]">{item.title}</b>
            {item.caption && <p className="mx-auto mt-1 max-w-[720px] text-[14px] leading-relaxed text-white/70">{item.caption}</p>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
