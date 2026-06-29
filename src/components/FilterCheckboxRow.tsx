'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

type FilterCheckboxRowProps = {
  id: string
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export function FilterCheckboxRow({ id, label, checked, onCheckedChange }: Readonly<FilterCheckboxRowProps>) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-secondary/50 transition-colors">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="rounded-[3px]"
      />
      <Label htmlFor={id} className="flex-1 text-sm font-normal text-foreground cursor-pointer select-none">
        {label}
      </Label>
    </div>
  )
}

export function filterOptionId(prefix: string, value: string): string {
  return `${prefix}-${value.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}`
}
