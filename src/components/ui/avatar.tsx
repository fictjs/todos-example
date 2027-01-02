import { createContext, onDestroy, useContext, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { Avatar as AvatarPrimitive, Slot } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type AvatarProps = { size?: 'default' | 'sm' | 'lg' } & (
  | (JSX.IntrinsicElements['span'] & { asChild?: false })
  | (Parameters<typeof Slot.Root>[0] & { asChild: true })
)

// Keep the two host ref types paired with their respective spreads.
function splitAvatarProps(props: AvatarProps) {
  if (props.asChild) {
    const { asChild, class: classProp, className = classProp, size = 'default', ...rest } = props
    return { asChild, className, size, rest }
  }
  const { asChild, class: classProp, className = classProp, size = 'default', ...rest } = props
  return { asChild, className, size, rest }
}

// The primitive recognizes its direct image and fallback children by identity.
// Carry the same state through the styled wrappers and conditional children.
const AvatarContext = createContext<{
  loaded: () => boolean
  update(image: object, loaded: boolean): void
} | null>(null)

export function Avatar(props: AvatarProps) {
  const { asChild, className, size, rest } = splitAvatarProps(props)
  const loaded = createSignal(false)
  const images = new Set<object>()
  function update(image: object, ready: boolean) {
    if (ready) images.add(image)
    else images.delete(image)
    loaded(images.size > 0)
  }
  const classValue = cn(
    'group/avatar relative flex shrink-0 select-none rounded-full',
    size === 'sm' ? 'size-6' : size === 'lg' ? 'size-10' : 'size-8',
    'cn-avatar',
    className,
  )
  return (
    <AvatarContext.Provider value={{ loaded, update }}>
      {asChild ? (
        <Slot.Root data-slot='avatar' data-size={size} class={classValue} {...rest} />
      ) : (
        <span data-slot='avatar' data-size={size} class={classValue} {...rest} />
      )}
    </AvatarContext.Provider>
  )
}

type AvatarImageProps = Parameters<typeof AvatarPrimitive.Image>[0]

export function AvatarImage(props: AvatarImageProps) {
  const { class: classProp, className = classProp, onLoadingStatusChange, ...rest } = props
  const context = useContext(AvatarContext)
  const image = {}
  onDestroy(() => context?.update(image, false))
  return (
    <AvatarPrimitive.Image
      data-slot='avatar-image'
      class={cn('aspect-square size-full rounded-full object-cover', 'cn-avatar-image', className)}
      {...rest}
      onLoadingStatusChange={status => {
        context?.update(image, status === 'loaded')
        onLoadingStatusChange?.(status)
      }}
    />
  )
}

export function AvatarFallback(props: Parameters<typeof AvatarPrimitive.Fallback>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  const context = useContext(AvatarContext)
  return (
    <>
      {context?.loaded() ? null : (
        <AvatarPrimitive.Fallback
          data-slot='avatar-fallback'
          class={cn('flex size-full items-center justify-center rounded-full bg-muted text-sm group-data-[size=sm]/avatar:text-xs', 'cn-avatar-fallback', className)}
          {...rest}
        />
      )}
    </>
  )
}

export function AvatarBadge(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='avatar-badge' class={cn('absolute bottom-0 end-0 z-10 inline-flex size-2.5 items-center justify-center rounded-full ring-2 ring-background [&_svg]:size-2', 'cn-avatar-badge', className)} {...rest} />
}

export function AvatarGroup(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='avatar-group' class={cn('cn-avatar-group group/avatar-group flex -space-x-2 rtl:space-x-reverse *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background', className)} {...rest} />
}

export function AvatarGroupCount(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='avatar-group-count' class={cn('relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs ring-2 ring-background [&_svg]:size-4', 'cn-avatar-group-count', className)} {...rest} />
}
