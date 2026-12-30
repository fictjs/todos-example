import { useTranslations } from '@fictjs/i18n'
import type { FictNode } from 'fict'
import { Dialog as DialogPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

export const Dialog = DialogPrimitive.Root
export const DialogPortal = DialogPrimitive.Portal
export const DialogTrigger = DialogPrimitive.Trigger

type GenericProps = {
  class?: string
  children?: FictNode
  [key: string]: unknown
}

export function DialogOverlay(props: GenericProps) {
  const { class: className, ...rest } = props
  return <DialogPrimitive.Overlay class={cn('fixed inset-0 z-50 bg-background/80 backdrop-blur-sm', className)} {...rest} />
}

export function DialogContent(props: GenericProps) {
  const t = useTranslations()
  const { class: className, children, ...rest } = props
  return (
    <>
      <DialogOverlay />
      <DialogPrimitive.Content
        class={cn(
          'fixed left-1/2 top-1/2 z-50 grid w-full max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg',
          className,
        )}
        {...rest}
      >
        {children}
        <DialogPrimitive.Close aria-label={t('close')} class='absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
          <span aria-hidden='true'>×</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </>
  )
}

export function DialogHeader(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div class={cn('flex flex-col space-y-1.5 text-center sm:text-left', className)} {...rest} />
}

export function DialogFooter(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div class={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)} {...rest} />
}

export function DialogTitle(props: GenericProps) {
  const { class: className, ...rest } = props
  return <DialogPrimitive.Title class={cn('text-lg font-semibold leading-none tracking-tight', className)} {...rest} />
}

export function DialogDescription(props: GenericProps) {
  const { class: className, ...rest } = props
  return <DialogPrimitive.Description class={cn('text-sm text-muted-foreground', className)} {...rest} />
}

export const DialogClose = DialogPrimitive.Close
