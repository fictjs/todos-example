import type { FictNode } from 'fict'
import { Progress as ProgressPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type ProgressRootProps = Parameters<typeof ProgressPrimitive.Root>[0]

type ProgressProps = {
  class?: string
  indicatorClass?: string
  value?: ProgressRootProps['value']
  max?: ProgressRootProps['max']
  children?: FictNode
  [key: string]: unknown
}

export function Progress(props: ProgressProps) {
  const { class: className, indicatorClass, value = 0, max = 100, children, ...rest } = props
  const percentage = () => {
    const current = typeof value === 'function' ? value() : value
    const upper = typeof max === 'function' ? max() : max
    // Use the primitive's default maximum and leave indeterminate values empty.
    const limit = typeof upper === 'number' && upper > 0 ? upper : 100
    return typeof current === 'number' && Number.isFinite(current) && current >= 0 && current <= limit
      ? (current / limit) * 100
      : 0
  }
  return (
    <ProgressPrimitive.Root
      value={value}
      max={max}
      class={cn('relative h-2 w-full overflow-hidden rounded-full bg-secondary', className)}
      {...rest}
    >
      {children ?? (
        <ProgressPrimitive.Indicator
          class={cn('h-full w-full flex-1 bg-primary transition-transform', indicatorClass)}
          style={{ transform: 'translateX(-' + String(100 - percentage()) + '%)' }}
        />
      )}
    </ProgressPrimitive.Root>
  )
}
