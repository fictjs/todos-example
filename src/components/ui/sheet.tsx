import { createContext, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { Direction, Dialog as DialogPrimitive, Slot } from '@fictjs/radix-ui'
import { buttonVariants } from '~/components/ui/button'
import { XIcon } from '~/lib/component-icons'
import { cva, type VariantProps } from 'class-variance-authority'

import { OverlayOwners, splitOverlayTrigger, useOverlayBranch, useOverlayOwners } from '~/lib/primitives/overlay-branches'
import { cn } from '~/lib/cn'

const sheetVariants = cva(
  'fixed z-50 flex flex-col gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500',
  {
    variants: {
      side: {
        top: 'inset-x-0 top-0 border-b',
        bottom: 'inset-x-0 bottom-0 border-t',
        left: 'inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm',
        right: 'inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm',
      },
    },
    defaultVariants: {
      side: 'right',
    },
  },
)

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

type PortalRootProps = Parameters<typeof DialogPrimitive.Root>[0] & Pick<SheetContentProps, 'showCloseButton' | 'closeLabel' | 'side' | 'class' | 'className'> & { dir?: 'ltr' | 'rtl' }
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

export function Sheet(props: PortalRootProps) {
  const scope = untrack(() => createScope(props))
  const inherited = useContext(Direction.DirectionContext)
  const { showCloseButton, closeLabel, side, class: classProp, className, dir, ...root } = props
  return (
    <Direction.DirectionContext.Provider value={dir ?? inherited}>
      <PortalScope.Provider value={scope}>
        <DialogPrimitive.Root data-slot='sheet' {...root} open={scope.open} onOpenChange={scope.change} />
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

export function SheetPortal(props: Parameters<typeof DialogPrimitive.Portal>[0]) {
  const { children, ...rest } = props
  const scope = useContext(PortalScope)
  // An empty portal mounted before its parent dialog opens would be hidden
  // by the parent's aria-hidden pass for the lifetime of the modal.
  return scope.open() || readOpen(props.forceMount) ? (
    <DialogPrimitive.Portal data-slot='sheet-portal' {...rest}>
      <PortalScope.Provider value={{ open: scope.open, portalled: true, root: scope.root }}>
        <MountedContent>{children}</MountedContent>
      </PortalScope.Provider>
    </DialogPrimitive.Portal>
  ) : null
}

type PortalOptions = {
  portalled?: boolean
  forceMount?: Parameters<typeof SheetPortal>[0]['forceMount']
  container?: Parameters<typeof SheetPortal>[0]['container']
}

export function SheetContent(props: SheetContentProps & PortalOptions) {
  const scope = useContext(PortalScope)
  const { portalled = true, container, ...rest } = props
  if (!portalled || scope.portalled) return <SheetSurface {...rest} />
  return <SheetPortal container={container} forceMount={props.forceMount}><SheetSurface {...rest} /></SheetPortal>
}
export type SheetPrimitiveProps = Parameters<typeof Sheet>[0]
export type SheetTriggerPrimitiveProps = Parameters<typeof DialogPrimitive.Trigger>[0]
type TriggerControls = {
  isOpen?: PortalRootProps['open']
  defaultOpen?: PortalRootProps['defaultOpen']
  onOpenChange?: PortalRootProps['onOpenChange']
}

export function SheetTrigger(props: Parameters<typeof DialogPrimitive.Trigger>[0] & RenderTarget & TriggerControls) {
  const { render, asChild, children, isOpen, defaultOpen, onOpenChange, ...rest } = props
  const pair = untrack(() => asChild || render != null ? undefined : splitOverlayTrigger(children, Sheet))
  if (pair) {
    return (
      <Sheet open={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange} {...pair.options}>
        <DialogPrimitive.Trigger data-slot='sheet-trigger' asChild {...rest}>{pair.host}</DialogPrimitive.Trigger>
        <SheetContent>{pair.content}</SheetContent>
      </Sheet>
    )
  }
  return (
    <DialogPrimitive.Trigger data-slot='sheet-trigger' asChild={asChild || render != null} {...rest}>
      {renderChild(render, () => children)}
    </DialogPrimitive.Trigger>
  )
}
type CloseProps = Parameters<typeof DialogPrimitive.Close>[0] & RenderTarget &
  Pick<NonNullable<Parameters<typeof buttonVariants>[0]>, 'variant' | 'size'>

export function SheetClose(props: CloseProps) {
  const { render, asChild, children, variant, size, class: classProp, className = classProp, ...rest } = props
  const styled = variant != null || size != null
  return (
    <DialogPrimitive.Close
      data-slot='sheet-close'
      asChild={asChild || render != null}
      data-variant={styled ? variant ?? 'outline' : undefined}
      data-size={styled ? size ?? 'default' : undefined}
      class={styled ? cn(buttonVariants({ variant: variant ?? 'outline', size: size ?? 'default' }), className) : className}
      {...rest}
    >
      {renderChild(render, () => children)}
    </DialogPrimitive.Close>
  )
}

type SheetContentProps = Parameters<typeof DialogPrimitive.Content>[0] & VariantProps<typeof sheetVariants> & { overlay?: FictNode; showCloseButton?: boolean; closeLabel?: string }

export function SheetOverlay(props: Parameters<typeof DialogPrimitive.Overlay>[0]) {
  const owners = useOverlayOwners()
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Overlay data-slot='sheet-overlay' data-overlay-owners={owners} class={cn('fixed inset-0 z-50 bg-black/80', 'cn-sheet-overlay', className)} {...rest} />
}

// Bind inside Presence. A lazy content ref passed through the primitive
// would be invoked as a getter by Presence instead of receiving the node.
function ContentRef(props: { target: NonNullable<JSX.IntrinsicElements['div']['ref']> }) {
  if (typeof document === 'undefined') return null
  const marker = document.createComment('')
  onMount(() => {
    const node = marker.parentElement as HTMLDivElement | null
    const ref = props.target
    if (!node) return
    if (typeof ref === 'function') {
      ref(node)
      return () => ref(null)
    }
    ref.current = node
    return () => { if (ref.current === node) ref.current = null }
  })
  return marker
}

function SheetSurface(props: SheetContentProps) {
  const options = useContext(PortalScope).root
  const direction = useContext(Direction.DirectionContext)
  const branch = useOverlayBranch()
  const {
    onFocusOutside, onInteractOutside, onPointerDownOutside,
    class: classProp, className = classProp, ref, asChild, children,
    side = options?.side ?? 'right', overlay,
    showCloseButton = options?.showCloseButton ?? true, closeLabel = options?.closeLabel ?? 'Close', ...rest
  } = props
  return (
    <>
      {overlay === undefined ? <SheetOverlay /> : overlay}
      <OverlayOwners.Provider value={branch.descendants}>
        <DialogPrimitive.Content
          dir={direction}
          data-overlay-owners={branch.owners}
          onFocusOutside={branch.guard(onFocusOutside)}
          onInteractOutside={branch.guard(onInteractOutside)}
          onPointerDownOutside={branch.guard(onPointerDownOutside)}
          asChild={asChild} data-slot='sheet-content' data-side={side}
          class={cn(sheetVariants({ side }), 'cn-sheet-content', options?.className ?? options?.class, className)}
          {...rest}
        >
          {ref && <ContentRef target={ref} />}
          {/* Slottable reads the child vnode before Fict evaluates lazy JSX props. */}
          {asChild ? jsx(Slot.Slottable, { children }) : children}
          {showCloseButton && (
            <DialogPrimitive.Close aria-label={closeLabel} data-slot='sheet-close'
              data-variant='ghost' data-size='icon-sm'
              class={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'absolute end-4 top-4', 'cn-sheet-close')}>
              <XIcon class='size-4' />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </OverlayOwners.Provider>
    </>
  )
}

export function SheetHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='sheet-header' class={cn('flex flex-col space-y-2 text-center sm:text-start', 'cn-sheet-header', className)} {...rest} />
}

export function SheetFooter(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='sheet-footer' class={cn('mt-auto flex flex-col gap-2 sm:flex-row sm:justify-end', 'cn-sheet-footer', className)} {...rest} />
}

export function SheetTitle(props: Parameters<typeof DialogPrimitive.Title>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Title data-slot='sheet-title' class={cn('text-lg font-semibold text-foreground', 'cn-sheet-title', className)} {...rest} />
}

export function SheetDescription(props: Parameters<typeof DialogPrimitive.Description>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Description data-slot='sheet-description' class={cn('text-sm text-muted-foreground', 'cn-sheet-description', className)} {...rest} />
}
