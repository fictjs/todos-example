import { createContext, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { Direction, Popover as PopoverPrimitive } from '@fictjs/radix-ui'

import { OverlayOwners, splitOverlayTrigger, useOverlayBranch } from '~/lib/primitives/overlay-branches'
import { overlayPosition, useDirection, type PlacementProps, type SideProp } from '~/components/ui/direction'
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

type PortalRootProps = Parameters<typeof PopoverPrimitive.Root>[0] & PlacementProps & { dir?: 'ltr' | 'rtl' }
type PortalState = { open: () => boolean; portalled: boolean; root?: PortalRootProps }
const PortalScope = createContext<PortalState>({ open: () => true, portalled: false })

function readOpen(value?: boolean | (() => boolean | undefined)) {
  return typeof value === 'function' ? value() : value
}

function createScope(props: PortalRootProps) {
  const local = createSignal(readOpen(props.defaultOpen) ?? false)
  const open = () => readOpen(props.open) ?? local()
  function change(next: boolean) {
    if (readOpen(props.open) === undefined) local(next)
    props.onOpenChange?.(next)
  }
  return { open, change, portalled: false, root: props }
}

export function Popover(props: PortalRootProps) {
  const scope = untrack(() => createScope(props))
  const inherited = useContext(Direction.DirectionContext)
  const { placement, offset, crossOffset, class: classProp, className, dir, ...root } = props
  return (
    <Direction.DirectionContext.Provider value={dir ?? inherited}>
      <PortalScope.Provider value={scope}>
        <PopoverPrimitive.Root data-slot='popover' {...root} open={scope.open} onOpenChange={scope.change} />
      </PortalScope.Provider>
    </Direction.DirectionContext.Provider>
  )
}

// Mount focus scopes only after the portal host has joined its document.
function MountedContent(props: { children?: FictNode }) {
  const ready = createSignal(false)
  onMount(() => { ready(true) })
  return ready() ? props.children : null
}

export function PopoverPortal(props: Parameters<typeof PopoverPrimitive.Portal>[0]) {
  const { children, ...rest } = props
  const scope = useContext(PortalScope)
  // An empty portal mounted before its parent dialog opens would be hidden
  // by the parent's aria-hidden pass for the lifetime of the modal.
  return scope.open() || readOpen(props.forceMount) ? (
    <PopoverPrimitive.Portal data-slot='popover-portal' {...rest}>
      <PortalScope.Provider value={{ open: scope.open, portalled: true, root: scope.root }}>
        <MountedContent>{children}</MountedContent>
      </PortalScope.Provider>
    </PopoverPrimitive.Portal>
  ) : null
}

type PortalOptions = {
  portalled?: boolean
  forceMount?: Parameters<typeof PopoverPortal>[0]['forceMount']
  container?: Parameters<typeof PopoverPortal>[0]['container']
}

export function PopoverContent(props: PopoverContentProps & PortalOptions) {
  const scope = useContext(PortalScope)
  const { portalled = true, container, ...rest } = props
  if (!portalled || scope.portalled) return <PopoverSurface {...rest} />
  return <PopoverPortal container={container} forceMount={props.forceMount}><PopoverSurface {...rest} /></PopoverPortal>
}
export function PopoverAnchor(props: Parameters<typeof PopoverPrimitive.Anchor>[0]) {
  return <PopoverPrimitive.Anchor data-slot='popover-anchor' {...props} />
}
type TriggerProps = Parameters<typeof PopoverPrimitive.Trigger>[0] & RenderTarget & { nativeButton?: boolean }

type TriggerControls = {
  isOpen?: PortalRootProps['open']
  defaultOpen?: PortalRootProps['defaultOpen']
  onOpenChange?: PortalRootProps['onOpenChange']
}

export function PopoverTrigger(props: TriggerProps & TriggerControls) {
  const { isOpen, defaultOpen, onOpenChange, ...host } = props
  const pair = untrack(() => props.asChild || props.render != null ? undefined : splitOverlayTrigger(props.children, Popover))
  if (!pair) return <TriggerHost {...host} />
  return (
    <Popover open={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange} placement="bottom" {...pair.options}>
      <TriggerHost {...host} asChild>{pair.host}</TriggerHost>
      <PopoverContent>{pair.content}</PopoverContent>
    </Popover>
  )
}

function TriggerHost(props: TriggerProps) {
  const { render, asChild, children, nativeButton, onKeyDown, onClickCapture, disabled, type, ...rest } = props
  return (
    <PopoverPrimitive.Trigger
      data-slot='popover-trigger'
      asChild={asChild || render != null}
      role={nativeButton === false ? 'button' : undefined}
      tabIndex={nativeButton === false ? (disabled ? -1 : 0) : undefined}
      type={nativeButton === false ? undefined : type ?? 'button'}
      disabled={nativeButton === false ? undefined : disabled}
      aria-disabled={nativeButton === false && disabled ? true : undefined}
      {...rest}
      onClickCapture={event => {
        if (nativeButton === false && disabled) {
          event.preventDefault()
          event.stopPropagation()
        } else onClickCapture?.(event)
      }}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (nativeButton !== false || disabled || event.defaultPrevented || event.target !== event.currentTarget) return
        if (event.currentTarget.matches('a[href],button')) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
    >
      {renderChild(render, () => children)}
    </PopoverPrimitive.Trigger>
  )
}
export function PopoverClose(props: Parameters<typeof PopoverPrimitive.Close>[0] & RenderTarget) {
  const { render, asChild, children, ...rest } = props
  return (
    <PopoverPrimitive.Close data-slot='popover-close' asChild={asChild || render != null} {...rest}>
      {renderChild(render, () => children)}
    </PopoverPrimitive.Close>
  )
}

type PopoverContentProps = Omit<Parameters<typeof PopoverPrimitive.Content>[0], 'side'> & { side?: SideProp }

function PopoverSurface(props: PopoverContentProps) {
  const inherited = useDirection()
  const direction = () => props.dir === 'ltr' || props.dir === 'rtl' ? props.dir : inherited()
  const branch = useOverlayBranch()
  const { dir, side, onFocusOutside, onInteractOutside, onPointerDownOutside, class: classProp, className = classProp, ...rest } = props
  const options = useContext(PortalScope).root
  const position = overlayPosition(options, side, direction(), 4, props)
  return (
    <OverlayOwners.Provider value={branch.descendants}>
      <PopoverPrimitive.Content
        data-slot='popover-content'
        data-overlay-owners={branch.owners}
        onFocusOutside={branch.guard(onFocusOutside)}
        onInteractOutside={branch.guard(onInteractOutside)}
        onPointerDownOutside={branch.guard(onPointerDownOutside)}
        side={position.side} align={position.align} dir={dir ?? inherited()}
        sideOffset={position.sideOffset} alignOffset={position.alignOffset}
        class={cn(
          'z-50 w-72 max-h-[var(--radix-popover-content-available-height)] max-w-[var(--radix-popover-content-available-width)] overflow-auto overscroll-contain',
          'rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none',
          'cn-popover-content', options?.className ?? options?.class, className,
        )}
        {...rest} {...position.adjustment}
      />
    </OverlayOwners.Provider>
  )
}

export function PopoverHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='popover-header' class={cn('flex flex-col gap-1', 'cn-popover-header', className)} {...rest} />
}

export function PopoverTitle(props: JSX.IntrinsicElements['h4']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <h4 data-slot='popover-title' class={cn('font-medium leading-none', 'cn-popover-title', className)} {...rest} />
}

export function PopoverDescription(props: JSX.IntrinsicElements['p']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <p data-slot='popover-description' class={cn('text-sm text-muted-foreground', 'cn-popover-description', className)} {...rest} />
}
