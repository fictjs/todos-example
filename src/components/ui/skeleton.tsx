import type { JSX } from 'fict'
import { cn } from '~/lib/cn'

type SkeletonProps = JSX.IntrinsicElements['div']

export function Skeleton(props: SkeletonProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <div
      aria-hidden='true'
      data-slot='skeleton'
      class={cn('animate-pulse rounded-md bg-muted', 'cn-skeleton', className)}
      {...rest}
    />
  )
}
