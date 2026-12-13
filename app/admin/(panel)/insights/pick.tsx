"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

/** shadcn Select with a plain list of options. */
export function Pick({
  id,
  value,
  onChange,
  options,
  label,
  className,
}: {
  id?: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  label: string
  className?: string
}) {
  return (
    <Select items={options} value={value} onValueChange={(v) => onChange(String(v))}>
      <SelectTrigger id={id} aria-label={label} className={cn("w-full bg-white data-[size=default]:h-9", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Value used by the Select for "no category". */
export const NONE = "__none"
export const categoryOptions = (names: string[], current = "") => [
  { value: NONE, label: "No category" },
  ...[...new Set([...names, ...(current ? [current] : [])])].map((n) => ({ value: n, label: n })),
]
