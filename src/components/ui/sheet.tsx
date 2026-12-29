import type { FictNode } from 'fict'
import { Dialog as DialogPrimitive } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '~/lib/cn'

const sheetVariants = cva(
  'fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500',
  {
    variants: {
      side: {
        top: 'inset-x-0 top-0 border-b',
        bottom: 'inset-x-0 bottom-0 border-t',
        left: 'inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm',
        right: 'inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm',
      },
    },
    defaultVariants: {
      side: 'right',
    },
  },
)

export const Sheet = DialogPrimitive.Root
export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close

type GenericProps = {
  class?: string
  children?: FictNode
  [key: string]: unknown
}

type SheetContentProps = GenericProps & VariantProps<typeof sheetVariants>

export function SheetOverlay(props: GenericProps) {
  const { class: className, ...rest } = props
  return <DialogPrimitive.Overlay data-slot='sheet-overlay' class={cn('fixed inset-0 z-50 bg-black/80', className)} {...rest} />
}

export function SheetContent(props: SheetContentProps) {
  const { class: className, children, side, ...rest } = props
  return (
    <>
      <SheetOverlay />
      <DialogPrimitive.Content class={cn(sheetVariants({ side }), className)} {...rest}>
        {children}
      </DialogPrimitive.Content>
    </>
  )
}

export function SheetHeader(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div class={cn('flex flex-col space-y-2 text-center sm:text-left', className)} {...rest} />
}

export function SheetFooter(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div class={cn('mt-auto flex flex-col gap-2 sm:flex-row sm:justify-end', className)} {...rest} />
}

export function SheetTitle(props: GenericProps) {
  const { class: className, ...rest } = props
  return <DialogPrimitive.Title class={cn('text-lg font-semibold text-foreground', className)} {...rest} />
}

export function SheetDescription(props: GenericProps) {
  const { class: className, ...rest } = props
  return <DialogPrimitive.Description class={cn('text-sm text-muted-foreground', className)} {...rest} />
}
