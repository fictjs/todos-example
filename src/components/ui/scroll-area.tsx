import type { FictNode } from 'fict'
import { ScrollArea as ScrollAreaPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type GenericProps = {
  class?: string
  children?: FictNode
  [key: string]: unknown
}

export function ScrollArea(props: GenericProps) {
  const { class: className, ...rest } = props
  return <ScrollAreaPrimitive.Root class={cn('relative overflow-hidden rounded-md border', className)} {...rest} />
}

type ScrollBarProps = Omit<ScrollAreaPrimitive.ScrollAreaScrollbarProps, 'orientation'> & {
  orientation?: 'horizontal' | 'vertical'
}

export function ScrollBar(props: ScrollBarProps) {
  const { class: className, orientation = 'vertical', ...rest } = props
  return (
    <ScrollAreaPrimitive.Scrollbar
      orientation={orientation}
      class={cn(
        'flex select-none touch-none p-0.5 transition-colors',
        orientation === 'vertical' ? 'h-full w-2.5 border-l border-l-transparent' : 'h-2.5 w-full border-t border-t-transparent',
        className,
      )}
      {...rest}
    >
      <ScrollAreaPrimitive.Thumb class='relative flex-1 rounded-full bg-border' />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export function ScrollAreaViewport(props: GenericProps) {
  const { class: className, ...rest } = props
  return <ScrollAreaPrimitive.Viewport class={cn('h-full w-full rounded-[inherit]', className)} {...rest} />
}
