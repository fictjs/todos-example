import { Tooltip as TooltipPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

export const TooltipProvider = TooltipPrimitive.Provider
export const Tooltip = TooltipPrimitive.Root
export const TooltipPortal = TooltipPrimitive.Portal
export const TooltipTrigger = TooltipPrimitive.Trigger
export const TooltipTriggerEl = TooltipPrimitive.Trigger

type TooltipContentProps = Parameters<typeof TooltipPrimitive.Content>[0]

export function TooltipContent(props: TooltipContentProps) {
  const { class: className, sideOffset = 4, ...rest } = props
  return (
    <TooltipPrimitive.Content
      sideOffset={sideOffset}
      class={cn('z-50 overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground', className)}
      {...rest}
    />
  )
}
