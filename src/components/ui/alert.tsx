import type { JSX } from 'fict'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '~/lib/cn'

const alertVariants = cva('relative w-full rounded-lg border p-4 text-sm [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-2px]', {
  variants: {
    variant: {
      default: 'bg-background text-foreground',
      destructive: 'border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive',
      success: 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300 [&>svg]:text-emerald-600',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

type AlertProps = JSX.IntrinsicElements['div'] & VariantProps<typeof alertVariants>
type AlertTitleProps = JSX.IntrinsicElements['h5']
type AlertDescriptionProps = JSX.IntrinsicElements['div']

export function Alert(props: AlertProps) {
  const { class: className, variant, ...rest } = props
  return <div role='alert' class={cn(alertVariants({ variant }), className)} {...rest} />
}

export function AlertTitle(props: AlertTitleProps) {
  const { class: className, ...rest } = props
  return <h5 class={cn('mb-1 font-medium leading-none tracking-tight', className)} {...rest} />
}

export function AlertDescription(props: AlertDescriptionProps) {
  const { class: className, ...rest } = props
  return <div class={cn('text-sm [&_p]:leading-relaxed', className)} {...rest} />
}
