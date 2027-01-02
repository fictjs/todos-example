import { createContext, onMount, untrack, useContext, type FictNode } from 'fict'
import { createSignal } from 'fict/advanced'
import { Direction, Tooltip as TooltipPrimitive } from '@fictjs/radix-ui'
import { overlayPosition, useDirection, type PlacementProps, type SideProp } from "~/components/ui/direction"
import { splitOverlayTrigger } from "~/lib/primitives/overlay-branches"
import { cn } from "~/lib/cn"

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

export const TooltipTriggerEl = TooltipPrimitive.Trigger

export function TooltipProvider(props: Parameters<typeof TooltipPrimitive.Provider>[0]) {
  const { delayDuration = 0, ...rest } = props
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...rest} />
}

type TriggerProps = Parameters<typeof TooltipPrimitive.Trigger>[0] & RenderTarget
type TriggerControls = {
  isOpen?: PortalRootProps['open']
  defaultOpen?: PortalRootProps['defaultOpen']
  onOpenChange?: PortalRootProps['onOpenChange']
}

export function TooltipTrigger(props: TriggerProps & TriggerControls & { delay?: PortalRootProps['delayDuration'] }) {
  const { isOpen, defaultOpen, onOpenChange, delay, ...host } = props
  const pair = untrack(() => props.asChild || props.render != null ? undefined : splitOverlayTrigger(props.children, Tooltip))
  if (!pair) return <TriggerHost {...host} />
  return (
    <TooltipProvider delayDuration={delay}>
      <Tooltip open={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange} placement="top" {...pair.options}>
        <TriggerHost {...host} asChild>{pair.host}</TriggerHost>
        <TooltipContent>{pair.content}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export function TriggerHost(props: Parameters<typeof TooltipPrimitive.Trigger>[0] & RenderTarget) {
  const { render, asChild, children, ...rest } = props
  return (
    <TooltipPrimitive.Trigger data-slot='tooltip-trigger' asChild={asChild || render != null} {...rest}>
      {renderChild(render, () => children)}
    </TooltipPrimitive.Trigger>
  )
}

type TooltipContentProps = Omit<Parameters<typeof TooltipPrimitive.Content>[0], 'side'> & { side?: SideProp }
function TooltipSurface(props: TooltipContentProps) {
  const inherited = useDirection()
  const direction = () => props.dir === 'ltr' || props.dir === 'rtl' ? props.dir : inherited()
  const { dir, side, class: classProp, className = classProp, asChild, children, ...rest } = props
  const options = useContext(PortalScope).root
  const position = overlayPosition(options, side, direction(), options?.placement ? 4 : 0, props)
  const classes = cn(
    'z-50 w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) bg-foreground text-background',
    'cn-tooltip-content rounded-md px-3 py-1.5 text-xs',
    position.centered !== 0 && 'data-[side=top]:[--arrow-sign:-1] data-[side=left]:[--arrow-sign:-1]',
    options?.className ?? options?.class, className,
  )
  if (asChild) {
    return <TooltipPrimitive.Content asChild data-slot="tooltip-content" side={position.side} align={position.align} dir={dir ?? inherited()}
      sideOffset={position.sideOffset} alignOffset={position.alignOffset} class={classes} {...rest} {...position.adjustment}>{children}</TooltipPrimitive.Content>
  }
  return (
    <TooltipPrimitive.Content data-slot="tooltip-content" side={position.side} align={position.align} dir={dir ?? inherited()}
      sideOffset={position.sideOffset} alignOffset={position.alignOffset} class={classes} {...rest} {...position.adjustment}>
      {children}
      <TooltipPrimitive.Arrow data-slot="tooltip-arrow"
        class={cn('z-50 fill-foreground', 'cn-tooltip-arrow')}
        style={position.centered ? { translate: 'calc(' + position.centered + 'px * var(--arrow-sign, 1))' } : undefined}
      />
    </TooltipPrimitive.Content>
  )
}

type PortalRootProps = Parameters<typeof TooltipPrimitive.Root>[0] & PlacementProps & { dir?: 'ltr' | 'rtl' }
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

export function Tooltip(props: PortalRootProps) {
  const scope = untrack(() => createScope(props))
  const inherited = useContext(Direction.DirectionContext)
  const { placement, offset, crossOffset, class: classProp, className, dir, ...root } = props
  return (
    <Direction.DirectionContext.Provider value={dir ?? inherited}>
      <PortalScope.Provider value={scope}>
        <TooltipPrimitive.Root data-slot='tooltip' {...root} open={scope.open} onOpenChange={scope.change} />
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

export function TooltipPortal(props: Parameters<typeof TooltipPrimitive.Portal>[0]) {
  const { children, ...rest } = props
  const scope = useContext(PortalScope)
  // An empty portal mounted before its parent dialog opens would be hidden
  // by the parent's aria-hidden pass for the lifetime of the modal.
  return scope.open() || readOpen(props.forceMount) ? (
    <TooltipPrimitive.Portal data-slot='tooltip-portal' {...rest}>
      <PortalScope.Provider value={{ open: scope.open, portalled: true, root: scope.root }}>
        <MountedContent>{children}</MountedContent>
      </PortalScope.Provider>
    </TooltipPrimitive.Portal>
  ) : null
}

type PortalOptions = {
  portalled?: boolean
  forceMount?: Parameters<typeof TooltipPortal>[0]['forceMount']
  container?: Parameters<typeof TooltipPortal>[0]['container']
}

export function TooltipContent(props: TooltipContentProps & PortalOptions) {
  const scope = useContext(PortalScope)
  const { portalled = true, container, ...rest } = props
  if (!portalled || scope.portalled) return <TooltipSurface {...rest} />
  return <TooltipPortal container={container} forceMount={props.forceMount}><TooltipSurface {...rest} /></TooltipPortal>
}
