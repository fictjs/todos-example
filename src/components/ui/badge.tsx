import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '~/lib/cn'

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground hover:bg-primary/80',
        secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive: 'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80',
        outline: 'text-foreground',
        ghost: 'border-transparent hover:bg-accent hover:text-accent-foreground',
        link: 'border-transparent text-primary underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type BadgeProps = VariantProps<typeof badgeVariants> & (
  | (JSX.IntrinsicElements['span'] & { asChild?: false })
  | (Parameters<typeof Slot.Root>[0] & { asChild: true })
)

export function Badge(props: BadgeProps) {
  if (props.asChild) {
    const { asChild, class: className, variant = 'default', ...rest } = props
    const classValue = cn(badgeVariants({ variant }), className)
    return <Slot.Root class={classValue} data-slot='badge' data-variant={variant} {...rest} />
  }

  const { asChild, class: className, variant = 'default', ...rest } = props
  const classValue = cn(badgeVariants({ variant }), className)
  return <span class={classValue} data-slot='badge' data-variant={variant} {...rest} />
}

export { badgeVariants }
