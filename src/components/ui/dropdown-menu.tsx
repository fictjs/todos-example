import type { FictNode, JSX } from 'fict'
import { DropdownMenu as DropdownMenuPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

export const DropdownMenu = DropdownMenuPrimitive.Root
export const DropdownMenuRadio = DropdownMenuPrimitive.RadioGroup
export const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup
export const DropdownMenuGroup = DropdownMenuPrimitive.Group
export const DropdownMenuPortal = DropdownMenuPrimitive.Portal
export const DropdownMenuSub = DropdownMenuPrimitive.Sub

type GenericProps = {
  class?: string
  inset?: boolean
  children?: FictNode
  [key: string]: unknown
}

export function DropdownMenuTrigger(props: GenericProps) {
  return <DropdownMenuPrimitive.Trigger {...props} />
}

export function DropdownMenuContent(props: GenericProps) {
  const { class: className, ...rest } = props
  return (
    <DropdownMenuPrimitive.Content
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md', className)}
      {...rest}
    />
  )
}

export function DropdownMenuItem(props: GenericProps) {
  const { class: className, inset, ...rest } = props
  return (
    <DropdownMenuPrimitive.Item
      class={cn('relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground', inset && 'pl-8', className)}
      {...rest}
    />
  )
}

export function DropdownMenuCheckboxItem(props: Parameters<typeof DropdownMenuPrimitive.CheckboxItem>[0]) {
  const { class: className, children, ...rest } = props
  return (
    <DropdownMenuPrimitive.CheckboxItem
      class={cn('relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground', className)}
      {...rest}
    >
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

export function DropdownMenuRadioItem(props: Parameters<typeof DropdownMenuPrimitive.RadioItem>[0] & { inset?: boolean }) {
  const { class: className, children, ...rest } = props
  return (
    <DropdownMenuPrimitive.RadioItem
      class={cn('relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground', className)}
      {...rest}
    >
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

export function DropdownMenuLabel(props: GenericProps) {
  const { class: className, inset, ...rest } = props
  return <DropdownMenuPrimitive.Label class={cn('px-2 py-1.5 text-sm font-semibold', inset && 'pl-8', className)} {...rest} />
}

export function DropdownMenuSeparator(props: GenericProps) {
  const { class: className, ...rest } = props
  return <DropdownMenuPrimitive.Separator class={cn('-mx-1 my-1 h-px bg-muted', className)} {...rest} />
}

export function DropdownMenuShortcut(props: JSX.IntrinsicElements['span']) {
  const { class: className, ...rest } = props
  return <span class={cn('ml-auto text-xs tracking-widest text-muted-foreground', className)} {...rest} />
}

export function DropdownMenuSubTrigger(props: GenericProps) {
  const { class: className, inset, ...rest } = props
  return (
    <DropdownMenuPrimitive.SubTrigger
      class={cn('flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent data-[state=open]:bg-accent', inset && 'pl-8', className)}
      {...rest}
    />
  )
}

export function DropdownMenuSubContent(props: GenericProps) {
  const { class: className, ...rest } = props
  return (
    <DropdownMenuPrimitive.SubContent
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg', className)}
      {...rest}
    />
  )
}
