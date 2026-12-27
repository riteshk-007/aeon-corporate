import nodemailer, { type Transporter } from "nodemailer"
import { keyFromUrl, storageConfigured } from "@/lib/storage"
import { LEGAL } from "@/lib/legal"

type Row = [label: string, value: string | null | undefined]

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

/**
 * Logo used in every email. A public image link (on our R2 bucket) shows in Gmail, Outlook and phones;
 * an inline attachment was hidden by many mail apps. EMAIL_LOGO_URL in .env can override it.
 */
const LOGO_URL =
  process.env.EMAIL_LOGO_URL ||
  "https://pub-67f953912205445f932ab892164f22e5.r2.dev/aeon-uploads/email/3a7129b2-497e-4023-8f4e-1f077e6d8cca.png"

const SITE = () => {
  const s = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "")
  return s.startsWith("https://") ? s : "https://aeon-corporate.vercel.app"
}

// One connection pool for the whole server process.
let transport: Transporter | null | undefined

function getTransport() {
  if (transport !== undefined) return transport
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD } = process.env
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) return (transport = null)
  const port = Number(process.env.SMTP_PORT) || 587
  transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  })
  return transport
}

const fromAddress = () => `Aeon Corporate <${process.env.FROM_EMAIL || process.env.SMTP_USER!}>`

// Fixed colours (never inherited) so the text stays readable in light and dark mail apps.
const C = {
  page: "#eef3fb",
  card: "#ffffff",
  ink: "#0b1b4d",
  mute: "#4a5a7a",
  line: "#d6e2f5",
  tint: "#f3f8ff",
  brand: "#0248A9",
  sun: "#FD6902",
  navy: "#0b1b4d",
}

type LayoutOpts = {
  /** small label above the title */
  kicker: string
  title: string
  /** paragraphs of plain text */
  paras: string[]
  rows?: [string, string][]
  note?: string
  cta?: { label: string; url: string }
  /** grey line under the card, e.g. why they got the email / unsubscribe */
  footer: string
  /** optional link shown in the footer (e.g. unsubscribe) */
  footerLink?: { label: string; url: string }
}

/** Exported for previews/tests only. */
export function layout(o: LayoutOpts) {
  const rows = (o.rows ?? [])
    .map(
      ([k, v], i) => `<tr>
<td class="k" width="34%" style="padding:11px 14px;${i ? `border-top:1px solid ${C.line};` : ""}background:${C.tint};color:${C.mute};font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;vertical-align:top">${esc(k)}</td>
<td class="v" style="padding:11px 14px;${i ? `border-top:1px solid ${C.line};` : ""}color:${C.ink};font-size:15px;line-height:1.55;vertical-align:top;white-space:pre-wrap;word-break:break-word">${esc(v)}</td>
</tr>`,
    )
    .join("")
  const site = SITE()
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<title>${esc(o.title)}</title>
<style>
@media (prefers-color-scheme: dark){
 .page{background:#0b1226 !important}
 .card{background:#121c3a !important}
 .head{background:#ffffff !important}
 .k{background:#1a2650 !important;color:#b9c6e6 !important;border-color:#2b3a6e !important}
 .v,.t,.p{color:#f1f5ff !important;border-color:#2b3a6e !important}
 .m{color:#b9c6e6 !important}
}
@media (max-width:620px){ .k,.v{display:block !important;width:auto !important} .pad{padding-left:20px !important;padding-right:20px !important} }
</style></head>
<body class="page" style="margin:0;padding:0;background:${C.page};font-family:Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="page" style="background:${C.page}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" class="card" style="width:100%;max-width:600px;background:${C.card};border-radius:16px;overflow:hidden;border:1px solid ${C.line}">
<tr><td class="head pad" style="background:#ffffff;padding:22px 28px">
<a href="${site}" style="text-decoration:none"><img src="${LOGO_URL}" alt="Aeon Corporate" width="170" style="display:block;width:170px;max-width:60%;height:auto;border:0"></a>
</td></tr>
<tr><td style="height:5px;line-height:5px;font-size:0;background:linear-gradient(90deg,${C.brand},#00b4ff,${C.sun});background-color:${C.brand}">&nbsp;</td></tr>
<tr><td class="pad" style="padding:28px 28px 6px">
<p style="margin:0 0 8px;color:${C.sun};font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase">${esc(o.kicker)}</p>
<h1 class="t" style="margin:0;color:${C.ink};font-size:23px;line-height:1.3">${esc(o.title)}</h1>
${o.paras.map((p) => `<p class="p" style="margin:12px 0 0;color:${C.ink};font-size:15px;line-height:1.65">${esc(p)}</p>`).join("")}
</td></tr>
${rows ? `<tr><td class="pad" style="padding:18px 28px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${C.line};border-radius:12px;overflow:hidden;border-collapse:separate">${rows}</table></td></tr>` : ""}
${o.note ? `<tr><td class="pad" style="padding:12px 28px 0"><p class="m" style="margin:0;padding:12px 14px;background:${C.tint};border-left:4px solid ${C.sun};border-radius:8px;color:${C.mute};font-size:13px;line-height:1.6">${esc(o.note)}</p></td></tr>` : ""}
<tr><td class="pad" style="padding:22px 28px 28px">
${o.cta ? `<a href="${esc(o.cta.url)}" style="display:inline-block;background:${C.brand};color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 24px;border-radius:10px">${esc(o.cta.label)} &rarr;</a>` : ""}
</td></tr>
<tr><td class="pad" style="background:${C.navy};padding:20px 28px;color:#c9d6f2;font-size:12.5px;line-height:1.7">
<b style="color:#ffffff;font-size:14px">Aeon Corporate</b><br>
Corporate and Business Advisors &middot; Delhi &middot; Mumbai &middot; Bangalore &middot; Raipur &middot; Dehradun &middot; Houston<br>
<a href="mailto:support@aeoncorporate.com" style="color:#ffb27a;text-decoration:none">support@aeoncorporate.com</a> &middot;
<a href="${site}" style="color:#ffb27a;text-decoration:none">${esc(site.replace(/^https?:\/\//, ""))}</a> &middot;
<a href="${site}/privacy-policy" style="color:#ffb27a;text-decoration:none">Privacy Policy</a>
</td></tr>
</table>
<p class="m" style="margin:14px 0 0;color:${C.mute};font-size:12px;line-height:1.6;max-width:600px">${esc(o.footer)}${
    o.footerLink ? ` <a href="${esc(o.footerLink.url)}" style="color:${C.brand}">${esc(o.footerLink.label)}</a>` : ""
  }</p>
</td></tr></table></body></html>`
}

/** Sends the team a notice about a new enquiry. Never throws: a mail problem must not lose the lead. */
export async function notifyAdmin(
  subject: string,
  intro: string,
  rows: Row[],
  replyTo?: string | null,
  attachmentUrl?: string | null,
  attachmentName?: string | null,
  sendTo?: string,
) {
  const to = sendTo || process.env.ADMIN_EMAIL
  const mailer = getTransport()
  if (!to || !mailer) return false
  const shown = rows.filter((r): r is [string, string] => !!r[1])

  const attachments: NonNullable<Parameters<Transporter["sendMail"]>[0]["attachments"]> = []
  // Only files we stored ourselves (R2) are attached, never an address typed by a visitor.
  let attached = false
  if (attachmentUrl && storageConfigured() && keyFromUrl(attachmentUrl)) {
    const ext = attachmentUrl.split(".").pop()?.toLowerCase() ?? "pdf"
    const safe = (attachmentName ?? "resume").replace(/[^\w. -]+/g, "").slice(0, 60) || "resume"
    attachments.push({ filename: /\.\w{2,4}$/.test(safe) ? safe : `${safe}.${ext}`, path: attachmentUrl })
    attached = true
  }

  const html = layout({
    kicker: "New on your website",
    title: subject,
    paras: [intro],
    rows: shown,
    note: attached ? "The uploaded file is attached to this email." : undefined,
    cta: { label: "Open in admin panel", url: `${SITE()}/admin/enquiries` },
    footer: "This message contains personal data shared with consent (DPDP Act). Keep it within the team, do not forward it, and use Reply to answer the sender directly.",
  })
  const text = `${subject}\n${intro}\n\n${shown.map(([k, v]) => `${k}: ${v}`).join("\n")}`
  try {
    const mail = { from: fromAddress(), to, replyTo: replyTo || undefined, subject, text, html }
    if (!attached) await mailer.sendMail(mail)
    else
      await mailer.sendMail({ ...mail, attachments }).catch((error) => {
        // The file could not be read: the team must still hear about it (the mail has the link to the file).
        console.error("[mail] sending without the attachment:", (error as Error).message)
        return mailer.sendMail({ ...mail, html: html.replace("The uploaded file is attached to this email.", "The uploaded file could not be attached. Open it from the admin panel.") })
      })
    return true
  } catch (error) {
    console.error("[mail] could not send admin notice:", (error as Error).message)
    return false
  }
}

export type AckKind = "contact" | "partner" | "career" | "newsletter"

/**
 * Confirmation to the person who filled a form (a service message they asked for, so no marketing).
 * Newsletter welcomes include the one-click unsubscribe link (DPDP: withdrawing consent must be easy).
 */
export async function sendAcknowledgement(kind: AckKind, to: string, name?: string | null, about?: string | null) {
  const mailer = getTransport()
  if (!mailer) return false
  const site = SITE()
  // Anyone can type any address into a form, so a link hidden in the name or subject must never be mailed on.
  const hasLink = /:\/\/|\bwww\.|[a-z0-9-]\.[a-z]{2,}/i
  if (name && hasLink.test(name)) name = null
  if (about && (about.length > 120 || hasLink.test(about))) about = null
  const hi = name ? `Hi ${name.split(" ")[0]},` : "Hello,"
  const t = {
    contact: {
      subject: "We have received your enquiry | Aeon Corporate",
      kicker: "Enquiry received",
      title: "Thank you for reaching out",
      paras: [
        hi,
        `We have received your enquiry${about ? ` about "${about}"` : ""}. An Aeon expert will review it and get back to you within 24 hours.`,
        "If it is urgent, you can call or WhatsApp us on +91 98931 54467.",
      ],
      cta: { label: "Explore our services", url: `${site}/#services` },
    },
    partner: {
      subject: "Thanks for your interest in partnering | Aeon Corporate",
      kicker: "Partnership request received",
      title: "Thank you for your interest",
      paras: [hi, "We have received your partnership request. Our team will review your details and get in touch with you shortly."],
      cta: { label: "Visit our website", url: site },
    },
    career: {
      subject: "Application received | Aeon Corporate",
      kicker: "Application received",
      title: "Thank you for applying",
      paras: [
        hi,
        `We have received your application${about ? ` for "${about}"` : ""}. Our HR team will review your profile and contact you if it matches the role.`,
      ],
      cta: { label: "See other openings", url: `${site}/career` },
    },
    newsletter: {
      subject: "Welcome to Aeon Express",
      kicker: "Aeon Express newsletter",
      title: "You're subscribed!",
      paras: [
        "Thank you for subscribing to Aeon Express, our complimentary newsletter.",
        "You will receive curated insights on the latest legal developments, regulatory changes, corporate updates and emerging business trends, straight to your inbox.",
        "Stay informed. Stay prepared. Stay ahead.",
      ],
      cta: { label: "Read Aeon Insights", url: `${site}/aeon-insights` },
    },
  }[kind]

  const html = layout({
    kicker: t.kicker,
    title: t.title,
    paras: t.paras,
    cta: t.cta,
    footer:
      kind === "newsletter"
        ? `You are receiving this because you subscribed on our website. Your data is handled as per our Privacy Policy. Questions: ${LEGAL.privacyEmail}.`
        : `You are receiving this because you contacted us on our website. We use your details only to respond to you, as per our Privacy Policy. To have your data deleted, email ${LEGAL.privacyEmail}.`,
    footerLink: kind === "newsletter" ? { label: "Unsubscribe", url: `${site}/newsletter/unsubscribe` } : undefined,
  })
  const text = `${t.title}\n\n${t.paras.join("\n\n")}\n\n${t.cta.label}: ${t.cta.url}${
    kind === "newsletter" ? `\n\nUnsubscribe: ${site}/newsletter/unsubscribe` : ""
  }`
  try {
    await mailer.sendMail({
      from: fromAddress(),
      to,
      replyTo: "support@aeoncorporate.com",
      subject: t.subject,
      text,
      html,
      ...(kind === "newsletter" ? { list: { unsubscribe: `${site}/newsletter/unsubscribe` } } : {}),
    })
    return true
  } catch (error) {
    console.error("[mail] could not send acknowledgement:", (error as Error).message)
    return false
  }
}
