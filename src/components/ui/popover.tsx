import { Popover as PopoverPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverClose = PopoverPrimitive.Close
export const PopoverPortal = PopoverPrimitive.Portal

type PopoverContentProps = Parameters<typeof PopoverPrimitive.Content>[0]

export function PopoverContent(props: PopoverContentProps) {
  const { class: className, sideOffset = 4, ...rest } = props
  return (
    <PopoverPrimitive.Content
      sideOffset={sideOffset}
      class={cn('z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none', className)}
      {...rest}
    />
  )
}

export function PopoverHeader(props: PopoverContentProps) {
  const { class: className, ...rest } = props
  return <div class={cn('flex flex-col gap-1', className)} {...rest} />
}

export function PopoverTitle(props: PopoverContentProps) {
  const { class: className, ...rest } = props
  return <h2 class={cn('font-medium leading-none', className)} {...rest} />
}

export function PopoverDescription(props: PopoverContentProps) {
  const { class: className, ...rest } = props
  return <p class={cn('text-sm text-muted-foreground', className)} {...rest} />
}
