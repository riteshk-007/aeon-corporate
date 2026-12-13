import Image from "next/image"
import Link from "next/link"
import { BookOpen, CornerDownRight, FileText, Mail } from "lucide-react"
import type { PublicPublication } from "@/lib/publications"
import { PUBLICATION_TYPES, formatDate, publicationHref } from "@/lib/publications-shared"
import { cn } from "@/lib/utils"

const TAG = {
  article: { icon: FileText, tone: "bg-[#e6effd] text-brand" },
  newsletter: { icon: Mail, tone: "bg-[#fff1e6] text-[#c24e00]" },
  ebook: { icon: BookOpen, tone: "bg-[#e8e9f3] text-ink" },
}

/**
 * One insight as a white card with an inset picture. `wide` puts the picture beside the text (bento
 * layout); otherwise the picture is on top.
 */
export function PublicationCard({ item, wide = false, className }: { item: PublicPublication; wide?: boolean; className?: string }) {
  const book = item.type === "ebook"
  // A newsletter with no written page opens its PDF straight away.
  const pdfOnly = !book && !item.bodyHtml && !!item.fileUrl
  const action = pdfOnly ? "Read PDF" : item.type === "article" ? "Read article" : book ? "View e-book" : "Read"
  const { icon: Icon, tone } = TAG[item.type]

  const picture = item.coverUrl && (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-xl",
        wide ? "w-[46%] self-stretch min-h-[300px] max-[760px]:aspect-[16/10] max-[760px]:min-h-0 max-[760px]:w-full" : "aspect-[16/10] w-full",
        book && "bg-[linear-gradient(160deg,#eaf3ff,#cfe5ff)]",
      )}
    >
      <Image
        src={item.coverUrl}
        alt=""
        fill
        sizes={wide ? "(max-width: 760px) 100vw, 420px" : "(max-width: 760px) 100vw, 380px"}
        className={cn("transition duration-500 group-hover:scale-105 motion-reduce:transform-none", book ? "object-contain p-3 drop-shadow-[0_12px_18px_rgba(11,27,77,.25)]" : "object-cover")}
        unoptimized
      />
    </span>
  )

  const text = (
    <span className={cn("flex min-w-0 flex-1 flex-col items-start", wide ? "justify-center px-8 py-4 max-[760px]:px-2 max-[760px]:pt-4 max-[760px]:pb-2" : "px-2 pt-4 pb-2")}>
      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold", tone)}>
        <Icon size={13} /> {PUBLICATION_TYPES[item.type].label}
        {item.category && <span className="font-semibold">· {item.category}</span>}
      </span>
      <h3 className={cn("mt-3 leading-[1.2] font-bold tracking-[-0.025em] text-ink group-hover:text-brand", wide ? "text-[clamp(21px,2.3vw,30px)]" : "text-[18px]")}>
        {item.title}
      </h3>
      <span className="mt-2 text-[12px] font-semibold text-mute/80">
        <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
      </span>
      {item.excerpt && <span className={cn("mt-2 text-[13.5px] leading-[1.65] text-mute", wide ? "line-clamp-4" : "line-clamp-3")}>{item.excerpt}</span>}
      <span className={wide ? "pt-5" : "mt-auto pt-5"}>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/50 px-4 py-1.5 text-[12.5px] font-bold text-ink transition group-hover:border-brand group-hover:bg-brand group-hover:text-white">
          <CornerDownRight size={14} /> {action}
        </span>
      </span>
    </span>
  )

  const style = cn(
    "group flex min-w-0 rounded-2xl bg-white p-3 shadow-[0_6px_20px_rgba(11,27,77,.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(11,27,77,.12)] motion-reduce:hover:translate-y-0",
    wide ? "flex-row max-[760px]:flex-col" : "flex-col",
    className,
  )
  const body = (
    <>
      {picture}
      {text}
    </>
  )
  return pdfOnly ? (
    <a href={item.fileUrl} target="_blank" rel="noopener" className={style}>{body}</a>
  ) : (
    <Link href={publicationHref(item)} className={style}>{body}</Link>
  )
}

/** Bento rows that alternate: small + wide, then wide + small. A card left alone takes the whole row. */
export function BentoGrid({ items }: { items: PublicPublication[] }) {
  return (
    <div className="mt-6 grid grid-cols-3 gap-4 rounded-3xl bg-[#eef1f7] p-4 max-[960px]:grid-cols-1 max-[560px]:gap-3 max-[560px]:p-2.5">
      {items.map((item, i) => {
        const alone = i === items.length - 1 && i % 2 === 0
        const wide = alone || i % 4 === 1 || i % 4 === 2
        return (
          <PublicationCard
            key={item.slug}
            item={item}
            wide={wide}
            className={alone ? "col-span-3 max-[960px]:col-span-1" : wide ? "col-span-2 max-[960px]:col-span-1" : "col-span-1"}
          />
        )
      })}
    </div>
  )
}
