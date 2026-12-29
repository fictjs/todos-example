import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '~/lib/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline: 'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        xs: 'h-6 rounded-md px-2 text-xs',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
        'icon-xs': 'h-6 w-6 rounded-md',
        'icon-sm': 'h-8 w-8 rounded-md',
        'icon-lg': 'h-10 w-10 rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type ButtonProps = VariantProps<typeof buttonVariants> & (
  | (JSX.IntrinsicElements['button'] & { asChild?: false })
  | (Parameters<typeof Slot.Root>[0] & { asChild: true })
)

export function Button(props: ButtonProps) {
  if (props.asChild) {
    const { asChild, class: className, variant, size, ...rest } = props
    const classValue = cn(buttonVariants({ variant, size }), className)
    return <Slot.Root class={classValue} data-slot='button' data-variant={variant} data-size={size} {...rest} />
  }

  const { asChild, class: className, variant, size, ...rest } = props
  const classValue = cn(buttonVariants({ variant, size }), className)
  return <button class={classValue} data-slot='button' data-variant={variant} data-size={size} {...rest} />
}

export { buttonVariants }
