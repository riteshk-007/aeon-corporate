import Image from "next/image"
import Link from "next/link"
import { ArrowRight, House } from "lucide-react"
import { SectionShapes } from "@/components/site/section-shapes"
import { TwoTone, btnBlue, btnOutline, wrap } from "@/components/site/ui"
import { GET_IN_TOUCH } from "@/lib/site-data"

/** Body of the 404 page: used for unknown URLs and for missing services or categories. */
export function NotFoundView() {
  return (
    <main
      id="top"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#8fbcf6_0%,#c9dffc_46%,#f6efe0_100%)] pt-[150px] pb-16 text-center max-[1024px]:pt-[110px] max-[560px]:pb-12"
    >
      <SectionShapes variant="a" />
      <div className={`${wrap} relative`}>
        <Image
          src="/illustrations/not-found.webp"
          alt="Two advisors searching for a missing puzzle piece in a large 404"
          width={1120}
          height={460}
          priority
          sizes="(max-width: 800px) 100vw, 760px"
          className="mx-auto h-auto w-full max-w-[760px] drop-shadow-[0_22px_28px_rgba(11,27,77,.14)]"
        />
        <h1 className="mx-auto mt-8 max-w-[640px] text-[clamp(28px,4vw,46px)] leading-[1.08] font-extrabold tracking-[-0.04em]">
          <TwoTone text="We couldn't find that page." />
        </h1>
        <p className="mx-auto mt-4 max-w-[520px] text-[16px] leading-[1.7] text-ink/75 max-[560px]:text-[15px]">
          The link may be old or the address may have a typo. Head back home, browse our services or tell us what you were
          looking for.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className={btnBlue}>
            <House size={16} /> Back to Home
          </Link>
          <Link href="/categories/services" className={btnOutline}>
            Browse services
          </Link>
          <Link href={GET_IN_TOUCH} className={btnOutline}>
            Get in Touch <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </main>
  )
}
