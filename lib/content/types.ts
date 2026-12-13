export type Block =
  | { t: "p"; text: string; lead?: string }
  | { t: "h2"; id: string; text: string }
  | { t: "list"; marker: string; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] }

export type LegalText = {
  preamble: Block[]
  sections: { id: string; title: string; blocks: Block[] }[]
}
