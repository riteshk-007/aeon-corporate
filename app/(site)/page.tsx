"use client"

import Link from "next/link"
import Image from "next/image"
import { AeBullet } from "@/components/site/ae-bullet"
import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  Compass,
  Globe2,
  Mail,
  Play,
  Quote,
  Rocket,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"
import {
  ColorIcon,
  Eyebrow,
  SectionHeading,
  btn,
  btnBlue,
  btnYellow,
  btnWhite,
  h2Class,
  sectionY,
  wrap, TwoTone } from "@/components/site/ui"
import { GET_IN_TOUCH } from "@/lib/site-data"
import { AeonDifference } from "@/components/site/aeon-difference"
import { OnlineEase } from "@/components/site/online-ease"
import { ServicesRoof } from "@/components/site/services-roof"
import { useMenuLinks } from "@/components/site/menu-links"
import { Expertise } from "@/components/site/expertise"
import { ServiceExplorer } from "@/components/site/service-explorer"
import { ProcessBoard } from "@/components/site/process-board"
import { HeroLoop } from "@/components/site/hero-loop"
import { LeadForm } from "@/components/site/lead-form"
import { SectionShapes } from "@/components/site/section-shapes"

const explorerServices: Record<string, { title: string; description: string }[]> = {
  "Start Your Business": [
    { title: "Company Registration", description: "Private limited company incorporation, start to finish." },
    { title: "LLP Registration", description: "A flexible structure for professional partnerships." },
    { title: "One Person Company Registration", description: "A company with a single founder and limited liability." },
    { title: "Startup India Registration", description: "DPIIT recognition and the benefits that come with it." },
    { title: "MSME Registration", description: "Udyam registration for small and medium businesses." },
    { title: "Indian Subsidiary Company Registration", description: "Set up the Indian arm of a foreign company." },
  ],
  "Startup Support": [
    { title: "Startup Legal Support", description: "Governance and legal support: founder, investor and employee agreements." },
    { title: "Virtual CFO Services", description: "Finance leadership without a full-time CFO." },
    { title: "Tax Structuring", description: "Structure the business and transactions tax-efficiently." },
    { title: "ESOP & Advisor Equity", description: "Design and document employee and advisor equity." },
    { title: "Cap Table Management", description: "An accurate record of who owns what." },
    { title: "Securities Valuation Support", description: "Valuations for fundraises, ESOPs and transfers." },
  ],
  "Legal Support": [
    { title: "Shareholder’s Agreement", description: "Rights and duties of the shareholders, in writing." },
    { title: "Share Purchase Agreement", description: "Buy or sell shares with clear terms." },
    { title: "Joint Venture Agreement", description: "Partner with another business on agreed terms." },
    { title: "Franchise Agreement", description: "Grow through franchisees with a sound contract." },
    { title: "POSH Compliance", description: "Policy, committee and training under the POSH Act." },
    { title: "Commercial Rental Agreement", description: "Lease terms for offices, shops and warehouses." },
  ],
  "Corporate Laws & Secretarial": [
    { title: "Company Secretarial Services", description: "Registers, minutes and filings kept up to date." },
    { title: "Annual Compliance of a Pvt. Ltd. Company", description: "Yearly ROC filings and board requirements." },
    { title: "Board and General Meeting Support", description: "Notices, agendas, minutes and resolutions." },
    { title: "FEMA Compliance", description: "Foreign investment reporting and approvals." },
    { title: "Secretarial Audit", description: "Independent review of secretarial compliance." },
    { title: "Dematerialisation of Shares and Debentures", description: "Convert physical securities to demat form." },
  ],
  "Finance & Accounts": [
    { title: "Accounting & Tax Compliance", description: "Books, GST and income tax handled together." },
    { title: "Payroll Management", description: "Salaries, statutory deductions and payslips." },
    { title: "MIS Reporting", description: "Monthly reports that show how the business is doing." },
    { title: "Financial Modelling", description: "Projections and models for planning and funding." },
    { title: "Due Diligence", description: "Financial and legal review before a deal." },
    { title: "Business Plan", description: "A clear plan for investors and lenders." },
  ],
  "Regulatory (SEBI & IRDAI)": [
    { title: "Alternative Investment Fund Registration", description: "Register a Category I, II or III AIF with SEBI." },
    { title: "PMS registration SEBI", description: "Portfolio manager registration with SEBI." },
    { title: "Investment Adviser Registration with SEBI", description: "Registration for investment advisers." },
    { title: "Stock Broker License", description: "Membership and SEBI registration for brokers." },
    { title: "Insurance Broker License", description: "IRDAI licence for direct and composite brokers." },
    { title: "Corporate Agency License", description: "IRDAI registration as a corporate agent." },
  ],
  "Finance Advisory": [
    { title: "Project Finance & Term Loan Structuring", description: "Debt structured around the project's cash flows." },
    { title: "Working Capital Solutions", description: "Limits that match your operating cycle." },
    { title: "Co-lending Arrangements", description: "Partnerships between banks and NBFCs." },
    { title: "Asset Finance and Operational Lease", description: "Finance or lease the assets you need." },
  ],
  "Global & GIFT IFSC": [
    { title: "Choosing a Jurisdiction for Foreign Business", description: "Compare countries before you set up abroad." },
    { title: "Foreign Entity Incorporation and Local Setup", description: "Incorporate and set up outside India." },
    { title: "India Entry: Entity Incorporation and Setup", description: "Start operations in India the right way." },
    { title: "GIFT IFSC Setup Assistance", description: "Set up a unit or fund at GIFT City." },
    { title: "GIFT City Regulatory & Tax Advisory", description: "IFSCA rules and tax benefits explained." },
    { title: "Parent-Subsidiary Structuring and Transfer Pricing", description: "Group structure and inter-company pricing." },
  ],
}
const categories = Object.keys(explorerServices)
/** Services the client highlighted in the "AEON Service drop down" document: [chip label, menu link name]. */
const quickServices: [string, string][] = [
  ["Contracts and Agreements", "Contracts and Agreements"],
  ["Shareholder’s Agreement", "Shareholder's Agreement"],
  ["Share Purchase Agreement", "Share Purchase Agreement"],
  ["Intellectual Property Rights", "Intellectual Property Rights"],
  ["POSH Compliance", "POSH Compliance"],
  ["Incorporation & Registration", "Incorporation & Registration"],
  ["FEMA Compliance", "FEMA Compliance"],
  ["Secretarial Support Outsourcing", "Secretarial Support Outsourcing"],
  ["Company Secretarial Services", "Company Secretarial Services"],
  ["MIS and Budgeting", "MIS and Budgeting"],
  ["Due Diligence Support", "Due Diligence Support"],
  ["Financial Modelling", "Financial Modelling"],
  ["Business Plan", "Business Plan"],
  ["Virtual CFO Services", "Virtual CFO Services"],
  ["AIF Registration", "Alternative Investment Fund Registration"],
  ["Stock Broker License", "Stock Broker License & Registration Services"],
  ["Reverse Merger in India", "Reverse Merger in India"],
  ["AIF Compliance Test Report", "AIF Compliance Test Report"],
  ["Insurer License in India", "Insurer License in India: Advisory and Facilitation Support"],
  ["Insurance Broker License", "Insurance Broker License: Advisory and Facilitation Support"],
  ["IRDA Compliance for Insurance Company", "IRDA Compliance for Insurance Company"],
  ["Foreign Entity Incorporation", "Foreign Entity Incorporation and Local Setup"],
  ["India Entry Services", "India Entry Services"],
  ["Ongoing Compliance in India", "Ongoing Compliance and Regulatory Support in India"],
  ["GIFT IFSC Setup Assistance", "GIFT IFSC Setup Assistance"],
  ["GIFT City Legal & Compliance Support", "GIFT City Legal & Compliance Support"],
  ["Start Your Business", "Start Your Business"],
  ["Virtual CFO Support", "Virtual CFO Support"],
  ["ISO Certifications", "ISO Certifications"],
  ["Startup Legal Support", "Startup Legal Support"],
  ["Legal Retainership", "Legal Retainership: Monthly/Annual"],
  ["Due Diligence Management", "Due Diligence Management and Advisory"],
  ["Tax Structuring", "Tax Structuring"],
  ["ESOP & Advisor Equity", "ESOP & Advisor Equity"],
  ["Securities Valuation Support", "Securities Valuation Support"],
  ["Project Finance & Term Loans", "Project Finance & Term Loans Structuring"],
  ["Working Capital Solutions", "Working Capital Solutions"],
  ["Asset Finance & Operational Lease", "Asset Finance and Operational Lease"],
]
/** Chips shown before "More +" is pressed. */
const QUICK_FIRST = 12

const tones = {
  blue: { card: "bg-brand text-white", icon: "bg-white" },
  navy: { card: "bg-ink text-white", icon: "bg-white" },
  white: { card: "bg-white", icon: "bg-[#eaf3ff]" },
  pale: { card: "bg-[#dcebff]", icon: "bg-white" },
  yellow: { card: "bg-sun", icon: "bg-white" },
} as const

const cardTarget: Record<string, string> = {
  "Legal Support": "Startup Legal Support",
  "Corporate Laws & Secretarial": "Company Secretarial Services",
  "Finance & Accounts": "Virtual CFO Services",
  "Regulatory Services": "Alternative Investment Fund Registration",
  "AIF Registration": "AIF Application Process",
  "Setting Up Foreign Business": "Choosing a Jurisdiction for Foreign Business",
  "India Entry Services": "India Entry: Entity Incorporation and Setup",
  "GIFT IFSC Set Up": "GIFT IFSC Setup Assistance",
}

const serviceCards: {
  icon: string
  title: string
  description: string
  tone: keyof typeof tones
  className: string
}[] = [
  { icon: "briefcase", title: "Legal Support", description: "Contracts and agreements, fundraising and M&A documents, IP rights and POSH compliance.", tone: "blue", className: "col-span-2 min-[901px]:row-span-2" },
  { icon: "company", title: "Corporate Laws & Secretarial", description: "Incorporation, recurring and event-based compliance, meetings and secretarial audit.", tone: "yellow", className: "" },
  { icon: "accountant", title: "Finance & Accounts", description: "Accounting, payroll, MIS, financial modelling and virtual CFO services.", tone: "pale", className: "" },
  { icon: "government", title: "Regulatory Services", description: "SEBI and IRDAI registrations, licences and the compliance that follows.", tone: "navy", className: "col-span-2" },
  { icon: "bank", title: "AIF Registration", description: "Fund structuring, documentation and the SEBI application.", tone: "white", className: "" },
  { icon: "network", title: "Setting Up Foreign Business", description: "Choose the jurisdiction, incorporate and structure the group.", tone: "pale", className: "" },
  { icon: "target", title: "India Entry Services", description: "Entity setup, tax, legal and accounting advice for India.", tone: "white", className: "" },
  { icon: "chip", title: "GIFT IFSC Set Up", description: "Setup, regulatory and tax advice for GIFT City.", tone: "yellow", className: "" },
]
const articles = [
  {
    category: "BUSINESS & STARTUPS",
    title: "How businesses can prepare for their next stage of growth",
    description:
      "Practical considerations for building structured business operations.",
    image: "/illustrations/insight-startup.png",
  },
  {
    category: "COMPLIANCE & REGULATION",
    title: "Understanding the importance of proactive compliance",
    description: "How organized processes help businesses stay prepared.",
    image: "/illustrations/insight-compliance.png",
  },
  {
    category: "SUSTAINABILITY",
    title: "Building environmental responsibility into business strategy",
    description:
      "The role of environmental thinking in modern business planning.",
    image: "/illustrations/insight-sustainability.png",
  },
]
const testimonials = [
  {
    quote:
      "Aeon gave our team a clear path through a complicated setup. Every next step was explained in plain language.",
    name: "Maya Rao",
    role: "Founder, Northstar Studio",
    initials: "MR",
  },
  {
    quote:
      "The experience felt organized from our first conversation. We always knew what information was needed and why.",
    name: "Arjun Mehta",
    role: "Director, Meridian Works",
    initials: "AM",
  },
  {
    quote:
      "A thoughtful partner for the parts of business that usually slow you down. The guidance helped us move decisively.",
    name: "Leena Shah",
    role: "COO, Fieldhouse Labs",
    initials: "LS",
  },
]
const industries = [
  { label: "Technology", icon: "laptop" },
  { label: "Manufacturing", icon: "factory" },
  { label: "Retail", icon: "store" },
  { label: "Healthcare", icon: "health" },
  { label: "Professional Services", icon: "briefcase" },
  { label: "Consumer Brands", icon: "bag" },
]
const processSteps: [string, string, string, string[]][] = [
  ["01", "Discover & Connect", "Explore services and connect with our experts.", ["Browse service categories", "Submit an online enquiry", "Schedule a consultation"]],
  ["02", "Assess & Analyse", "Understand the requirement and identify the right solution.", ["Requirement assessment", "Legal and financial review", "Risk and compliance assessment"]],
  ["03", "Propose & Engage", "A structured and transparent service engagement.", ["Scope of work and action plan", "Professional fee proposal"]],
  ["04", "Execute & Implement", "Professional execution of the agreed assignment.", ["Documentation and drafting", "Regulatory filings and registrations", "Advisory and implementation"]],
  ["05", "Track & Monitor", "Stay informed at every stage of delivery.", ["Transparent progress update", "Important deadlines and reminders"]],
  ["06", "Deliver & Complete", "Secure delivery of completed work and documents.", ["Final drafts and documents", "Assignment closure and feedback"]],
  ["07", "Support & Grow", "A long-term relationship with continuous support.", ["Annual compliance management", "Ongoing legal and financial advice", "Business expansion and strategic support"]],
]
const featureIcons = ["bolt", "chip", "approved", "expert", "network"]
const featureTones = [
  {
    card: "border-line bg-white",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-brand/[.07]",
    text: "text-mute",
  },
  {
    card: "border-brand bg-brand text-white",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-white/10",
    text: "text-white/75",
  },
  {
    card: "border-line bg-[#dcebff]",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-brand/10",
    text: "text-mute",
  },
  {
    card: "border-sun bg-sun",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-ink/10",
    text: "text-ink/70",
  },
  {
    card: "border-ink bg-ink text-white",
    icon: "bg-white shadow-[0_8px_20px_rgba(11,27,77,.16)]",
    number: "text-white/10",
    text: "text-white/65",
  },
]
const categoryIcons = ["company", "rocket", "briefcase", "government", "accountant", "bank", "tax", "network"]
const processIcons = ["target", "checklist", "form", "workflow", "steps", "approved", "network"]
const features = [
  ["Professional Excellence", "Multidisciplinary expertise from teams with long corporate and practice experience."],
  ["Personalised Attention", "Advice shaped around your business realities, stage and goals."],
  ["Proactive Support", "We flag what is coming up so nothing catches you by surprise."],
  ["Relevant, Result-Oriented Solutions", "Practical answers that lead to clear decisions and outcomes."],
  ["A Partner in Your Progress", "From setting up to growing, we work with you at every stage of the journey."],
]

const circlePath =
  "M 1090 110 C 1190 330, 950 565, 560 565 C 190 565, 25 430, 45 290 C 65 130, 320 35, 620 35 C 920 35, 1150 150, 1135 300"

const floatCard =
  "absolute animate-float motion-reduce:animate-none flex items-center gap-2.5 rounded-lg border border-[rgba(220,229,245,.9)] bg-white/90 px-[15px] py-[13px] shadow-[0_15px_35px_rgba(11,27,77,.14)] backdrop-blur-[12px] max-[560px]:p-[9px]"
const scrollbarThin =
  "[scrollbar-width:thin] [scrollbar-color:rgba(2,72,169,.5)_transparent]"
const index = "text-[13px] font-black text-brand"

export default function Page() {
  const menuLinks = useMenuLinks()
  const router = useRouter()
  const cardHref = (title: string) => menuLinks.service(cardTarget[title] ?? title)
  const reduceMotion = useReducedMotion()
  const [query, setQuery] = useState("")
  const [showAllQuick, setShowAllQuick] = useState(false)
  const [activeCategory, setActiveCategory] = useState(categories[0])
  const [testimonial, setTestimonial] = useState(0)
  const [testimonialPaused, setTestimonialPaused] = useState(false)
  const goToTestimonial = (index: number) =>
    setTestimonial((index + testimonials.length) % testimonials.length)
  const [videoOpen, setVideoOpen] = useState(false)
  const [notice, setNotice] = useState("")
  const [searchFocused, setSearchFocused] = useState(false)
  const [typedPlaceholder, setTypedPlaceholder] = useState("")
  const [results, setResults] = useState<
    { slug: string; title: string; category: string }[]
  >([])
  const [searching, setSearching] = useState(false)
  const term = query.trim()
  // Debounced live search against the real service pages in the database.
  useEffect(() => {
    if (term.length < 2) {
      setResults([])
      setSearching(false)
      return
    }
    setSearching(true)
    const ctrl = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/services/search?q=${encodeURIComponent(term)}`, {
          signal: ctrl.signal,
        })
        const data = await res.json()
        setResults(data.results ?? [])
        setSearching(false)
      } catch (e) {
        if ((e as Error).name !== "AbortError") setSearching(false)
      }
    }, 300)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [term])
  const currentTestimonial = testimonials[testimonial]
  const explorerRef = useRef<HTMLElement>(null)
  const testimonialRef = useRef<HTMLElement>(null)
  const [explorerVisible, setExplorerVisible] = useState(false)
  const [explorerPaused, setExplorerPaused] = useState(false)
  const explorerTabsRef = useRef<HTMLDivElement>(null)
  const [testimonialVisible, setTestimonialVisible] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setVideoOpen(false)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const visible = entry.isIntersecting
          if (entry.target === explorerRef.current) setExplorerVisible(visible)
          if (entry.target === testimonialRef.current)
            setTestimonialVisible(visible)
        })
      },
      { threshold: 0.2 },
    )
    if (explorerRef.current) observer.observe(explorerRef.current)
    if (testimonialRef.current) observer.observe(testimonialRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedPlaceholder(" a service...")
      return
    }
    if (searchFocused || query) return
    const phrases = quickServices.slice(0, QUICK_FIRST).map(([label]) => label)
    let phrase = 0
    let chars = 0
    let deleting = false
    let timer: number
    const tick = () => {
      const full = " " + phrases[phrase]
      chars += deleting ? -1 : 1
      setTypedPlaceholder(full.slice(0, chars))
      let delay = deleting ? 32 : 75
      if (!deleting && chars === full.length) {
        deleting = true
        delay = 1500
      } else if (deleting && chars === 0) {
        deleting = false
        phrase = (phrase + 1) % phrases.length
        delay = 350
      }
      timer = window.setTimeout(tick, delay)
    }
    timer = window.setTimeout(tick, 400)
    return () => window.clearTimeout(timer)
  }, [searchFocused, query])

  useEffect(() => {
    const strip = explorerTabsRef.current
    if (!strip || strip.scrollWidth <= strip.clientWidth) return
    const tab = strip.children[categories.indexOf(activeCategory)] as
      HTMLElement | undefined
    if (!tab) return
    strip.scrollTo({
      left: tab.offsetLeft - (strip.clientWidth - tab.clientWidth) / 2,
      behavior: "smooth",
    })
  }, [activeCategory])

  useEffect(() => {
    document.body.style.overflow = videoOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [videoOpen])

  return (
    <main id="top" className="overflow-x-clip">
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#9fc8fb_0%,#d3e6fd_42%,#f6efe0_100%)] flex min-h-[100svh] flex-col pt-[108px] pb-24 min-[1025px]:pt-[148px] max-[900px]:min-h-0 max-[900px]:pt-[96px] max-[900px]:pb-16 max-[560px]:pt-[88px] max-[560px]:pb-14">
        {/* sunrise glow and soft clouds, like the brand artwork */}
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 size-[520px] rounded-full bg-sun/45 blur-[120px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-[8%] size-[460px] rounded-full bg-white/70 blur-[110px]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.55)_1px,transparent_1.5px)] [background-size:26px_26px] [mask-image:linear-gradient(100deg,transparent,black_60%,transparent)] opacity-60" />
        <HeroLoop />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(214,232,254,.92)_0%,rgba(214,232,254,.55)_34%,transparent_62%)] max-[900px]:hidden" />
        <div className={cn(wrap, "relative z-[1] my-auto")}>
          <div className="grid grid-cols-1">
            <div className="max-w-[660px] max-[900px]:mx-auto max-[900px]:text-center">
              {/* Client doc 30.11.2026: "Do not use bullet here, increase the font size make it a hero introductory line." */}
              <p className="mb-4 text-[clamp(16px,1.5vw,20px)] leading-snug font-extrabold tracking-[.08em] text-[#d94f00] uppercase max-[900px]:text-center max-[560px]:text-[15px] max-[560px]:tracking-[.05em]">
                Legal and Financial Services, Reimagined
              </p>
              <h1 className="text-[clamp(36px,3.7vw,58px)] leading-[1.05] font-black tracking-[-0.04em] text-brand max-[900px]:text-[clamp(40px,9vw,60px)] max-[560px]:text-[clamp(34px,10.5vw,48px)]">
                Offload the Process.
                <br />
                <span className="text-sun">Own the Progress.</span>

              </h1>
              {/* Client doc 30.11.2026: no highlight/bullet, bigger, a hero introductory line in two lines */}
              <p className="mt-6 max-w-[600px] text-[clamp(19px,1.6vw,23px)] leading-[1.45] font-bold text-brand max-[900px]:mx-auto max-[560px]:text-[18px]">
                Aeon, your trusted partner for Legal and Financial services
              </p>
              <p className="mt-2 max-w-[580px] text-[clamp(16px,1.25vw,18px)] leading-[1.65] text-ink/80 max-[900px]:mx-auto max-[900px]:rounded-lg max-[900px]:bg-white/80 max-[900px]:px-3 max-[900px]:py-2 max-[900px]:text-ink max-[900px]:backdrop-blur-sm max-[560px]:text-[15.5px]">
                We absorb your day-to day procedural stress and make you free to focus on strategic growth and long term sustainability.
              </p>
              <div className="mt-7 flex flex-wrap gap-3 max-[900px]:justify-center max-[560px]:grid max-[560px]:grid-cols-1">
                <Link className={btnBlue} href={GET_IN_TOUCH}>
                  Get in Touch <ArrowRight size={16} />
                </Link>
                <Link className={cn(btn, "border border-ink/20 bg-white/70 text-ink hover:bg-white")} href="#services">
                  Explore services
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* "Find your next step": centred search with popular services and an expert prompt */}
      <section className={cn("relative overflow-hidden bg-[linear-gradient(180deg,#eaf3ff,#f6faff)]", "py-10 max-[560px]:py-8")}>
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#0248A9,#00b4ff,#FD6902)]" />
        <span aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-brand/10 blur-3xl" />
        <SectionShapes variant="b" />
        <span aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full bg-sun/15 blur-3xl" />
        <div className={cn(wrap, "relative grid grid-cols-2 items-center gap-x-10 gap-y-10 max-[1024px]:gap-x-8 max-[900px]:grid-cols-1")}>
         <div className="min-w-0">
          <Eyebrow className="mb-2.5">FIND YOUR NEXT STEP</Eyebrow>
          <h2 className={cn("text-brand", h2Class)}>
            What can we <span className="text-sun">help you with?</span>
          </h2>
          <p className="mt-3 max-w-[520px] text-[15.5px] leading-relaxed text-ink/70">
            Search for a service, pick a popular one, or simply tell us what you need and an expert will guide you.
          </p>

          {/* search */}
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              if (results[0]) router.push(`/services/${results[0].slug}`)
              else if (term.length >= 2) setNotice(searching ? "Searching…" : "No page found for that search. Please ask an expert.")
              else setNotice("Type at least 2 letters to search.")
            }}
            className="relative mt-7 flex items-center gap-2 rounded-2xl border border-line bg-white p-2 text-left shadow-[0_18px_44px_rgba(11,27,77,.10)] transition focus-within:border-brand focus-within:shadow-[0_0_0_5px_rgba(2,72,169,.12),0_18px_44px_rgba(11,27,77,.10)] max-[560px]:rounded-xl"
          >
            <span className="ml-1 grid size-11 shrink-0 place-items-center rounded-xl bg-[#eaf3ff] text-brand max-[560px]:size-10">
              <Search size={20} />
            </span>
            <div className="relative h-12 min-w-0 flex-1">
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setNotice("") }}
                onKeyDown={(e) => e.key === "Escape" && setQuery("")}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                aria-label="Search services"
                className="h-full w-full bg-transparent text-[16px] text-ink outline-0"
              />
              {!query && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center gap-1 overflow-hidden text-[16px] whitespace-nowrap text-mute/80 max-[560px]:text-[15px]">
                  {searchFocused ? (
                    <span className="truncate text-mute/60">Type a service, e.g. GST, trademark…</span>
                  ) : (
                    <>
                      Search
                      <b className="truncate font-semibold text-brand">{typedPlaceholder}</b>
                      <i className="h-[18px] w-0.5 shrink-0 animate-blink bg-brand not-italic" />
                    </>
                  )}
                </span>
              )}
            </div>
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="grid size-7 shrink-0 place-items-center rounded-full bg-line text-mute hover:text-ink">
                <X size={14} />
              </button>
            )}
            <button type="submit" aria-label="Find a service" className={cn(btnBlue, "h-12 shrink-0 rounded-xl px-6 text-[14px] max-[560px]:size-12 max-[560px]:px-0")}>
              <span className="max-[560px]:hidden">Find a service</span> <ArrowRight size={17} />
            </button>
          </form>

          {notice && (
            <p className="mt-3 text-[13.5px] font-bold text-brand" role="status">{notice}</p>
          )}

          {/* popular / matching services */}
          <p className="mt-8 mb-3 text-[12px] font-black tracking-[.18em] text-brand/80">
            {term.length >= 2 ? "MATCHING SERVICES" : "POPULAR SERVICES"}
          </p>
          <div className="flex flex-wrap justify-start gap-2.5">
            {(term.length >= 2
              ? results.map((r) => ({ label: r.title, href: `/services/${r.slug}`, hint: r.category }))
              : (showAllQuick ? quickServices : quickServices.slice(0, QUICK_FIRST)).map(([label, page]) => ({
                  label,
                  href: page ? menuLinks.service(page) : "/#outsourcing",
                  hint: "",
                }))
            ).map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                title={item.hint || undefined}
                className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-white py-2 pr-3 pl-4 text-[14px] font-semibold text-ink max-[560px]:py-1.5 max-[560px]:pl-3 max-[560px]:text-[13px] shadow-[0_4px_12px_rgba(11,27,77,.04)] transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand hover:shadow-[0_10px_22px_rgba(2,72,169,.12)] motion-reduce:transition-none"
              >
                {item.label}
                <span className="grid size-6 place-items-center rounded-full bg-[#eaf3ff] text-brand transition group-hover:bg-brand group-hover:text-white">
                  <ArrowUpRight size={13} />
                </span>
              </Link>
            ))}
            {term.length < 2 && (
              <button
                type="button"
                onClick={() => setShowAllQuick((v) => !v)}
                aria-expanded={showAllQuick}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-[14px] font-bold whitespace-nowrap text-white transition hover:-translate-y-0.5 hover:bg-[#01398a] motion-reduce:transition-none"
              >
                {showAllQuick ? "Show less" : `+${quickServices.length - QUICK_FIRST} more`}
              </button>
            )}
            {term.length >= 2 && searching && results.length === 0 && (
              <span className="py-2 text-[14px] text-mute">Searching…</span>
            )}
            {term.length >= 2 && !searching && results.length === 0 && (
              <span className="py-2 text-[14px] text-mute">
                No matching page yet. Try another word or{" "}
                <Link href={GET_IN_TOUCH} className="font-bold text-brand hover:underline">ask an expert</Link>.
              </span>
            )}
          </div>

         </div>

          {/* ask an expert: a short form */}
          <aside className="relative min-w-0 overflow-hidden rounded-3xl bg-white p-6 shadow-[0_24px_60px_rgba(11,27,77,.12)] ring-1 ring-line max-[560px]:p-5">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#0248A9,#FD6902)]" />
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#ff9a52,#FD6902)] text-white shadow-[0_6px_14px_rgba(253,105,2,.35)]">
                <Sparkles size={18} />
              </span>
              <span>
                <b className="block text-[18px] leading-tight text-brand">Not sure where to start?</b>
                <span className="text-[13.5px] text-mute">Tell us what you need. An expert replies within 24 hours.</span>
              </span>
            </div>
            <LeadForm
              className="mt-4"
              columns={2}
              kind="contact"
              formName="Home page: What can we help you with"
              marketing
              fields={[
                { name: "name", label: "Full name", required: true, autoComplete: "name", placeholder: "Your name" },
                { name: "email", label: "Email ID", type: "email", required: true, autoComplete: "email", placeholder: "you@example.com" },
                { name: "phone", label: "Mobile number", type: "tel", required: true, autoComplete: "tel", placeholder: "10-digit mobile number" },
                { name: "service", label: "Service you need", type: "select", options: [...quickServices.map(([l]) => l), "Something else"], placeholder: "Select a service" },
                { name: "message", label: "How can we help you?", type: "textarea", rows: 2, placeholder: "Tell us about your requirement" },
              ]}
              submitLabel="Talk to an expert"
              successTitle="Thanks, we got your request"
              successText="An expert will get back to you within 24 hours. We have also emailed you a confirmation."
            />
          </aside>
        </div>
      </section>

      <section
        id="about"
        className={cn(
          wrap,
          "grid grid-cols-[1fr_1.05fr] items-start gap-x-[72px] gap-y-10 max-[1024px]:gap-x-12 max-[900px]:grid-cols-1",
          sectionY,
        )}
      >
        {/* the wrapper is only as tall as the text beside it, so the sticky image stops before the next row */}
        <div className="min-[901px]:self-stretch">
        <div className="relative mx-auto min-h-[600px] w-full max-w-[600px] min-[901px]:sticky min-[901px]:top-28 max-[900px]:min-h-[480px] max-[560px]:min-h-[380px]">
          <div aria-hidden="true" className="absolute -top-5 -left-5 size-44 bg-[radial-gradient(circle,rgba(2,72,169,.45)_1.6px,transparent_2.2px)] [background-size:16px_16px] max-[560px]:size-28" />
          <div aria-hidden="true" className="absolute -bottom-6 left-6 size-40 rounded-full border border-brand/25 max-[560px]:size-24" />
          <div className="absolute inset-0 overflow-hidden rounded-xl shadow-[0_30px_70px_rgba(11,27,77,.18)]">
            <Image
              src="/photos/office-1.jpg"
              alt="A bright Aeon advisory office with reports on the desk"
              className="size-full object-cover object-center"
              width={1400}
              height={933}
              sizes="(max-width: 900px) 100vw, 640px"
            />
          </div>
          <div className="absolute bottom-24 -left-3 hidden items-center gap-2.5 rounded-lg border border-line bg-white/95 px-3.5 py-3 shadow-[0_18px_36px_rgba(11,27,77,.14)] backdrop-blur min-[561px]:flex">
            <span className="grid size-8 place-items-center rounded-full bg-brand text-white">
              <Check size={16} />
            </span>
            <span className="text-xs leading-tight font-bold">
              Structured process
              <small className="block text-[11px] font-medium text-mute">
                Clear next steps
              </small>
            </span>
          </div>
        </div>
        </div>

        <div>
          {/* Wording and colours exactly as laid out in the client doc (30.11.2026) */}
          <Eyebrow>ABOUT AEON CORPORATE</Eyebrow>
          <p className="text-[17px] leading-snug font-semibold text-ink/80">
            Everything your business needs, all under One Roof.
          </p>
          <h2 className={cn("mt-3 text-brand max-w-[560px]", h2Class)}>
            Proactive <span className="text-sun">Advisory</span>
            <br />
            <span className="pl-[1.2em] max-[560px]:pl-0">
              Dedicated <span className="text-sun">Handholding</span>
            </span>
          </h2>
          <p className="mt-5 text-[19px] leading-snug font-extrabold text-brand max-[560px]:text-[17px]">
            We support, <span className="text-sun">as a Value Integrator</span>.
          </p>
          <p className="mt-1.5 text-[19px] leading-snug font-extrabold text-brand max-[560px]:text-[17px]">
            For <span className="rounded bg-sun/15 px-1">Future-thinkers</span> who are in for the long game,{" "}
            <span className="text-sun">not just for now.</span>
          </p>
          <div className="mt-5 grid max-w-[560px] gap-3 text-[15px] leading-[1.75] text-mute">
            <p>
              Aeon Corporate is a tech-enabled Corporate and Business Advisory platform. We provide Proactive
              advisory and dedicated handholding, as a <b className="font-bold text-sun">Value Integrator</b>, for
              Future-thinkers who are in for the long game, <b className="font-bold text-sun">not just for now.</b>
            </p>
            <p>
              We offer curated corporate and business advisory services and solutions that are tailored to meet
              the unique needs of each client across various industries and sector. We guide and handhold our
              clients by assisting with corporate consultancy on various day-to-day or complex issues, regulatory
              compliance, business registrations/approvals, outsourcing, fundraising and capital structuring
              support and more.
            </p>
            <p>We deliver effective solutions that are aligned with your strategic and long-term goals.</p>
          </div>

          <div className="mt-7 grid gap-3">
            {[
              [
                "target",
                "Business-Focused Solutions",
                "Guidance shaped around your stage, industry, and goals.",
              ],
              [
                "expert",
                "Expert-Led Guidance",
                "Experienced professionals who explain every requirement clearly.",
              ],
              [
                "steps",
                "Simplified Processes",
                "Organized documentation and clear next steps, start to finish.",
              ],
            ].map(([Icon, title, description]) => {
              return (
                <div
                  key={title as string}
                  className="flex items-center gap-4 rounded-lg border border-line bg-white p-4"
                >
                  <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-[#eaf3ff]">
                    <ColorIcon name={Icon as string} size={44} />
                  </span>
                  <div className="min-w-0">
                    <b className="block text-[15px]">{title as string}</b>
                    <p className="mt-0.5 text-[13px] leading-snug text-mute">
                      {description as string}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link className={btnBlue} href="#services">
              Explore our services <ArrowRight size={16} />
            </Link>
            <Link
              href={GET_IN_TOUCH}
              className="inline-flex items-center gap-1.5 py-2 text-[14px] font-bold text-brand hover:underline"
            >
              Get in Touch <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* "All Services Under One Roof" (client doc 30.11.2026), coded so it stays sharp and responsive */}
        <ServicesRoof className="col-span-full" />
      </section>


      <Expertise />

      <section
        id="approach"
        className={cn("relative overflow-hidden bg-pale", sectionY)}
      >
      <div aria-hidden="true" className="absolute -top-10 -right-10 size-80 bg-[radial-gradient(circle,rgba(2,72,169,.3)_1.6px,transparent_2.2px)] [background-size:18px_18px] [mask-image:radial-gradient(circle,black,transparent_70%)]" />
        <div className={cn(wrap, "relative")}>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <SectionHeading
              eyebrow="OUR WORKING PROCESS"
              title="Your Journey, Clearly Mapped Out."
              description="Plan • Protect • Grow. A seamless journey from your first interaction to continuous business support."
            />
            <Link className={btnBlue} href={GET_IN_TOUCH}>
              Talk to us <ArrowRight size={16} />
            </Link>
          </div>

          <ProcessBoard
            steps={processSteps.map(([num, title, description, points], i) => ({
              num,
              title,
              description,
              points,
              icon: processIcons[i],
            }))}
          />
        </div>
      </section>

      <ServiceExplorer />

      <section className={cn("relative overflow-hidden bg-pale", sectionY)}>
      <SectionShapes variant="b" />
        <div className={cn(wrap, "relative grid grid-cols-[1.15fr_1fr] gap-5 max-[900px]:grid-cols-1")}>
          {/* TODO(client): colour scheme of this card to be discussed and settled with Ritesh. */}
          <article className="relative overflow-hidden rounded-lg bg-[linear-gradient(135deg,#0248A9,#1a5fd0)] p-9 text-white max-[560px]:p-6">
            <div aria-hidden="true" className="absolute -top-20 -right-20 size-64 rounded-full bg-white/10 blur-3xl" />
            <Eyebrow className="relative text-sun">FINANCE ADVISORY</Eyebrow>
            <h2 className={cn("relative max-w-[520px]", h2Class)}>
              <TwoTone text="Capital advisory, from mandate to closure" light />
            </h2>
            <p className="relative mt-4 max-w-[560px] text-[15px] leading-[1.75] font-semibold text-white/85">
              End-to-end capital advisory and transaction support for companies and MSME units with tailored financing strategies — from structuring the mandate to closing with the right lender, across banks, NBFCs and alternative credit.
            </p>
            <ul className="ae-list relative mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] font-semibold max-[560px]:grid-cols-1">
              {[
                ["Project Finance & Term Loan Structuring", "Project Finance & Term Loans Structuring"],
                ["Working Capital Solutions"],
                ["Co-lending Arrangements"],
                ["Asset Finance and Operational Lease"],
              ].map(([s, page]) => (
                <li key={s}>
                  <Link href={menuLinks.service(page ?? s)} className="hover:text-sun">{s}</Link>
                </li>
              ))}
            </ul>
          </article>
          <article id="outsourcing" className="relative scroll-mt-28 overflow-hidden rounded-lg border border-line bg-white p-9 max-[560px]:p-6">
            <Eyebrow>OUTSOURCING TO INDIA</Eyebrow>
            <h2 className={cn("text-brand", h2Class)}>
              Operating outside India? <span className="text-sun">Work with us.</span>
            </h2>
            <div className="mt-4 grid gap-3 text-[15px] leading-[1.75] text-mute">
              <p>
                Whether you are looking to outsource a specific project, delegate ongoing business functions or
                establish a long-term professional partnership in India, <b className="text-ink">Aeon Corporate</b> offers
                a seamless gateway to experienced professionals and integrated business solutions.
              </p>
              <p>
                Share your contact details and a brief outline of your requirements, our team will promptly connect
                with you to explore an engagement tailored to your business objectives.
              </p>
              <p>
                Even if you are at an exploratory stage, evaluating the merits of outsourcing to India or considering
                a transition from your existing service providers, we welcome an initial, no-obligation conversation.
                Our team will help you navigate your options with clarity, confidence and informed professional
                guidance.
              </p>
              <p className="font-bold text-ink">Your business priorities. Our expertise. A partnership without borders.</p>
            </div>
            <Link className={cn(btnBlue, "mt-7")} href={GET_IN_TOUCH}>
              Share your requirement <ArrowRight size={16} />
            </Link>
          </article>
        </div>
      </section>

      {/* Client doc 30.11.2026: "The Aeon Difference" back on Home, then "Online Ease, Local Reach" */}
      <AeonDifference />

      <OnlineEase />

      <section className="relative overflow-hidden border-y border-line bg-[linear-gradient(180deg,#f2f8ff,#ffffff_55%,#f2f8ff)] py-16 max-[560px]:py-12">
      <SectionShapes variant="a" />
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,#0248A9,transparent)] opacity-40"
        />
        <div className={cn(wrap, "relative text-center")}>
          <Eyebrow className="mb-3 justify-center">
            BUILT FOR AMBITIOUS TEAMS
          </Eyebrow>
          <h2 className="text-brand mx-auto max-w-[620px] text-[clamp(24px,3vw,34px)] leading-[1.15] font-extrabold tracking-[-0.03em]">
            Support for businesses across a{" "}
            <span className="text-sun">
              range of industries
            </span>
            .
          </h2>
        </div>

        <div className="group/marquee mt-10 grid gap-4 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)] max-[560px]:mt-8 max-[560px]:gap-3">
          {[false, true].map((reverse) => (
            <div key={String(reverse)} className="overflow-hidden">
              <div
                className={cn(
                  "flex w-max gap-4 pr-4 group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none max-[560px]:gap-3 max-[560px]:pr-3",
                  reverse ? "animate-marquee-reverse" : "animate-marquee",
                )}
              >
                {[0, 1].flatMap((copy) =>
                  (reverse ? [...industries].reverse() : industries).map(
                    ({ label, icon: IndustryIcon }) => (
                      <span
                        key={`${copy}-${label}`}
                        aria-hidden={copy === 1}
                        className="inline-flex shrink-0 items-center gap-3 rounded-full border border-line bg-white py-2.5 pr-6 pl-2.5 text-[15px] font-bold whitespace-nowrap text-ink shadow-[0_8px_20px_rgba(11,27,77,.05)] transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_12px_26px_rgba(2,72,169,.14)] max-[560px]:text-[13px]"
                      >
                        <span className="grid size-11 place-items-center rounded-full bg-[#eaf3ff] max-[560px]:size-9">
                          <ColorIcon name={IndustryIcon} size={34} />
                        </span>
                        {label}
                      </span>
                    ),
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        id="testimonials"
        ref={testimonialRef}
        className={cn(wrap, sectionY)}
      >
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <SectionHeading
            eyebrow="CLIENT EXPERIENCES"
            title="Trust Built Through Better Experiences."
            description="Sample reviews shown for presentation until verified customer feedback is supplied."
          />
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-[#f2f8ff] px-4 py-2 text-xs font-bold text-mute">
            Sample content for presentation
          </span>
        </div>

        <div
          className="mt-12 grid grid-cols-[1.25fr_0.75fr] gap-4 max-[900px]:grid-cols-1 max-[560px]:mt-8"
          onMouseEnter={() => setTestimonialPaused(true)}
          onMouseLeave={() => setTestimonialPaused(false)}
        >
          <article className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-xl bg-brand p-10 text-white max-[560px]:min-h-[340px] max-[560px]:rounded-lg max-[560px]:p-6">
            <div
              aria-hidden="true"
              className="absolute -bottom-10 -left-10 size-56 rounded-full bg-white/10 blur-2xl"
            />
            <div aria-hidden="true" className="absolute -top-20 -right-20 size-72 rounded-full border border-white/20" />
            <div aria-hidden="true" className="absolute -top-8 -right-8 size-44 rounded-full border border-white/20" />
            <div className="relative flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-lg bg-white/15">
                <Quote size={24} className="text-sun" />
              </span>
              <span className="flex gap-0.5 text-sun" aria-label="5 out of 5">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={16} fill="currentColor" />
                ))}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={testimonial}
                className="relative"
                initial={{ opacity: 0, x: 36, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -36, filter: "blur(4px)" }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="mt-8 mb-9 max-w-[620px] text-[clamp(20px,2.2vw,27px)] leading-[1.35] font-medium tracking-[-0.02em]">
                  “{currentTestimonial.quote}”
                </p>
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-sun text-[13px] font-black text-ink">
                    {currentTestimonial.initials}
                  </span>
                  <div>
                    <b className="block text-[15px]">
                      {currentTestimonial.name}
                    </b>
                    <small className="mt-0.5 block text-[13px] text-white/70">
                      {currentTestimonial.role}
                    </small>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="relative mt-8 flex items-center justify-between">
              <span className="text-[13px] font-semibold text-white/70">
                {String(testimonial + 1).padStart(2, "0")} /{" "}
                {String(testimonials.length).padStart(2, "0")}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => goToTestimonial(testimonial - 1)}
                  aria-label="Previous testimonial"
                  className="grid size-11 place-items-center rounded-full border border-white/30 transition hover:bg-white hover:text-brand"
                >
                  <ArrowRight size={18} className="rotate-180" />
                </button>
                <button
                  onClick={() => goToTestimonial(testimonial + 1)}
                  aria-label="Next testimonial"
                  className="grid size-11 place-items-center rounded-full bg-sun text-ink transition hover:bg-white"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </article>

          <div className="grid gap-3">
            {testimonials.map((item, i) => {
              const active = i === testimonial
              return (
                <button
                  key={item.name}
                  onClick={() => goToTestimonial(i)}
                  aria-label={`Show review from ${item.name}`}
                  aria-current={active}
                  className={cn(
                    "relative overflow-hidden rounded-lg border p-5 text-left transition duration-300 motion-reduce:transition-none",
                    active
                      ? "border-brand bg-white shadow-[0_18px_40px_rgba(2,72,169,.14)]"
                      : "border-line bg-white/60 hover:border-brand/40 hover:bg-white",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-full text-xs font-black transition-colors duration-300",
                        active
                          ? "bg-brand text-white"
                          : "bg-[#dcebff] text-brand",
                      )}
                    >
                      {item.initials}
                    </span>
                    <div className="min-w-0">
                      <b className="block text-[15px]">{item.name}</b>
                      <small className="block truncate text-[13px] text-mute">
                        {item.role}
                      </small>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 text-[13px] leading-[1.6] text-mute">
                    “{item.quote}”
                  </p>
                  {active && (
                    <span
                      key={`progress-${testimonial}`}
                      aria-hidden="true"
                      onAnimationEnd={() => goToTestimonial(testimonial + 1)}
                      style={{
                        animationPlayState:
                          testimonialPaused || !testimonialVisible
                            ? "paused"
                            : "running",
                      }}
                      className="absolute inset-x-0 bottom-0 h-1 origin-left animate-progress bg-[linear-gradient(90deg,#0248A9,#FD6902)] motion-reduce:animate-none"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </section>


      <section
        id="contact"
        className="relative overflow-hidden bg-[linear-gradient(135deg,#0248A9,#0a44b8)] py-14 text-white max-[560px]:py-10"
      >
      <div className="absolute inset-0 bg-[radial-gradient(circle,white_1px,transparent_1.5px)] [background-size:21px_21px] opacity-[.33] [mask-image:linear-gradient(90deg,transparent,black,transparent)]" />
        <div
          className={cn(
            wrap,
            "relative z-[1] flex items-center justify-between gap-[30px] max-[900px]:flex-col max-[900px]:items-start max-[560px]:gap-6",
          )}
        >
          <div>
            <Eyebrow className="text-sun">
              {/* TODO(client): final entity/brand name to be confirmed */}
              FREE FIRST CONSULTATION
            </Eyebrow>
            <h2 className="max-w-[700px] text-[clamp(38px,5vw,68px)] leading-[.96] font-bold tracking-[-0.04em] text-white max-[560px]:text-[44px]">
              <TwoTone text="One call. A clear plan for your next step." light />
            </h2>
            <p className="mt-[17px] text-[13px] text-white/[.72]">
              Share your requirement and an Aeon expert will call you back within
              24 hours with the scope, documents and timeline. No obligation.
            </p>
          </div>
          <div className="flex min-w-[205px] flex-col items-stretch gap-[9px] max-[900px]:w-full max-[900px]:flex-row max-[560px]:flex-col">
            <Link className={btnYellow} href={GET_IN_TOUCH}>
              Get in Touch <ArrowRight size={16} />
            </Link>
            <Link className={btnWhite} href="#services">
              Explore services
            </Link>
          </div>
        </div>
      </section>

      {videoOpen && (
        <div className={modalBackdrop} onClick={() => setVideoOpen(false)}>
          <div
            className={cn(modalCard, "text-center")}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className={modalClose}
              onClick={() => setVideoOpen(false)}
              aria-label="Close"
            >
              <X />
            </button>
            <div className="relative mx-auto mb-[25px] grid size-[68px] place-items-center rounded-full bg-white text-brand shadow-[0_0_0_11px_rgba(2,72,169,.12)]">
              <Play fill="currentColor" size={19} />
            </div>
            <Eyebrow className="justify-center">THE AEON APPROACH</Eyebrow>
            <h2 className={modalTitle}>
              Clarity in complexity, built into every step.
            </h2>
            <p className={modalText}>
              Our brand story is being prepared. In the meantime, speak with our
              team to see how a structured, business-focused process can help
              you move forward.
            </p>
            <Link
              className={btnBlue}
              href={GET_IN_TOUCH}
              onClick={() => setVideoOpen(false)}
            >
              Start a conversation <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}
    </main>
  )
}

const modalBackdrop =
  "fixed inset-0 z-[100] grid animate-modal-in place-items-center bg-ink/70 p-5 backdrop-blur-[8px]"
const modalCard =
  "relative w-[min(500px,100%)] animate-card-in rounded-lg bg-white p-[35px] shadow-[0_30px_90px_rgba(0,0,0,.3)]"
const modalClose =
  "absolute top-[13px] right-[13px] grid size-[31px] place-items-center rounded-full bg-[#f1f5ff]"
const modalTitle = "text-[32px] leading-none font-bold tracking-[-0.03em]"
const modalText = "mt-4 mb-6 text-[13px] leading-[1.7] text-mute"
