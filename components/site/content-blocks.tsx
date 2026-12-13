import type { Block } from "@/lib/content/types"

const LINKS = /(support@aeoncorporate\.com|www\.aeoncorporate\.com)/g

/** Turns the site's email and web address inside the client's text into links. */
function linked(text: string) {
  return text.split(LINKS).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part.includes("@") ? `mailto:${part}` : `https://${part}`}>
        {part}
      </a>
    ) : (
      part
    ),
  )
}

export function ContentBlocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    if (b.t === "h2")
      return (
        <h2 key={i} id={b.id} className="mt-6 scroll-mt-32 text-[clamp(21px,2.4vw,26px)] leading-[1.25] font-extrabold tracking-[-0.02em] text-brand">
          {b.text}
        </h2>
      )
    if (b.t === "p")
      return (
        <p key={i}>
          {b.lead && <strong className="text-ink">{b.lead} </strong>}
          {linked(b.text)}
        </p>
      )
    if (b.t === "list") {
      const List = b.marker === "letter" ? "ol" : "ul"
      return (
        <List key={i} className={b.marker === "letter" ? "grid list-[lower-alpha] gap-1.5 pl-6" : "grid list-disc gap-1.5 pl-6"}>
          {b.items.map((item) => (
            <li key={item}>{linked(item)}</li>
          ))}
        </List>
      )
    }
    return (
      <div key={i} className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[520px] border-collapse text-left text-[14px] leading-[1.7]">
          <thead className="bg-[#eaf3ff] text-brand">
            <tr>
              {b.head.map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-extrabold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {b.rows.map((row) => (
              <tr key={row[0]} className="border-t border-line align-top">
                {row.map((cell, c) =>
                  c === 0 ? (
                    <th key={c} scope="row" className="w-[30%] px-4 py-3 font-bold text-ink">{cell}</th>
                  ) : (
                    <td key={c} className="px-4 py-3">{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  })
}
