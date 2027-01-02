import { Collapsible as CollapsiblePrimitive, Slot } from '@fictjs/radix-ui'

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

type SlotProps = RenderTarget & { asChild?: boolean }

type RootProps = Parameters<typeof CollapsiblePrimitive.Root>[0]
type CollapsibleProps = RootProps & SlotProps & {
  isExpanded?: RootProps['open']
  defaultExpanded?: RootProps['defaultOpen']
  onExpandedChange?: RootProps['onOpenChange']
  isDisabled?: RootProps['disabled']
}

export function Collapsible(props: CollapsibleProps) {
  const {
    asChild, render, children, isExpanded, defaultExpanded, onExpandedChange, isDisabled,
    open, defaultOpen, onOpenChange, disabled, ...rest
  } = props
  const host = { asChild: asChild || render != null }
  return (
    <CollapsiblePrimitive.Root
      data-slot='collapsible' {...host} {...rest}
      open={open ?? isExpanded} defaultOpen={defaultOpen ?? defaultExpanded}
      onOpenChange={onOpenChange ?? onExpandedChange} disabled={disabled ?? isDisabled}
    >
      {renderChild(render, () => children)}
    </CollapsiblePrimitive.Root>
  )
}

export function CollapsibleTrigger(props: Parameters<typeof CollapsiblePrimitive.Trigger>[0] & SlotProps) {
  const { asChild, render, children, class: classProp, className = classProp, ...rest } = props
  const host = { asChild: asChild || render != null }
  return (
    <CollapsiblePrimitive.Trigger
      data-slot='collapsible-trigger' {...host}
      class={cn('inline-flex items-center justify-center text-sm font-medium', className)} {...rest}
    >
      {renderChild(render, () => children)}
    </CollapsiblePrimitive.Trigger>
  )
}

type ContentProps = Parameters<typeof CollapsiblePrimitive.Content>[0] & SlotProps & { keepMounted?: boolean }

// The primitive supplies no children while closed. Keep the slot itself
// present so it can discover a replacement even when initially collapsed.
function PanelSlot(props: Parameters<typeof Slot.Root>[0] & { persist?: boolean; 'data-state'?: string }) {
  const { persist, ...rest } = props
  if (!persist && props['data-state'] !== 'open') return null
  return <Slot.Root {...rest} />
}

export function CollapsibleContent(props: ContentProps) {
  const { asChild, render, children, class: classProp, className = classProp, keepMounted, forceMount, ...rest } = props
  const styles = cn('overflow-hidden text-sm', keepMounted && 'data-[state=closed]:hidden', className)
  if (asChild || render != null) {
    const host = { asChild: true }
    const persist = keepMounted || (typeof forceMount === 'function' ? forceMount() : forceMount)
    return (
      <CollapsiblePrimitive.Content {...host} data-slot='collapsible-content' forceMount class={styles} {...rest}>
        <PanelSlot persist={persist}>{renderChild(render, () => children)}</PanelSlot>
      </CollapsiblePrimitive.Content>
    )
  }
  return (
    <CollapsiblePrimitive.Content
      data-slot='collapsible-content' forceMount={keepMounted || forceMount} class={styles} {...rest}
    >
      {children}
    </CollapsiblePrimitive.Content>
  )
}
