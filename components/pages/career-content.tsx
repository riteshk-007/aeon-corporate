"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { ArrowRight, Briefcase, MapPin, Users, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  ColorIcon,
  Eyebrow,
  SectionHeading,
  btnBlue,
  btnYellow,
  btnWhite,
  reveal,
  wrap,
  TwoTone,
} from "@/components/site/ui"
import { Highlight, PageHero } from "@/components/site/page-hero"
import { RichContent } from "@/components/editor/rich-content"
import { LeadForm, type LeadField } from "@/components/site/lead-form"
import { SectionShapes } from "@/components/site/section-shapes"

export type PublicJob = {
  id: string
  icon: string
  title: string
  openings: number
  location: string
  type: string
  skills: string[]
  summary: string
  descriptionHtml: string
}

const perks = [
  { icon: "expert", t: "Inclusive culture" },
  { icon: "bulb", t: "Continuous learning" },
  { icon: "health", t: "Wellbeing focus" },
  { icon: "network", t: "Community exposure" },
]

const baseFields: LeadField[] = [
  {
    name: "name",
    label: "Full name",
    required: true,
    autoComplete: "name",
    placeholder: "Your name",
  },
  {
    name: "email",
    label: "Email ID",
    type: "email",
    required: true,
    autoComplete: "email",
    placeholder: "you@example.com",
  },
  {
    name: "phone",
    label: "Mobile number",
    type: "tel",
    required: true,
    autoComplete: "tel",
    placeholder: "10-digit mobile number",
  },
  {
    name: "experience",
    label: "Experience",
    type: "select",
    required: true,
    options: ["Fresher", "1–3 years", "3–5 years", "5+ years"],
  },
  {
    name: "resumeFile",
    label: "Resume (PDF or image, max 5 MB)",
    type: "file",
    full: true,
  },
  {
    name: "note",
    label: "Cover note or resume link",
    type: "textarea",
    placeholder: "Tell us a little about yourself",
  },
]

export function CareerContent({ openings }: { openings: PublicJob[] }) {
  const [role, setRole] = useState<PublicJob | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setRole(null)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])
  useEffect(() => {
    document.body.style.overflow = role ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [role])

  return (
    <MotionConfig reducedMotion="user">
      <main id="top" className="overflow-hidden">
        <PageHero
          crumbs={[{ label: "Careers" }]}
          eyebrow="CAREERS"
          compactTitle
          title={
            <>
              <span className="lg:block lg:whitespace-nowrap">Build your career with </span>
              <span className="lg:block lg:whitespace-nowrap">
                <Highlight>Aeon Corporate.</Highlight>
              </span>
            </>
          }
          description="Here is the list of positions we are currently hiring for. Find a role that fits and tell us about yourself."
          actions={
            <Link href="#openings" className={btnBlue}>
              See open positions <ArrowRight size={16} />
            </Link>
          }
          chips={[
            "Compliance",
            "IP & Trademark",
            "Business development",
            "Creative",
          ]}
          image={{ src: "/illustrations/hero/career-vector.webp", alt: "Young professionals climbing a staircase of blocks towards a flag, with a briefcase and a resume under a magnifying glass", width: 1200, height: 900, blend: true, large: true }}
        />

        {/* Work with Us / Intern with Us (client doc 30.11.2026) */}
        <section className={cn(wrap, "grid grid-cols-2 gap-5 pt-14 max-[900px]:grid-cols-1 max-[560px]:pt-10")}>
          {[
            {
              id: "work-with-us",
              eyebrow: "WORK WITH US",
              title: "Together we can accomplish",
              text: "At Aeon Corporate, we welcome ambitious lawyers, Chartered Accountants, Company Secretaries and finance professionals driven by excellence, integrity and a passion for continuous learning. Join a multidisciplinary team, work across diverse industries and contribute to delivering exceptional client outcomes.",
              cta: "If interested, you can share your CV at",
              tone: "bg-[linear-gradient(135deg,#0248A9,#1a5fd0)] text-white",
            },
            {
              id: "intern-with-us",
              eyebrow: "INTERN WITH US",
              title: "Learn. Explore. Evolve.",
              text: "We offer short-term, long-term and assessment-based internships to aspiring professionals with strong analytical, communication and interpersonal skills. Gain meaningful industry exposure, hands-on experience and structured mentorship in a collaborative professional environment.",
              cta: "To apply send your request to",
              tone: "bg-[#fff4ec] text-ink ring-1 ring-[#ffd9bf]",
            },
          ].map((c, i) => (
            <motion.article key={c.id} id={c.id} {...reveal(i)} className={cn("scroll-mt-32 rounded-xl p-8 max-[560px]:p-6", c.tone)}>
              <Eyebrow className={i === 0 ? "text-sun" : undefined}>{c.eyebrow}</Eyebrow>
              <h2 className={cn("text-[clamp(26px,3vw,36px)] leading-[1.1] font-extrabold tracking-[-0.03em]", i === 1 && "text-brand")}>
                {c.title}
              </h2>
              <p className={cn("mt-4 text-[15.5px] leading-[1.75]", i === 0 ? "text-white/85" : "text-ink/75")}>{c.text}</p>
              <p className="mt-5 text-[15px] font-semibold">
                {c.cta}{" "}
                <a href="mailto:team@aeoncorporate.com" className={cn("font-extrabold underline-offset-2 hover:underline", i === 0 ? "text-sun" : "text-brand")}>
                  team@aeoncorporate.com
                </a>
                .
              </p>
            </motion.article>
          ))}
        </section>

        <section
          id="openings"
          className={cn(wrap, "scroll-mt-24 py-14 max-[560px]:py-10")}
        >
          <SectionHeading
            eyebrow="OPEN POSITIONS"
            title="Find your next role."
            description="Click Apply Now on any position and share a few details."
          />

          {openings.length === 0 && (
            <p className="mt-12 rounded-xl bg-pale p-8 text-center text-[15px] leading-[1.7] text-mute">
              There are no open positions right now. Send your resume to{" "}
              <a href="mailto:team@aeoncorporate.com" className="font-bold text-brand hover:underline">team@aeoncorporate.com</a>{" "}
              and we will keep it on file.
            </p>
          )}
          <ul className="mt-10 grid gap-4">
            {openings.map((job, i) => {
              const showing = expanded === job.id && !!job.descriptionHtml
              return (
                <motion.li
                  key={job.id}
                  {...reveal(i % 3)}
                  className={cn(
                    "overflow-hidden rounded-xl border bg-white transition duration-200",
                    showing ? "border-brand/40 shadow-[0_18px_40px_rgba(2,72,169,.1)]" : "border-line shadow-[0_4px_14px_rgba(11,27,77,.04)] hover:border-brand/40 hover:shadow-[0_14px_32px_rgba(2,72,169,.09)]",
                  )}
                >
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-5 p-6 max-[760px]:grid-cols-[auto_minmax(0,1fr)] max-[560px]:gap-4 max-[560px]:p-4">
                    <span className="grid size-14 place-items-center self-start rounded-lg border border-line bg-[#f6faff] max-[560px]:size-11">
                      <ColorIcon name={job.icon} size={30} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[19px] leading-snug font-extrabold tracking-[-0.02em] text-ink [overflow-wrap:anywhere] max-[560px]:text-[17px]">{job.title}</h3>
                      <ul className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13.5px] text-mute">
                        <li className="flex items-center gap-1.5">
                          <MapPin size={15} className="text-brand" /> {job.location}
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Briefcase size={15} className="text-brand" /> {job.type}
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Users size={15} className="text-brand" /> {job.openings} opening{job.openings > 1 ? "s" : ""}
                        </li>
                      </ul>
                      {job.summary && <p className="mt-2.5 max-w-[70ch] text-[14px] leading-[1.65] text-ink/70">{job.summary}</p>}
                      {job.skills.length > 0 && (
                        <ul aria-label="Key skills" className="mt-3 flex flex-wrap gap-1.5">
                          {job.skills.map((k) => (
                            <li key={k} className="rounded-md border border-line bg-[#f8fbff] px-2.5 py-1 text-[12px] font-semibold text-ink/75">{k}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="flex items-center gap-3 max-[760px]:col-span-2 max-[760px]:border-t max-[760px]:border-line max-[760px]:pt-4 max-[560px]:grid">
                      {job.descriptionHtml && (
                        <button
                          type="button"
                          aria-expanded={showing}
                          onClick={() => setExpanded(showing ? null : job.id)}
                          className="inline-flex h-11 items-center justify-center rounded-lg border border-line px-4 text-[14px] font-bold text-ink transition hover:border-brand hover:text-brand"
                        >
                          {showing ? "Hide details" : "View details"}
                        </button>
                      )}
                      <button type="button" onClick={() => setRole(job)} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-[14px] font-bold text-white transition hover:bg-[#01398a]">
                        Apply now <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                  {showing && (
                    <div className="border-t border-line bg-[#fbfdff] p-6 max-[560px]:p-4">
                      <b className="block text-[12px] font-black tracking-[.14em] text-brand uppercase">About the role</b>
                      <RichContent html={job.descriptionHtml} className="mt-2 max-w-[80ch] text-[14.5px]" />
                    </div>
                  )}
                </motion.li>
              )
            })}
          </ul>

          {openings.length > 0 && <motion.div
            {...reveal()}
            className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-pale p-6"
          >
            <p className="max-w-[560px] text-[15px] leading-[1.6] text-mute">
              Don&apos;t see a role that fits? Send your resume to{" "}
              <a
                href="mailto:team@aeoncorporate.com"
                className="font-bold text-brand hover:underline"
              >
                team@aeoncorporate.com
              </a>{" "}
              and we&apos;ll keep it on file.
            </p>
          </motion.div>}
        </section>

        <section className="relative overflow-hidden bg-sky py-14 max-[560px]:py-10">
        <SectionShapes variant="a" />
          <div className={wrap}>
            <Eyebrow>WHY WORK WITH US</Eyebrow>
            <div className="grid grid-cols-4 gap-5 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
              {perks.map((p, i) => (
                <motion.div
                  key={p.t}
                  {...reveal(i)}
                  className="flex items-center gap-4 rounded-lg bg-white p-5 shadow-[0_14px_34px_rgba(11,27,77,.08)]"
                >
                  <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-[#eaf3ff]">
                    <ColorIcon name={p.icon} size={38} />
                  </span>
                  <b className="text-[15px]">{p.t}</b>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden bg-[linear-gradient(135deg,#0248A9,#0a44b8)] py-14 text-white max-[560px]:py-10">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle,white_1px,transparent_1.5px)] [background-size:22px_22px] opacity-[.2] [mask-image:linear-gradient(90deg,transparent,black,transparent)]" />
          <div className={cn(wrap, "relative flex items-center justify-between gap-8 max-[900px]:flex-col max-[900px]:items-start")}>
            <div>
              <Eyebrow className="text-sun">JOIN THE TEAM</Eyebrow>
              <h2 className="max-w-[640px] text-[clamp(30px,4vw,52px)] leading-[1.02] font-bold tracking-[-0.04em]">
                <TwoTone text="Ready to build your career with Aeon?" light />
              </h2>
            </div>
            <a href="#openings" className={btnWhite}>
              View Open Positions <ArrowRight size={16} />
            </a>
          </div>
        </section>

        <AnimatePresence>
          {role && (
            <motion.div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/70 p-3 backdrop-blur-[8px] sm:p-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRole(null)}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`Apply for ${role.title}`}
                className="flex max-h-[calc(100dvh-24px)] w-[min(600px,100%)] flex-col overflow-hidden rounded-xl bg-white shadow-[0_30px_90px_rgba(0,0,0,.3)] sm:max-h-[calc(100dvh-40px)]"
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* header stays put; only the form scrolls */}
                <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-7 py-4 max-[560px]:px-4 max-[560px]:py-3">
                  <div className="min-w-0">
                    <b className="block text-[11.5px] font-black tracking-[.16em] text-brand">APPLY NOW</b>
                    <h2 className="mt-1 text-[22px] leading-tight font-extrabold tracking-[-0.03em] [overflow-wrap:anywhere] max-[560px]:text-[18px]">
                      {role.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => setRole(null)}
                    aria-label="Close"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f1f5ff] hover:bg-line"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="min-h-0 overflow-y-auto overscroll-contain px-7 py-5 max-[560px]:px-4 max-[560px]:py-4">
                <LeadForm
                  fields={baseFields}
                  kind="career"
                  extra={{ job: role.title, jobId: role.id }}
                  formName="Job application form"
                  submitLabel="Submit application"
                  successTitle="Application received"
                  successText="Thank you for applying. Our HR team will review your details and get in touch."
                />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  )
}
