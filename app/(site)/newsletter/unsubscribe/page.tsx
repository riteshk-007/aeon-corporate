import { pageMetadata } from "@/lib/seo"
import { UnsubscribeForm } from "./unsubscribe-form"
import { SectionShapes } from "@/components/site/section-shapes"

export const metadata = {
  ...pageMetadata({
    title: "Unsubscribe from Aeon Express",
    description: "Stop receiving the Aeon Express newsletter.",
    path: "/newsletter/unsubscribe",
  }),
  robots: { index: false },
}

export default function UnsubscribePage() {
  return (
    <main id="top" className="relative overflow-hidden bg-[linear-gradient(180deg,#d3e6fd,#f6faff)] px-4 pt-[150px] pb-20 max-[560px]:pt-[110px]">
    <SectionShapes variant="a" />
      <div className="mx-auto w-full max-w-[520px] rounded-3xl bg-white p-8 shadow-[0_24px_60px_rgba(11,27,77,.1)] ring-1 ring-line max-[560px]:p-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/aeon-express.png" alt="Aeon Express" width={640} height={89} className="mb-3 h-auto w-[200px] max-w-full" />
        <h1 className="mt-1 text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-brand">Unsubscribe</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink/75">
          Enter the email you subscribed with. We will stop sending you the newsletter right away. You can subscribe
          again any time.
        </p>
        <UnsubscribeForm />
        <p className="mt-5 text-[12.5px] leading-relaxed text-mute">
          To have your data deleted completely, email{" "}
          <a href="mailto:support@aeoncorporate.com" className="font-bold text-brand hover:underline">support@aeoncorporate.com</a>.
        </p>
      </div>
    </main>
  )
}
