import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type DivProps = JSX.IntrinsicElements['div']
type HeadingProps = JSX.IntrinsicElements['h4']
type ParagraphProps = JSX.IntrinsicElements['p']

import { prop as hostProp, type FictNode as HostNode } from 'fict'
import { reactive as hostBinding } from 'fict/advanced'
import { Fragment as HostFragment, jsx as hostElement } from 'fict/jsx-runtime'

type HostAttributes = Record<string, unknown> & { children?: HostNode; className?: string; id?: string }
type RenderTarget = { render?: HostNode | ((props: HostAttributes) => HostNode) }

/** Supply the slot's children only when the replacement has none of its own.
 * A native element reads a binding, while a component reads a prop getter.
 * Reading either eagerly would freeze the initial label. */
function renderChild(render: RenderTarget['render'], read: () => HostNode): HostNode {
  if (render == null) return read()
  // Slot forwards events and refs to the component. Evaluate the callback
  // inside a binding so spreading its props tracks new labels and ARIA state.
  if (typeof render === 'function') {
    const Host = (props: HostAttributes) => hostElement<Record<string, unknown>>(HostFragment, {
      children: hostBinding(() => render(props)),
    })
    return hostElement<Record<string, unknown>>(Host, { children: hostProp(read) })
  }
  if (typeof render !== 'object' || !('type' in render) || !('props' in render)) return render
  if (render.props?.children != null) return render
  const children = typeof render.type === 'function' ? hostProp(read) : hostBinding(read)
  return { ...render, props: { ...render.props, children } }
}

type ItemProps = {
  variant?: 'default' | 'outline' | 'muted'
  size?: 'default' | 'sm' | 'xs'
} & (
  | (DivProps & RenderTarget & { asChild?: boolean; href?: never })
  | (JSX.IntrinsicElements['a'] & { asChild?: false; href: string; render?: never })
)

export function Item(props: ItemProps) {
  const { class: classProp, className = classProp, variant = 'default', size = 'default', asChild, render, ...rest } = props
  const classValue = cn(
    'group/item flex flex-wrap items-start gap-3',
    'cn-item rounded-lg',
    variant === 'default' && 'cn-item-variant-default',
    variant === 'outline' && 'cn-item-variant-outline border',
    variant === 'muted' && 'cn-item-variant-muted bg-muted',
    size === 'default' && 'cn-item-size-default p-4',
    size === 'sm' && 'cn-item-size-sm p-3',
    size === 'xs' && 'cn-item-size-xs gap-2 p-2',
    className,
  )
  if (rest.href !== undefined) {
    return <a data-slot='item' data-variant={variant} data-size={size}
      class={cn('transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', classValue)} {...rest} />
  }
  if (asChild || render != null) return <Slot.Root data-slot='item' data-variant={variant} data-size={size} class={classValue} {...rest}>{renderChild(render, () => props.children)}</Slot.Root>
  return <div data-slot='item' data-variant={variant} data-size={size} class={classValue} {...rest} />
}

export function ItemLeading(props: DivProps & { variant?: 'default' | 'icon' | 'image' }) {
  const { class: classProp, className = classProp, variant = 'default', ...rest } = props
  return <div data-slot='item-media' data-variant={variant} class={cn('mt-0.5 flex shrink-0 items-center justify-center text-muted-foreground', 'cn-item-media', variant === 'default' && 'cn-item-media-variant-default', variant === 'icon' && 'cn-item-media-variant-icon grid size-9 place-items-center rounded-md border', variant === 'image' && 'cn-item-media-variant-image size-10 overflow-hidden rounded-md [&_img]:size-full [&_img]:object-cover', className)} {...rest} />
}

export const ItemMedia = ItemLeading

export function ItemContent(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='item-content' class={cn('grid min-w-0 flex-1 gap-1', 'cn-item-content', className)} {...rest} />
}

export function ItemTitle(props: HeadingProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <h4 data-slot='item-title' class={cn('truncate text-sm font-medium', 'cn-item-title', className)} {...rest} />
}

export function ItemDescription(props: ParagraphProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <p data-slot='item-description' class={cn('text-sm text-muted-foreground', 'cn-item-description', className)} {...rest} />
}

export function ItemTrailing(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='item-actions' class={cn('ms-auto shrink-0', 'cn-item-actions', className)} {...rest} />
}

export const ItemActions = ItemTrailing

export function ItemGroup(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='item-group' class={cn('grid gap-2', 'cn-item-group', className)} {...rest} />
}

export function ItemHeader(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='item-header' class={cn('flex w-full basis-full items-center justify-between gap-2 overflow-hidden rounded-t-lg', 'cn-item-header', className)} {...rest} />
}

export function ItemFooter(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='item-footer' class={cn('flex w-full basis-full items-center justify-between gap-2', 'cn-item-footer', className)} {...rest} />
}

export function ItemSeparator(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div role='separator' data-slot='item-separator' class={cn('h-px w-full bg-border', 'cn-item-separator', className)} {...rest} />
}
