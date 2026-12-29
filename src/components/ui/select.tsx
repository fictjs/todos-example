import type { FictNode } from 'fict'
import { Select as SelectPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

export const Select = SelectPrimitive.Root

type GenericProps = {
  class?: string
  children?: FictNode
  [key: string]: unknown
}

export function SelectTrigger(props: GenericProps) {
  const { class: className, children, ...rest } = props
  return (
    <SelectPrimitive.Trigger
      class={cn(
        'flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...rest}
    >
      {children}
    </SelectPrimitive.Trigger>
  )
}

export function SelectValue(props: GenericProps) {
  const { class: className, ...rest } = props
  return <SelectPrimitive.Value class={cn('truncate', className)} {...rest} />
}

// Mount a nested portal after the parent dialog has hidden background content.
export function SelectContent(props: GenericProps & { open?: () => boolean; regionLabel?: string }) {
  const { class: className, children, open, regionLabel, ...rest } = props
  return (
    <>
      {(!open || open()) && (
        <SelectPrimitive.Portal>
          <div role={regionLabel ? 'region' : undefined} aria-label={regionLabel} class='contents'>
            <SelectPrimitive.Content
              class={cn('relative z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md', className)}
              {...rest}
            >
              <SelectPrimitive.Viewport class='p-1'>{children}</SelectPrimitive.Viewport>
            </SelectPrimitive.Content>
          </div>
        </SelectPrimitive.Portal>
      )}
    </>
  )
}

export function SelectGroup(props: GenericProps) {
  return <SelectPrimitive.Group {...props} />
}

export function SelectLabel(props: GenericProps) {
  const { class: className, ...rest } = props
  return <SelectPrimitive.Label class={cn('px-2 py-1.5 text-sm font-semibold', className)} {...rest} />
}

export function SelectSeparator(props: GenericProps) {
  const { class: className, ...rest } = props
  return <SelectPrimitive.Separator class={cn('-mx-1 my-1 h-px bg-muted', className)} {...rest} />
}

export function SelectItem(props: Parameters<typeof SelectPrimitive.Item>[0]) {
  const { class: className, children, ...rest } = props
  return (
    <SelectPrimitive.Item
      class={cn(
        'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground',
        className,
      )}
      {...rest}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator aria-hidden='true' class='absolute right-2'>✓</SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}
