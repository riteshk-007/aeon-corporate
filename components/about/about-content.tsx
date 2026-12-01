"use client"

import Image from "next/image"
import Link from "next/link"
import { MotionConfig, motion } from "framer-motion"
import { ArrowRight, Cpu, Handshake, Network, Phone, Quote, Target } from "lucide-react"
import { cn } from "@/lib/utils"
import { LoopVideo } from "@/components/site/loop-video"
import { OnlineEase } from "@/components/site/online-ease"
import { ProcessFlow } from "@/components/about/process-flow"
import { Business360 } from "@/components/about/business-360"
import { ServicesRoof } from "@/components/site/services-roof"
import { TeamGrid, type Member } from "@/components/about/team-grid"
import { GET_IN_TOUCH } from "@/lib/site-data"
import { useMenuLinks } from "@/components/site/menu-links"
import { Highlight, PageHero } from "@/components/site/page-hero"
import { ColorIcon, Eyebrow, SectionHeading, btnBlue, h2Class, sectionY, wrap, TwoTone } from "@/components/site/ui"

/* Content from the client's "About Us" brief (12.11.2026) and team profile. */

/** Text of the client's 7-step process artwork, for screen readers. */
const workingProcess = [
  ["Fill Enquiry Form", "You submit details online"],
  ["Representative Contact", "Aeon connects via Phone or E-mail"],
  ["Understand Requirements", "Detailed assessment of needs"],
  ["Pricing & Estimates", "Receive tailored cost calculations"],
  ["Agreement & Sign-off", "SLA defined, mutually agreed, & e-signed"],
  ["Assignment Initiation", "Work begins"],
  ["Execution & Delivery", "Project completion and successful delivery"],
] as const

/** "Please replace the bullet points with the following services" (client doc 30.11.2026): [label, menu page]. */
const expertise: [string, string?][] = [
  ["Startup Legal Support"],
  ["Corporate Laws And Secretarial", "Company Secretarial Services"],
  ["Legal & Compliance - Retainer Ship Services", "Legal Retainership: Monthly/Annual"],
  ["Financial Modelling"],
  ["Regulatory Registration and Support", "Regulatory Advisory"],
  ["AIF Registration and Compliance Support", "AIF Lifecycle & Compliance Support"],
  ["Gift City IFSC Setup", "GIFT IFSC Setup Assistance"],
  ["Virtual CFO Support"],
  ["ISO Certifications"],
  ["Due Diligence Management And Advisory", "Due Diligence Management and Advisory"],
  ["ESOP implementation & Support", "ESOP & Advisor Equity"],
  ["Securities Valuation Support"],
  ["Finance Advisory", "Project Finance & Term Loans Structuring"],
  ["Project Finance & Working Capital Solutions", "Working Capital Solutions"],
  ["Intellectual Property advisory & Support", "Intellectual Property Rights"],
]

const values = [
  { icon: Target, title: "Precision", text: "Tailored business solutions" },
  { icon: Handshake, title: "Trust", text: "Long-term client partnerships" },
  { icon: Network, title: "Integration", text: "Connected service ecosystem" },
  { icon: Cpu, title: "Innovation", text: "Technology-enabled delivery" },
]

/** Team (client to send photos and profiles for the others). Photo path goes in `photo`. */
const team: Member[] = [
  {
    name: "Dev Kumar Panda",
    role: "Founder, Aeon Corporate",
    brief: "ACS, commerce and law graduate with over two decades in corporate and commercial laws, corporate restructuring and SEBI, IRDA and RBI regulation.",
    profile: [
      "Mr. Dev Kumar Panda has over two decades of experience in corporate and commercial laws. He has worked with renowned corporates, where he led the legal, compliance and corporate secretarial function, before moving into practice. He has advised clients on business structuring, day-to-day corporate and commercial legal needs, labour law matters, drafting and negotiating commercial contracts, and intellectual property rights.",
      "He is also involved in investment advisory, and has advised early-stage startups, growth-stage companies and private equity funds, including structuring and day-to-day legal support for a YC startup and investee group. He has worked on private equity and business transfer transactions from term sheet and due diligence through to drafting, negotiation and execution, and advises extensively on SEBI, IRDA and RBI regulations, foreign direct investment and overseas direct investment.",
      "He specialises in corporate restructuring, including mergers, demergers, compromises and arrangements, reduction of capital, slump sales, minority squeeze-outs, family settlements and succession planning."
    ],
  },
  { name: "Team member", role: "Designation", brief: "Short profile to be shared by the client.", profile: [] },
  { name: "Team member", role: "Designation", brief: "Short profile to be shared by the client.", profile: [] },
  { name: "Team member", role: "Designation", brief: "Short profile to be shared by the client.", profile: [] },
]

const reveal = (i = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.5, delay: i * 0.06 },
})

export function AboutContent() {
  const links = useMenuLinks()
  return (
    <MotionConfig reducedMotion="user">
      <main id="top" className="overflow-x-clip">
        <PageHero
          crumbs={[{ label: "About Us" }]}
          eyebrow="ABOUT AEON CORPORATE"
          title={
            <>
              Your Business. <Highlight>Our Expertise.</Highlight>
            </>
          }
          description="Everything your business needs, all under One Roof."
          below={<ServicesRoof />}
          // TODO(client): "Picture in the right hand side to be changed" — new image to be shared by the client.
          image={{
            src: "/photos/office-2.jpg",
            alt: "A modern Aeon advisory office with a meeting room",
            width: 1200,
            height: 1500,
            position: "object-center",
            photo: true,
          }}
          note={{ title: "Plan • Protect • Grow", sub: "From first call to ongoing support" }}
          icons={["advisory", "shield", "accountant"]}
        />

        {/* Write-up from the client doc (30.11.2026) with a coded "360° Business Support" panel */}
        <section className="py-12 max-[560px]:py-9">
          <div className={cn(wrap, "grid grid-cols-[0.9fr_1.1fr] items-center gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-8")}>
            {/* 360° Business Support orbit (animated, responsive) */}
            <Business360 />

            {/* write-up */}
            <div>
              <Eyebrow>OUR APPROACH</Eyebrow>
              <h2 className={cn("text-brand", h2Class)}>
                Proactive advisory. <span className="text-sun">Dedicated handholding.</span>
              </h2>
              <div className="mt-5 grid gap-3.5 text-[16px] leading-[1.75] text-ink/75">
                <p>
                  Aeon Corporate is a tech-enabled Corporate and Business Advisory platform. We provide Proactive advisory
                  and dedicated handholding, as a <b className="text-sun">Value Integrator</b>, for Future-thinkers who are in
                  for the long game, not just for now.
                </p>
                <p>
                  We offer curated corporate and business advisory services and solutions that are tailored to meet the
                  unique needs of each client across various industries and sector. We guide and handhold our clients by
                  assisting with corporate consultancy on various day-to-day or complex issues, regulatory compliance,
                  business registrations/approvals, outsourcing, fundraising and capital structuring support and more.
                </p>
              </div>
              <p className="mt-5 flex items-start gap-3 rounded-xl border-l-4 border-sun bg-[#fff4ec] px-5 py-4 text-[16px] leading-snug font-bold text-ink">
                We deliver effective solutions that are aligned with your strategic and long-term goals.
              </p>
            </div>
          </div>
        </section>

        {/* Who we are */}
        <section className={cn(wrap, "grid grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-start gap-14 pb-14 max-[1024px]:gap-10 max-[900px]:grid-cols-1 max-[560px]:pb-10")}>
          <motion.div {...reveal()} className="min-w-0">
            <Eyebrow>WHO WE ARE</Eyebrow>
            <h2 className={cn("max-w-[580px]", h2Class)}>
              <TwoTone text="Guiding you through the complexities of your business journey." />
            </h2>
            <p className="mt-4 text-[18px] leading-snug font-bold text-brand">
              Your Trusted Partner in Legal, Financial and <span className="text-sun">Strategic Advisory</span>
            </p>
            <div className="mt-5 grid max-w-[68ch] gap-4 text-[16px] leading-[1.85] text-ink/75 [text-wrap:pretty]">
              <p>
                The Platform is an initiative lead by <b className="text-ink">Mr. Dev Kumar Panda</b> with a vision to redefine the delivery of legal and business advisory services.
              </p>
              <p>
                By seamlessly integrating technology with experienced professional expertise, We aim to provide founders, entrepreneurs and start-ups with comprehensive legal, regulatory and business advisory support through a cost-effective, accessible and founder-centric approach. Our objective is to make high-quality professional advice and business support more accessible, without the complexity and cost structures traditionally associated with large firms.
              </p>
              <p>
                The core team, professional partners and senior advisors, specializes in Financial Services, regulatory matters, Corporate Laws, Intellectual Property, Commercial Transactions and various legal and finance related services. The team derives significant part of their working knowledge from being part of renowned corporates and independent professional practices over decades, besides their practical experience at the grass-root level.
              </p>
              <p>
                Whether you are an established business or a newly incorporated company or a start-up seeking to establish your business or an individual requiring professional advisory support, we are just a call away and committed to providing comprehensive and commercially prudent solutions tailored to your specific requirements.
              </p>
              <p>
                We are passionate towards our work and constantly introduce innovative ways for client service delivery and satisfaction. We believe that these factors will differentiate Aeon Corporate from others.
              </p>
            </div>
          </motion.div>
          {/* Artwork aligned with the content ("Uplift this image/art work parallel to the content") */}
          <motion.div {...reveal(1)} className="relative min-[901px]:sticky min-[901px]:top-28 min-[901px]:mt-10">
            <LoopVideo
              src="/video/connected-loop.mp4"
              poster="/video/connected-loop-poster.jpg"
              alt="Four connected teams working as one, linked by a flowing infinity loop"
              className="relative w-full"
            />
          </motion.div>
        </section>

        {/* Client's three-point strip */}
        <div className={cn(wrap, "pb-14 max-[560px]:pb-10")}>
          <Image
            src="/photos/client/aeon-promise-strip.png"
            alt="Support doesn't mean charging for a chat. We believe in providing Proactive advisory and handholding, as a value integrator. For Future-thinkers who are in for the long game, not just for now."
            width={1479}
            height={118}
            className="h-auto w-full"
          />
        </div>

        {/* Mission */}
        <section className="relative overflow-hidden bg-[linear-gradient(135deg,#0248A9,#0a44b8)] py-16 text-white max-[560px]:py-12">
          <div aria-hidden="true" className="absolute -right-24 -bottom-24 size-80 rounded-full bg-sun/25 blur-3xl" />
          <div className={cn(wrap, "relative grid grid-cols-[auto_1fr] items-center gap-8 max-[700px]:grid-cols-1")}>
            <span className="grid size-20 place-items-center rounded-lg bg-white/15">
              <Quote size={36} className="text-sun" />
            </span>
            <div>
              <Eyebrow className="text-sun">OUR MISSION</Eyebrow>
              <p className="max-w-[860px] text-[clamp(22px,2.6vw,32px)] leading-[1.3] font-extrabold tracking-[-0.02em]">
                We aim to elevate our clients&apos; service excellence and satisfaction through innovation, technology and teamwork.
              </p>
            </div>
          </div>
        </section>

        {/* Working process: the client's 7-step artwork (client doc 30.11.2026) */}
        <section className={cn("bg-pale", sectionY)}>
          <div className={wrap}>
            <SectionHeading
              eyebrow="OUR WORKING PROCESS"
              title="Your Journey, Clearly Mapped Out."
              description="Plan • Protect • Grow. A seamless journey from your first interaction to continuous business support."
            />
            {/* Coded 7-step process (client doc 30.11.2026), animated and responsive */}
            <ProcessFlow />
          </div>
        </section>

        {/* Expertise: services list from the client doc (30.11.2026), each opening its page */}
        <section className={cn(wrap, sectionY)}>
          <SectionHeading
            eyebrow="OUR EXPERTISE"
            title="What We Help With."
            description="Our team and professional partners bring practical experience across these areas."
          />
          <ul className="mt-10 grid grid-cols-3 gap-3 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
            {expertise.map(([e, page], i) => (
              <motion.li key={e} {...reveal(i % 6)}>
                <Link
                  href={links.service(page ?? e, "") || links.category(page ?? e)}
                  className="flex h-full items-center gap-3 rounded-lg border border-line bg-white px-4 py-4 text-[15px] font-bold transition hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand hover:shadow-[0_14px_30px_rgba(2,72,169,.1)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/aeon-bullet.png" alt="" aria-hidden="true" className="size-7 shrink-0" />
                  {e}
                </Link>
              </motion.li>
            ))}
          </ul>
          <div className="mt-8">
            <Link href="/#services" className={btnBlue}>
              View all services <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        {/* Team */}
        {/* TODO(client): team profiles come from the client's separate "Team Profile" document. */}
        <section className={cn("bg-sky", sectionY)}>
          <div className={wrap}>
            <SectionHeading
              eyebrow="OUR TEAM, OUR STRENGTH"
              title="The People Behind Aeon."
              description="Young, enthusiastic and highly motivated professionals, extensively experienced in their domains, providing a wide range of corporate and business advisory services to clients and their stakeholders."
            />
            <TeamGrid members={team} />
            <p className="mt-6 rounded-lg bg-white px-6 py-5 text-center text-[17px] font-extrabold tracking-[-0.01em]">
              …and <span className="text-brand">40+ professional experts</span> who make it happen for you!
            </p>
          </div>
        </section>

        <OnlineEase />

      </main>
    </MotionConfig>
  )
}
