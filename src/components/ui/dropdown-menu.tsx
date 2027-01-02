import { createContext, onDestroy, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { useId } from '@fictjs/id'
import { useControllableState } from '@fictjs/radix-ui/internal'
import { DropdownMenu as DropdownMenuPrimitive } from '@fictjs/radix-ui'
import { CheckIcon, ChevronRightIcon, MinusIcon } from '~/lib/component-icons'

import { overlayPosition, resolveSide, useDirection, useRootDirection, type PlacementProps, type SideProp } from '~/components/ui/direction'
import { useOverlayOwners } from '~/lib/primitives/overlay-branches'
import { cn } from '~/lib/cn'
import { createKeySelection, type KeySelectionOptions } from '~/lib/primitives/aria-selection'

type MenuChoices = Omit<KeySelectionOptions<string>, 'keys'>

function createChoices(read: () => MenuChoices) {
  const members = new Set<() => string | undefined>()
  const selection = createKeySelection<string>({
    get selectionMode() { return read().selectionMode ?? 'none' },
    get defaultSelectedKeys() { return read().defaultSelectedKeys },
    get selectedKeys() { return read().selectedKeys },
    get disabledKeys() { return read().disabledKeys },
    get disallowEmptySelection() { return read().disallowEmptySelection },
    onSelectionChange: next => read().onSelectionChange?.(next),
    keys: () => Array.from(members, key => key()).filter(key => key != null),
  })
  return { selection, members }
}

const Choices = createContext<ReturnType<typeof createChoices> | null>(null)

function useChoices(read: () => MenuChoices, inherit = false) {
  const parent = useContext(Choices)
  // The provider owns the model for its lifetime. The mode and key sets
  // themselves are read lazily by the model.
  return untrack(() => 'selectionMode' in read() ? createChoices(read) : inherit ? parent : null)
}

type ChoiceItem = { id?: string; disabled?: boolean | (() => boolean | undefined); isDisabled?: boolean }

function useChoice(read: () => ChoiceItem) {
  const collection = useContext(Choices)
  const mode = () => read().id == null ? 'none' : collection?.selection.mode() ?? 'none'
  const disabled = () => {
    const { disabled, isDisabled, id } = read()
    return isDisabled || (typeof disabled === 'function' ? disabled() : disabled) ||
      (id != null && collection?.selection.isDisabled(id))
  }
  const checked = () => mode() === 'none' ? undefined : collection?.selection.has(read().id!)
  if (collection) {
    const key = () => disabled() ? undefined : read().id
    collection.members.add(key)
    onDestroy(() => { collection.members.delete(key) })
  }
  return {
    mode, disabled, checked,
    role: () => mode() === 'single' ? 'menuitemradio' : mode() === 'multiple' ? 'menuitemcheckbox' : 'menuitem',
    toggle() {
      const id = read().id
      if (!disabled() && id != null) collection?.selection.toggle(id)
    },
  }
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

export function DropdownMenu(props: Parameters<typeof DropdownMenuPrimitive.Root>[0] & MenuChoices & PlacementProps) {
  const choices = useChoices(() => props)
  const { open, defaultOpen, onOpenChange, placement, offset, crossOffset, class: classProp, className, selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, disabledKeys, disallowEmptySelection, ...rest } = props
  const [current, change] = useControllableState<boolean>({
    prop: () => typeof open === 'function' ? open() : open,
    defaultProp: () => (typeof defaultOpen === 'function' ? defaultOpen() : defaultOpen) ?? false,
    onChange: next => onOpenChange?.(next),
  })
  const direction = useRootDirection(() => props.dir)
  return (
    <RootMenu.Provider value={{ direction, position: props, close: () => change(false) }}>
      <Branches.Provider value={[]}>
        <Choices.Provider value={choices}>
          <DropdownMenuPrimitive.Root data-slot='dropdown-menu' {...rest} dir={direction()} open={current()} onOpenChange={change} />
        </Choices.Provider>
      </Branches.Provider>
    </RootMenu.Provider>
  )
}
export const DropdownMenuRadio = DropdownMenuRadioGroup
export function DropdownMenuRadioGroup(props: Parameters<typeof DropdownMenuPrimitive.RadioGroup>[0]) {
  return <DropdownMenuPrimitive.RadioGroup data-slot='dropdown-menu-radio-group' {...props} />
}
export function DropdownMenuGroup(props: Omit<Parameters<typeof DropdownMenuPrimitive.Group>[0], 'onSelectionChange'> & MenuChoices) {
  const choices = useChoices(() => props, true)
  const { selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, disabledKeys, disallowEmptySelection, ...rest } = props
  return (
    <Choices.Provider value={choices}>
      <DropdownMenuPrimitive.Group data-slot='dropdown-menu-group' {...rest} />
    </Choices.Provider>
  )
}
const InPortal = createContext(false)
type PortalProps = Parameters<typeof DropdownMenuPrimitive.Portal>[0]
type PortalOptions = Pick<PortalProps, 'container' | 'forceMount'> & { portalled?: boolean }

function MountedContent(props: { children?: FictNode }) {
  const mounted = createSignal(false)
  onMount(() => { mounted(true) })
  return mounted() ? props.children : null
}

export function DropdownMenuPortal(props: PortalProps) {
  const { children, ...rest } = props
  return (
    <DropdownMenuPrimitive.Portal data-slot='dropdown-menu-portal' {...rest}>
      <InPortal.Provider value={true}><MountedContent>{children}</MountedContent></InPortal.Provider>
    </DropdownMenuPrimitive.Portal>
  )
}

function Layer(props: PortalOptions & { children?: FictNode }) {
  const explicit = useContext(InPortal)
  if (explicit || props.portalled === false) {
    return <InPortal.Provider value={false}>{props.children}</InPortal.Provider>
  }
  return (
    <DropdownMenuPortal container={props.container} forceMount={props.forceMount}>
      <InPortal.Provider value={false}>{props.children}</InPortal.Provider>
    </DropdownMenuPortal>
  )
}

// A portalled descendant is outside the panel DOM, but still inside this menu.
// Scope the exception to its own ancestors so unrelated menus can still dismiss.
const Branches = createContext<readonly string[]>([])
type Direction = 'ltr' | 'rtl'
type SubmenuSide = 'left' | 'right' | 'inline-start' | 'inline-end'
type SubmenuSideProp = SubmenuSide | (() => SubmenuSide | undefined)
const RootMenu = createContext<{ close(): void; direction(): Direction; position?: PlacementProps } | null>(null)

function useMenuDirection() {
  const root = useContext(RootMenu)
  const inherited = useDirection()
  return () => root?.direction() ?? inherited()
}

type Selection = { onSelect?: (event: Event) => void; closeOnSelect?: boolean; closeOnClick?: boolean }

type CheckState = boolean | 'indeterminate'
type CheckboxProps = Parameters<typeof DropdownMenuPrimitive.CheckboxItem>[0] & Selection & {
  inset?: boolean
  defaultChecked?: CheckState
}

function useSelection(read: () => Selection) {
  const parents = useContext(Branches)
  const root = useContext(RootMenu)
  const close = () => read().closeOnSelect ?? read().closeOnClick
  return {
    // The primitive forwards closeOnSelect to MenuItemImpl. Preventing the
    // select event instead would also cancel a checkbox or radio change.
    get closeOnSelect() { return close() },
    onSelect(event: Event) {
      read().onSelect?.(event)
      if (parents.length < 2 || !root || close() === false || event.defaultPrevented) return
      // Let the primitive finish toggling before unmounting its ancestors.
      queueMicrotask(() => { if (!event.defaultPrevented) root.close() })
    },
  }
}
type ContentProps = Omit<Parameters<typeof DropdownMenuPrimitive.Content>[0], 'side'> & { side?: SideProp }
type SubContentProps = Omit<Parameters<typeof DropdownMenuPrimitive.SubContent>[0], 'onSelectionChange'> & MenuChoices
const SubInput = createContext<{ keyboard: boolean; panel: WeakRef<HTMLElement> | null } | null>(null)
export function DropdownMenuSub(props: Parameters<typeof DropdownMenuPrimitive.Sub>[0]) {
  const input = { keyboard: false, panel: null }
  return (
    <SubInput.Provider value={input}>
      <DropdownMenuPrimitive.Sub data-slot='dropdown-menu-sub' {...props} />
    </SubInput.Provider>
  )
}

// The primitive retries initial focus on a timer. Focus once to avoid
// undoing the first arrow key, without taking focus on pointer-opened branches.
function focusMenu(event: Event, panel = event.currentTarget) {
  if (event.defaultPrevented || !(panel instanceof HTMLElement)) return
  const first = Array.from(panel.querySelectorAll<HTMLElement>(
    '[data-menu-item]:not([data-disabled]):not([disabled]):not([aria-disabled="true"]):not([hidden])',
  )).find(item => item.closest('[role="menu"]') === panel)
  if (first) {
    event.preventDefault()
    first.focus()
  }
}

type OutsideEvents = Pick<ContentProps,
  'onInteractOutside' | 'onFocusOutside' | 'onPointerDownOutside'>

function branchEvents(id: string, props: () => OutsideEvents): OutsideEvents {
  function inside(event: { detail: { originalEvent: Event }; preventDefault(): void }) {
    const target = event.detail.originalEvent.target
    if (!(target instanceof Element)) return false
    const parents = target.closest('[data-menu-ancestors]')?.getAttribute('data-menu-ancestors')
    if (!parents?.split(' ').includes(id)) return false
    event.preventDefault()
    return true
  }
  return {
    onInteractOutside(event) { if (!inside(event)) props().onInteractOutside?.(event) },
    onFocusOutside(event) { if (!inside(event)) props().onFocusOutside?.(event) },
    onPointerDownOutside(event) { if (!inside(event)) props().onPointerDownOutside?.(event) },
  }
}

export function DropdownMenuContent(props: ContentProps & PortalOptions) {
  const ancestors = useContext(Branches)
  const owners = useOverlayOwners()
  const id = useId()
  const events = branchEvents(id(), () => props)
  const { portalled, container, onOpenAutoFocus, ...rest } = props
  return (
    <Layer portalled={portalled} container={container} forceMount={props.forceMount}>
      <Branches.Provider value={[...ancestors, id()]}>
        <Surface {...rest} data-overlay-owners={owners} data-menu-ancestors={ancestors.join(' ')} {...events}
          onOpenAutoFocus={event => {
            onOpenAutoFocus?.(event)
            focusMenu(event)
          }}
        />
      </Branches.Provider>
    </Layer>
  )
}

export function DropdownMenuSubContent(props: Omit<SubContentProps, 'side'> & PortalOptions & { side?: SubmenuSideProp }) {
  const direction = useMenuDirection()
  const input = useContext(SubInput)
  const ancestors = useContext(Branches)
  const owners = useOverlayOwners()
  const id = useId()
  const events = branchEvents(id(), () => props)
  const { portalled, container, onOpenAutoFocus, ...rest } = props
  return (
    <Layer portalled={portalled} container={container} forceMount={props.forceMount}>
      <Branches.Provider value={[...ancestors, id()]}>
        <SubSurface {...rest} side={resolveSide(props.side, direction())} data-overlay-owners={owners} data-menu-ancestors={ancestors.join(' ')} {...events}
          onOpenAutoFocus={event => {
            onOpenAutoFocus?.(event)
            if (input && event.currentTarget instanceof HTMLElement) input.panel = new WeakRef(event.currentTarget)
            if (input?.keyboard) {
              input.keyboard = false
              focusMenu(event)
            }
          }}
        />
      </Branches.Provider>
    </Layer>
  )
}

export function DropdownMenuTrigger(props: Parameters<typeof DropdownMenuPrimitive.Trigger>[0] & RenderTarget) {
  const direction = useMenuDirection()
  const { render, asChild, children, ...rest } = props
  return (
    <DropdownMenuPrimitive.Trigger data-slot='dropdown-menu-trigger' asChild={asChild || render != null} dir={direction()} {...rest}>
      {renderChild(render, () => children)}
    </DropdownMenuPrimitive.Trigger>
  )
}

function Surface(props: ContentProps) {
  const direction = useMenuDirection()
  const options = useContext(RootMenu)?.position
  const { side, class: classProp, className = classProp, ...rest } = props
  const position = overlayPosition(options, side, direction(), undefined, props, { align: 'start' })
  return (
    <DropdownMenuPrimitive.Content
      data-slot='dropdown-menu-content'
      side={position.side} align={position.align} dir={position.dir}
      sideOffset={position.sideOffset} alignOffset={position.alignOffset}
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md', 'cn-dropdown-menu-content', options?.className ?? options?.class, className)}
      {...rest} {...position.adjustment}
    />
  )
}

export function DropdownMenuItem(props: Parameters<typeof DropdownMenuPrimitive.Item>[0] & Selection & RenderTarget & {
  inset?: boolean
  variant?: 'default' | 'destructive'
  isDisabled?: boolean
  onAction?: () => void
  href?: string
  target?: string
  rel?: string
}) {
  const choice = useChoice(() => props)
  const selection = useSelection(() => ({
    onSelect: props.onSelect,
    closeOnSelect: props.closeOnSelect,
    closeOnClick: props.closeOnClick ?? (choice.mode() === 'multiple' ? false : undefined),
  }))
  const {
    render, asChild, children, class: classProp, className = classProp, inset, variant = 'default',
    closeOnClick, isDisabled, disabled, onAction, href, target, rel, ...rest
  } = props
  const link = !asChild && href != null && render == null
  return (
    <DropdownMenuPrimitive.Item
      data-slot='dropdown-menu-item'
      asChild={asChild || render != null || link}
      disabled={choice.disabled}
      role={choice.role()}
      aria-checked={choice.checked()}
      data-state={choice.checked() == null ? undefined : choice.checked() ? 'checked' : 'unchecked'}
      data-inset={inset}
      data-variant={variant}
      class={cn(
        'group/dropdown-menu-item relative flex cursor-default items-center select-none outline-none', 'cn-dropdown-menu-item gap-2 rounded-sm px-2 py-1.5 text-sm',
        'focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        (inset || choice.mode() !== 'none') && 'ps-8',
        variant === 'destructive' && 'text-destructive focus:bg-destructive/10 focus:text-destructive data-[highlighted]:bg-destructive/10',
        className,
      )}
      {...rest}
      {...selection}
      onSelect={event => {
        selection.onSelect(event)
        if (event.defaultPrevented) return
        choice.toggle()
        onAction?.()
      }}
    >
      {renderChild(link ? <a href={choice.disabled() ? undefined : href} target={target} rel={rel} /> : render, () =>
        asChild || choice.mode() === 'none' ? children : (
          <>
            {choice.checked() && <CheckIcon aria-hidden="true" class="absolute start-2 size-4" />}
            {children}
          </>
        )
      )}
    </DropdownMenuPrimitive.Item>
  )
}

export function DropdownMenuCheckboxItem(props: CheckboxProps) {
  const selection = useSelection(() => props)
  const { class: classProp, className = classProp, children, inset, checked, defaultChecked, onCheckedChange, closeOnClick, ...rest } = props
  const [current, change] = useControllableState<CheckState>({
    prop: () => typeof checked === 'function' ? checked() : checked,
    defaultProp: () => defaultChecked ?? false,
    onChange: next => onCheckedChange?.(next),
  })
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot='dropdown-menu-checkbox-item' data-inset={inset}
      class={cn('group/choice relative flex cursor-default items-center select-none outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50', 'cn-dropdown-menu-checkbox-item gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm focus:bg-accent data-[highlighted]:bg-accent', inset && 'ps-12', className)}
      {...rest}
      checked={current()}
      onCheckedChange={change}
      {...selection}
    >
      <DropdownMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='dropdown-menu-checkbox-item-indicator' class={cn('absolute flex size-4 items-center justify-center text-xs', 'cn-dropdown-menu-item-indicator start-2')}>
        <CheckIcon class='size-4 group-data-[state=indeterminate]/choice:hidden' />
        <MinusIcon class='hidden size-4 group-data-[state=indeterminate]/choice:inline' />
      </DropdownMenuPrimitive.ItemIndicator>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

export function DropdownMenuRadioItem(props: Parameters<typeof DropdownMenuPrimitive.RadioItem>[0] & Selection & { inset?: boolean }) {
  const selection = useSelection(() => props)
  const { class: classProp, className = classProp, children, inset, closeOnClick, ...rest } = props
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot='dropdown-menu-radio-item' data-inset={inset}
      class={cn('group/choice relative flex cursor-default items-center select-none outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50', 'cn-dropdown-menu-radio-item gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm focus:bg-accent data-[highlighted]:bg-accent', inset && 'ps-12', className)}
      {...rest}
      {...selection}
    >
      <DropdownMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='dropdown-menu-radio-item-indicator' class={cn('absolute flex size-4 items-center justify-center text-xs', 'cn-dropdown-menu-item-indicator start-2')}>
        <CheckIcon class='size-4' />
      </DropdownMenuPrimitive.ItemIndicator>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

export function DropdownMenuLabel(props: Parameters<typeof DropdownMenuPrimitive.Label>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, inset, ...rest } = props
  return <DropdownMenuPrimitive.Label data-slot='dropdown-menu-label' data-inset={inset} class={cn('px-2 py-1.5 text-sm font-semibold', inset && 'ps-8', 'cn-dropdown-menu-label', className)} {...rest} />
}

export function DropdownMenuSeparator(props: Parameters<typeof DropdownMenuPrimitive.Separator>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DropdownMenuPrimitive.Separator data-slot='dropdown-menu-separator' class={cn('-mx-1 my-1 h-px bg-muted', 'cn-dropdown-menu-separator', className)} {...rest} />
}

export function DropdownMenuShortcut(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='dropdown-menu-shortcut' class={cn('ms-auto text-xs tracking-widest text-muted-foreground', 'cn-dropdown-menu-shortcut', className)} {...rest} />
}

export function DropdownMenuSubTrigger(props: Parameters<typeof DropdownMenuPrimitive.SubTrigger>[0] & { inset?: boolean }) {
  const input = useContext(SubInput)
  const direction = useMenuDirection()
  const { class: classProp, className = classProp, inset, onKeyDown, onPointerMove, onSelect, children, ...rest } = props
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot='dropdown-menu-sub-trigger'
      data-inset={inset}
      class={cn('flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent data-[state=open]:bg-accent', inset && 'ps-8', 'cn-dropdown-menu-sub-trigger', className)}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (!input || event.defaultPrevented) return
        const openKey = direction() === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
        input.keyboard = event.key === 'Enter' || event.key === ' ' || event.key === openKey
        // Hover may already have mounted the panel, so no new focus event
        // will run when the user switches from pointer to keyboard.
        const panel = input.panel?.deref()
        if (input.keyboard && panel?.isConnected && event.currentTarget.getAttribute('aria-expanded') === 'true') {
          input.keyboard = false
          focusMenu(event, panel)
        }
      }}
      onPointerMove={event => {
        if (input) input.keyboard = false
        onPointerMove?.(event)
      }}
      onSelect={event => {
        if (input) input.keyboard = false
        onSelect?.(event)
        // Pointer movement can already have opened this branch before the click.
        const trigger = event.currentTarget as HTMLElement | null
        if (trigger?.getAttribute('aria-expanded') === 'true') event.preventDefault()
      }}
      {...rest}
    >
      {children}
      {!props.asChild && (
        <ChevronRightIcon class='ms-auto size-4 shrink-0 rtl:rotate-180' />
      )}
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function SubSurface(props: SubContentProps) {
  const choices = useChoices(() => props)
  const { class: classProp, className = classProp, selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, disabledKeys, disallowEmptySelection, ...rest } = props
  return (
    <Choices.Provider value={choices}>
      <DropdownMenuPrimitive.SubContent data-slot='dropdown-menu-sub-content'
        class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg', 'cn-dropdown-menu-sub-content', className)}
        {...rest}
      />
    </Choices.Provider>
  )
}
