import { Separator as SeparatorPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type SeparatorProps = Parameters<typeof SeparatorPrimitive.Root>[0] & { asChild?: boolean }

export function Separator(props: SeparatorProps) {
  const { class: classProp, className = classProp, orientation = 'horizontal', decorative = true, ...rest } = props
  const vertical = () => (typeof orientation === 'function' ? orientation() : orientation) === 'vertical'
  return (
    <SeparatorPrimitive.Root data-slot='separator'
      decorative={decorative}
      orientation={orientation}
      class={cn('shrink-0 bg-border', 'cn-separator', vertical() ? 'cn-separator-vertical h-full w-px' : 'cn-separator-horizontal h-px w-full', className)}
      {...rest}
    />
  )
}
