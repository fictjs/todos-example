import type { FictNode } from 'fict'
import { Avatar as AvatarPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type GenericProps = {
  class?: string
  children?: FictNode
  [key: string]: unknown
}

type AvatarProps = GenericProps & {
  size?: 'default' | 'sm' | 'lg'
}

export function Avatar(props: AvatarProps) {
  const { class: className, size = 'default', ...rest } = props
  return (
    <AvatarPrimitive.Root
      data-slot='avatar'
      data-size={size}
      class={cn(
        'group/avatar relative flex shrink-0 select-none rounded-full',
        size === 'sm' ? 'size-6' : size === 'lg' ? 'size-10' : 'size-8',
        className,
      )}
      {...rest}
    />
  )
}

export function AvatarImage(props: GenericProps) {
  const { class: className, ...rest } = props
  return <AvatarPrimitive.Image data-slot='avatar-image' class={cn('aspect-square size-full rounded-full object-cover', className)} {...rest} />
}

export function AvatarFallback(props: GenericProps) {
  const { class: className, ...rest } = props
  return <AvatarPrimitive.Fallback data-slot='avatar-fallback' class={cn('flex size-full items-center justify-center rounded-full bg-muted text-sm group-data-[size=sm]/avatar:text-xs', className)} {...rest} />
}

export function AvatarBadge(props: GenericProps) {
  const { class: className, ...rest } = props
  return <span data-slot='avatar-badge' class={cn('absolute bottom-0 right-0 z-10 inline-flex size-2.5 items-center justify-center rounded-full ring-2 ring-background [&_svg]:size-2', className)} {...rest} />
}

export function AvatarGroup(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div data-slot='avatar-group' class={cn('flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background', className)} {...rest} />
}

export function AvatarGroupCount(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div data-slot='avatar-group-count' class={cn('relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs ring-2 ring-background [&_svg]:size-4', className)} {...rest} />
}
