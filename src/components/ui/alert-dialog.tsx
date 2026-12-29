import type { FictNode } from 'fict'
import { AlertDialog as AlertDialogPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'
import { buttonVariants } from '~/components/ui/button'

export const AlertDialog = AlertDialogPrimitive.Root
export const AlertDialogPortal = AlertDialogPrimitive.Portal
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger

type GenericProps = {
  class?: string
  children?: FictNode
  [key: string]: unknown
}

type AlertDialogContentProps = GenericProps & {
  size?: 'default' | 'sm'
}

type AlertDialogActionProps = GenericProps & {
  variant?: 'default' | 'destructive'
}

export function AlertDialogOverlay(props: GenericProps) {
  const { class: className, ...rest } = props
  return <AlertDialogPrimitive.Overlay class={cn('fixed inset-0 z-50 bg-background/80 backdrop-blur-sm', className)} {...rest} />
}

export function AlertDialogContent(props: AlertDialogContentProps) {
  const { class: className, children, size = 'default', ...rest } = props
  return (
    <>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        class={cn(
          'fixed left-1/2 top-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg',
          size === 'sm' ? 'max-w-xs' : 'max-w-lg',
          className,
        )}
        {...rest}
      >
        {children}
      </AlertDialogPrimitive.Content>
    </>
  )
}

export function AlertDialogHeader(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div class={cn('flex flex-col space-y-2 text-center sm:text-left', className)} {...rest} />
}

export function AlertDialogFooter(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div class={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)} {...rest} />
}

export function AlertDialogTitle(props: GenericProps) {
  const { class: className, ...rest } = props
  return <AlertDialogPrimitive.Title class={cn('text-lg font-semibold', className)} {...rest} />
}

export function AlertDialogDescription(props: GenericProps) {
  const { class: className, ...rest } = props
  return <AlertDialogPrimitive.Description class={cn('text-sm text-muted-foreground', className)} {...rest} />
}

export function AlertDialogMedia(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div class={cn('mb-2 flex size-10 items-center justify-center rounded-full bg-muted [&_svg]:size-5', className)} {...rest} />
}

export function AlertDialogAction(props: AlertDialogActionProps) {
  const { class: className, variant = 'default', ...rest } = props
  return <AlertDialogPrimitive.Action class={cn(buttonVariants({ variant }), className)} {...rest} />
}

export function AlertDialogCancel(props: GenericProps) {
  const { class: className, ...rest } = props
  return <AlertDialogPrimitive.Cancel class={cn(buttonVariants({ variant: 'outline' }), className)} {...rest} />
}
