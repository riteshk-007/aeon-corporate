import { Images } from "lucide-react"
import { MediaGallery } from "@/components/pages/media-gallery"
import { Highlight, PageHero } from "@/components/site/page-hero"
import { sectionY, wrap } from "@/components/site/ui"
import { getPublishedMedia } from "@/lib/media"
import { pageMetadata } from "@/lib/seo"
import { SectionShapes } from "@/components/site/section-shapes"

export const metadata = pageMetadata({
  title: "Media",
  description: "Photos from Aeon Corporate's events, team and work.",
  path: "/media",
  image: "/illustrations/about-team.jpg",
})

// Photos come from Admin > Media, so the page is rendered per request (and cached by tag in production).
export const dynamic = "force-dynamic"

/** Media: a photo gallery managed from Admin > Media (no news/events/announcements blocks). */
export default async function MediaPage() {
  const items = await getPublishedMedia()
  return (
    <main id="top" className="relative overflow-hidden">
    <SectionShapes variant="a" />
      <PageHero
        crumbs={[{ label: "Media" }]}
        eyebrow="MEDIA"
        title={
          <>
            People, Events and <Highlight>Milestones.</Highlight>
          </>
        }
        description="Photos from our events, team and work. Click any photo to view it full screen."
        image={{ src: "/illustrations/hero/media-puzzle.png", alt: "Team around a puzzle: Events, Our Team, Our Work, Milestones, Meetings, Photo Gallery and Moments, joined around People, Events and Milestones", width: 1600, height: 1195, blend: true, large: true }}
      />
      {items.length > 0 ? (
        <MediaGallery items={items} />
      ) : (
        <section className={`${wrap} ${sectionY}`}>
          <div className="mx-auto grid max-w-[520px] justify-items-center gap-3 rounded-3xl border border-dashed border-line bg-white p-10 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-[#eaf3ff] text-brand">
              <Images size={26} />
            </span>
            <b className="text-[18px] text-ink">Photos coming soon</b>
            <p className="text-[14.5px] text-mute">We are putting together photos from our events and work. Please check back shortly.</p>
          </div>
        </section>
      )}
    </main>
  )
}
