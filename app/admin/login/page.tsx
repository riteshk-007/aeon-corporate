import { redirect } from "next/navigation"
import { Lock, ScrollText, ShieldCheck, UserCog } from "lucide-react"
import { getAuthUser } from "@/lib/auth/session"
import { Logo } from "@/components/site/ui"
import { LoginForm } from "./login-form"

export const metadata = { title: "Sign in" }

export default async function LoginPage() {
  const user = await getAuthUser()
  if (user) redirect("/admin")

  return (
    <main className="grid min-h-screen grid-cols-[1.05fr_0.95fr] bg-white max-[900px]:grid-cols-1">
      <section className="relative flex flex-col justify-between gap-10 overflow-hidden bg-[linear-gradient(150deg,#0b1b4d_0%,#0d2a6e_55%,#0248A9_100%)] p-12 text-white max-[1100px]:p-9 max-[900px]:hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.12)_1px,transparent_1.5px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_80%_70%_at_30%_60%,black,transparent)]" />
        <div aria-hidden="true" className="absolute -right-28 -bottom-28 size-[420px] rounded-full bg-sun/30 blur-[110px]" />
        <div aria-hidden="true" className="absolute -top-24 -left-24 size-80 rounded-full bg-[#1a6fe0]/40 blur-[100px]" />
        <span aria-hidden="true" className="absolute inset-y-0 right-0 w-1.5 bg-[linear-gradient(180deg,#0248A9,#00b4ff,#FD6902)]" />

        {/* Light logo straight on the dark navy corner (no card); the dark top-left keeps the blue "ae" visible */}
        <div className="relative w-fit [filter:drop-shadow(0_6px_18px_rgba(0,0,0,.35))]">
          <Logo light />
        </div>

        <div className="relative max-w-[480px]">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[12px] font-black tracking-[.18em] text-sun ring-1 ring-white/15">
            <ShieldCheck size={15} /> ADMIN PANEL
          </span>
          <h1 className="mt-5 text-[clamp(34px,3.4vw,46px)] leading-[1.06] font-extrabold tracking-[-0.035em]">
            Manage Aeon Corporate, <span className="text-sun">securely.</span>
          </h1>
          <ul className="mt-7 grid gap-3.5">
            {[
              [UserCog, "Role-based access", "Each person sees only the pages they are allowed to."],
              [ScrollText, "Full audit trail", "Every change and every record opened is logged."],
              [Lock, "Locked after 5 failed sign-ins", "The account pauses for 15 minutes to stop guessing."],
            ].map(([Icon, title, text]) => {
              const I = Icon as typeof Lock
              return (
                <li key={title as string} className="flex items-start gap-3.5 rounded-2xl bg-white/[.06] p-4 ring-1 ring-white/10 backdrop-blur">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,#ff9a52,#FD6902)] shadow-[0_8px_18px_rgba(253,105,2,.35)]">
                    <I size={19} />
                  </span>
                  <span>
                    <b className="block text-[15.5px]">{title as string}</b>
                    <span className="text-[13.5px] leading-snug text-white/75">{text as string}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        <p className="relative flex items-center gap-2 text-[12.5px] text-white/65">
          <Lock size={14} /> Authorised staff only. Activity on this panel is logged.
        </p>
      </section>

      <section className="grid place-items-center px-6 py-12">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 min-[901px]:hidden">
            <Logo />
          </div>
          <h2 className="text-[30px] font-extrabold tracking-[-0.03em]">
            Sign in
          </h2>
          <p className="mt-1.5 mb-7 text-[14px] text-mute">
            Use the email and password given to you by an administrator.
          </p>
          <LoginForm />
        </div>
      </section>
    </main>
  )
}
