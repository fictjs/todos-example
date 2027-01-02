import { createContext, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { Direction, Dialog as DialogPrimitive, Slot } from '@fictjs/radix-ui'

import { OverlayOwners, splitOverlayTrigger, useOverlayBranch, useOverlayOwners } from '~/lib/primitives/overlay-branches'
import { cn } from '~/lib/cn'
import { buttonVariants } from '~/components/ui/button'

// Keep the slotted host directly under Dialog.Content so its role, focus
// scope and outside-interaction guards all reach the same element.
const AlertDialogPrimitive = {
  Root(props: Omit<Parameters<typeof DialogPrimitive.Root>[0], 'modal'>) {
    return <DialogPrimitive.Root {...props} modal />
  },
  Portal: DialogPrimitive.Portal,
}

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

type PortalRootProps = Parameters<typeof AlertDialogPrimitive.Root>[0] & Pick<AlertDialogContentProps, 'size' | 'class' | 'className'> & { dir?: 'ltr' | 'rtl' }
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

export function AlertDialog(props: PortalRootProps) {
  const scope = untrack(() => createScope(props))
  const inherited = useContext(Direction.DirectionContext)
  const { size, class: classProp, className, dir, ...root } = props
  return (
    <Direction.DirectionContext.Provider value={dir ?? inherited}>
      <PortalScope.Provider value={scope}>
        <AlertDialogPrimitive.Root data-slot='alert-dialog' {...root} open={scope.open} onOpenChange={scope.change} />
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

export function AlertDialogPortal(props: Parameters<typeof AlertDialogPrimitive.Portal>[0]) {
  const { children, ...rest } = props
  const scope = useContext(PortalScope)
  // An empty portal mounted before its parent dialog opens would be hidden
  // by the parent's aria-hidden pass for the lifetime of the modal.
  return scope.open() || readOpen(props.forceMount) ? (
    <AlertDialogPrimitive.Portal data-slot='alert-dialog-portal' {...rest}>
      <PortalScope.Provider value={{ open: scope.open, portalled: true, root: scope.root }}>
        <MountedContent>{children}</MountedContent>
      </PortalScope.Provider>
    </AlertDialogPrimitive.Portal>
  ) : null
}

type PortalOptions = {
  portalled?: boolean
  forceMount?: Parameters<typeof AlertDialogPortal>[0]['forceMount']
  container?: Parameters<typeof AlertDialogPortal>[0]['container']
}

export function AlertDialogContent(props: AlertDialogContentProps & PortalOptions) {
  const scope = useContext(PortalScope)
  const { portalled = true, container, ...rest } = props
  if (!portalled || scope.portalled) return <AlertDialogSurface {...rest} />
  return <AlertDialogPortal container={container} forceMount={props.forceMount}><AlertDialogSurface {...rest} /></AlertDialogPortal>
}
type TriggerControls = {
  isOpen?: PortalRootProps['open']
  defaultOpen?: PortalRootProps['defaultOpen']
  onOpenChange?: PortalRootProps['onOpenChange']
}

export function AlertDialogTrigger(props: Parameters<typeof DialogPrimitive.Trigger>[0] & RenderTarget & TriggerControls) {
  const { render, asChild, children, isOpen, defaultOpen, onOpenChange, ...rest } = props
  const pair = untrack(() => asChild || render != null ? undefined : splitOverlayTrigger(children, AlertDialog))
  if (pair) {
    return (
      <AlertDialog open={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange} {...pair.options}>
        <DialogPrimitive.Trigger data-slot='alert-dialog-trigger' asChild {...rest}>{pair.host}</DialogPrimitive.Trigger>
        <AlertDialogContent>{pair.content}</AlertDialogContent>
      </AlertDialog>
    )
  }
  return (
    <DialogPrimitive.Trigger data-slot='alert-dialog-trigger' asChild={asChild || render != null} {...rest}>
      {renderChild(render, () => children)}
    </DialogPrimitive.Trigger>
  )
}

type AlertDialogContentProps = Omit<Parameters<typeof DialogPrimitive.Content>[0],
  'onInteractOutside' | 'onPointerDownOutside'> & {
  size?: 'default' | 'sm'
}

type AlertDialogActionProps = Parameters<typeof DialogPrimitive.Close>[0] & Pick<NonNullable<Parameters<typeof buttonVariants>[0]>, 'variant' | 'size'>

export function AlertDialogOverlay(props: Parameters<typeof DialogPrimitive.Overlay>[0]) {
  const owners = useOverlayOwners()
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Overlay data-slot='alert-dialog-overlay' data-overlay-owners={owners} class={cn('fixed inset-0 z-50 bg-background/80 backdrop-blur-sm', 'cn-alert-dialog-overlay', className)} {...rest} />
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

function AlertDialogSurface(props: AlertDialogContentProps) {
  const options = useContext(PortalScope).root
  const direction = useContext(Direction.DirectionContext)
  const branch = useOverlayBranch()
  const {
    onFocusOutside, class: classProp, className = classProp, ref, asChild, children,
    size = options?.size ?? 'default', onOpenAutoFocus, ...rest
  } = props
  function focusCancel(event: Event) {
    onOpenAutoFocus?.(event)
    if (event.defaultPrevented) return
    const host = event.currentTarget as HTMLElement
    const cancel = host.querySelector<HTMLElement>('[data-slot="alert-dialog-cancel"]:not(:disabled)')
    if (!cancel) return
    event.preventDefault()
    cancel.focus({ preventScroll: true })
  }
  return (
    <>
      {/* The layer registers its document listener after the opening press. */}
      <AlertDialogOverlay onPointerDown={event => event.preventDefault()} />
      <OverlayOwners.Provider value={branch.descendants}>
        <DialogPrimitive.Content
          dir={direction}
          data-overlay-owners={branch.owners}
          onFocusOutside={branch.guard(onFocusOutside)}
          data-slot='alert-dialog-content'
          data-size={size}
          class={cn(
            'group/alert-dialog-content fixed left-1/2 top-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg',
            size === 'sm' ? 'max-w-xs' : 'max-w-lg',
            'cn-alert-dialog-content', options?.className ?? options?.class,
            className,
          )}
          {...rest}
          role='alertdialog'
          asChild={asChild}
          onOpenAutoFocus={focusCancel}
          onPointerDownOutside={event => event.preventDefault()}
          onInteractOutside={event => event.preventDefault()}
        >
          {ref && <ContentRef target={ref} />}
          {asChild ? jsx(Slot.Slottable, { children }) : children}
        </DialogPrimitive.Content>
      </OverlayOwners.Provider>
    </>
  )
}

export function AlertDialogHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='alert-dialog-header' class={cn('flex flex-col space-y-2 text-center sm:text-start', 'cn-alert-dialog-header', className)} {...rest} />
}

export function AlertDialogFooter(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='alert-dialog-footer' class={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', 'cn-alert-dialog-footer', className)} {...rest} />
}

export function AlertDialogTitle(props: Parameters<typeof DialogPrimitive.Title>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Title data-slot='alert-dialog-title' class={cn('text-lg font-semibold', 'cn-alert-dialog-title', className)} {...rest} />
}

export function AlertDialogDescription(props: Parameters<typeof DialogPrimitive.Description>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Description data-slot='alert-dialog-description' class={cn('text-sm text-muted-foreground', 'cn-alert-dialog-description', className)} {...rest} />
}

export function AlertDialogMedia(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='alert-dialog-media' class={cn('mb-2 flex size-10 items-center justify-center rounded-full bg-muted [&_svg]:size-5', 'cn-alert-dialog-media', className)} {...rest} />
}

export function AlertDialogAction(props: AlertDialogActionProps) {
  const { class: classProp, className = classProp, variant = 'default', size = 'default', ...rest } = props
  return <DialogPrimitive.Close data-slot='alert-dialog-action' data-size={size} data-variant={variant} class={cn(buttonVariants({ variant, size }), className)} {...rest} />
}

export function AlertDialogCancel(props: AlertDialogActionProps) {
  const { class: classProp, className = classProp, variant = 'outline', size = 'default', ...rest } = props
  return <DialogPrimitive.Close data-slot='alert-dialog-cancel' data-size={size} data-variant={variant} class={cn(buttonVariants({ variant, size }), className)} {...rest} />
}
