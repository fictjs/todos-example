import { Separator as SeparatorPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type SeparatorRootProps = Parameters<typeof SeparatorPrimitive.Root>[0]

type SeparatorProps = {
  class?: string
  orientation?: SeparatorRootProps['orientation']
  decorative?: SeparatorRootProps['decorative']
  [key: string]: unknown
}

export function Separator(props: SeparatorProps) {
  const { class: className, orientation = 'horizontal', decorative = true, ...rest } = props
  const vertical = () => (typeof orientation === 'function' ? orientation() : orientation) === 'vertical'
  return (
    <SeparatorPrimitive.Root
      decorative={decorative}
      orientation={orientation}
      class={cn('shrink-0 bg-border', vertical() ? 'h-full w-px' : 'h-px w-full', className)}
      {...rest}
    />
  )
}
