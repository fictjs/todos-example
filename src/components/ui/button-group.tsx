import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '~/lib/cn'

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

export const buttonGroupVariants = cva(
  'group/button-group inline-flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 [&>input]:flex-1 [&>[data-slot=select-trigger]:not([class*="w-"])]:w-fit', {
  variants: {
    orientation: {
      horizontal: ['flex-row', 'cn-button-group-orientation-horizontal'],
      vertical: ['flex-col', 'cn-button-group-orientation-vertical'],
    },
    attached: {
      true: '',
      false: 'gap-2',
    },
  },
  compoundVariants: [
    {
      orientation: 'horizontal', attached: true,
      class: '[&>*:not(:first-child)]:rounded-s-none [&>*:not(:first-child)]:border-s-0 [&>*:not(:last-child)]:rounded-e-none',
    },
    {
      orientation: 'vertical', attached: true,
      class: '[&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none',
    },
  ],
  defaultVariants: {
    orientation: 'horizontal',
    attached: true,
  },
})

type ButtonGroupProps = JSX.IntrinsicElements['div'] & VariantProps<typeof buttonGroupVariants>

export function ButtonGroup(props: ButtonGroupProps) {
  const { class: classProp, className = classProp, orientation = 'horizontal', attached, ...rest } = props
  return <div role='group' data-slot='button-group' data-orientation={orientation} class={cn(buttonGroupVariants({ orientation, attached }), 'cn-button-group', className)} {...rest} />
}

export function ButtonGroupText(props: JSX.IntrinsicElements['div'] & RenderTarget & { asChild?: boolean }) {
  const { class: classProp, className = classProp, asChild, render, ...rest } = props
  const styles = cn('flex items-center [&_svg]:pointer-events-none', 'cn-button-group-text gap-2 rounded-md border bg-muted px-3 text-sm font-medium', className)
  if (asChild || render != null) return <Slot.Root data-slot='button-group-text' class={styles} {...rest}>{renderChild(render, () => props.children)}</Slot.Root>
  return <div data-slot='button-group-text' class={styles} {...rest} />
}

export function ButtonGroupSeparator(props: JSX.IntrinsicElements['div'] & { orientation?: 'vertical' | 'horizontal' }) {
  const { class: classProp, className = classProp, orientation = 'vertical', ...rest } = props
  return <div role='separator' data-slot='button-group-separator' data-orientation={orientation} aria-orientation={orientation} class={cn('relative self-stretch data-horizontal:mx-px data-horizontal:h-px data-horizontal:w-auto data-vertical:my-px data-vertical:w-px data-vertical:h-auto', 'cn-button-group-separator bg-border', className)} {...rest} />
}
