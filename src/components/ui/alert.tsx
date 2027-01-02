import type { JSX } from 'fict'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '~/lib/cn'

const alertVariants = cva('group/alert relative w-full', {
  variants: {
    variant: {
      default: 'cn-alert-variant-default bg-background text-foreground',
      destructive: 'cn-alert-variant-destructive border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive',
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
  const { class: classProp, className = classProp, variant, ...rest } = props
  return <div role='alert' data-slot='alert' data-variant={variant ?? 'default'} class={cn(alertVariants({ variant }), 'cn-alert grid gap-1 rounded-lg border p-4 text-sm has-[[data-slot=alert-action]]:pe-16 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 [&>svg]:row-span-2', className)} {...rest} />
}

export function AlertTitle(props: AlertTitleProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <h5 data-slot='alert-title' class={cn('cn-alert-title font-medium leading-none tracking-tight group-has-[>svg]/alert:col-start-2', className)} {...rest} />
}

export function AlertDescription(props: AlertDescriptionProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='alert-description' class={cn('cn-alert-description text-sm group-has-[>svg]/alert:col-start-2 [&_p]:leading-relaxed', className)} {...rest} />
}

export function AlertAction(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='alert-action' class={cn('absolute end-3 top-3 flex items-center gap-2', 'cn-alert-action', className)} {...rest} />
}
