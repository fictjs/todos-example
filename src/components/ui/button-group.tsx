import type { JSX } from 'fict'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '~/lib/cn'

const buttonGroupVariants = cva('inline-flex', {
  variants: {
    orientation: {
      horizontal: 'flex-row',
      vertical: 'flex-col',
    },
    attached: {
      true: '[&>*]:rounded-none [&>*:first-child]:rounded-l-md [&>*:last-child]:rounded-r-md [&>*:not(:first-child)]:-ml-px',
      false: 'gap-2',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
    attached: true,
  },
})

type ButtonGroupProps = JSX.IntrinsicElements['div'] & VariantProps<typeof buttonGroupVariants>

export function ButtonGroup(props: ButtonGroupProps) {
  const { class: className, orientation, attached, ...rest } = props
  return <div role='group' class={cn(buttonGroupVariants({ orientation, attached }), className)} {...rest} />
}

export function ButtonGroupSeparator(props: JSX.IntrinsicElements['div']) {
  const { class: className, ...rest } = props
  return <div role='separator' class={cn('self-stretch bg-border data-[orientation=vertical]:w-px data-[orientation=horizontal]:h-px', className)} {...rest} />
}
