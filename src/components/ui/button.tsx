import { createMemo, type JSX } from 'fict'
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

const buttonVariants = cva(
  ['group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0', 'cn-button gap-2 rounded-md text-sm font-medium transition-colors [&_svg:not([class*=size-])]:size-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'],
  {
    variants: {
      variant: {
        default: 'cn-button-variant-default bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive: 'cn-button-variant-destructive bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline: 'cn-button-variant-outline border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary: 'cn-button-variant-secondary bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'cn-button-variant-ghost hover:bg-accent hover:text-accent-foreground',
        link: 'cn-button-variant-link text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'cn-button-size-default h-9 px-4 py-2',
        xs: 'cn-button-size-xs h-6 rounded-md px-2 text-xs',
        sm: 'cn-button-size-sm h-8 rounded-md px-3 text-xs',
        lg: 'cn-button-size-lg h-10 rounded-md px-8',
        icon: 'cn-button-size-icon h-9 w-9',
        'icon-xs': 'cn-button-size-icon-xs h-6 w-6 rounded-md',
        'icon-sm': 'cn-button-size-icon-sm h-8 w-8 rounded-md',
        'icon-lg': 'cn-button-size-icon-lg h-10 w-10 rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type PressProps<T extends 'button' | 'div'> = {
  isDisabled?: boolean
  onPress?: JSX.IntrinsicElements[T]['onClick']
}

type DefaultButtonProps = VariantProps<typeof buttonVariants> & (
  | (JSX.IntrinsicElements['button'] & PressProps<'button'> & { asChild?: false })
  | (Parameters<typeof Slot.Root>[0] & PressProps<'div'> & { asChild: true; disabled?: boolean })
)

type RenderButtonProps = VariantProps<typeof buttonVariants> & JSX.IntrinsicElements['div'] & PressProps<'div'> & Required<RenderTarget> & {
  asChild?: false
  nativeButton?: boolean
  disabled?: boolean
  type?: JSX.IntrinsicElements['button']['type']
}
export type ButtonProps = DefaultButtonProps | RenderButtonProps

function pressHandler<E extends Event>(click?: (event: E) => void, press?: (event: E) => void) {
  if (!press) return click
  return (event: E) => {
    click?.(event)
    if (!event.defaultPrevented) press(event)
  }
}

function preventPress(event: Event) {
  event.preventDefault()
  event.stopPropagation()
}

function RenderButton(props: RenderButtonProps) {
  const {
    render, nativeButton = true, asChild, class: classProp, className = classProp, variant = 'default', size = 'default',
    children, onPress, onClick, isDisabled, disabled = isDisabled, tabIndex, onClickCapture, ...rest
  } = props
  const styles = cn(buttonVariants({ variant, size }), className)
  if (nativeButton || render == null) {
    return (
      <Slot.Root class={styles} data-slot='button' data-variant={variant} data-size={size} {...rest}
        {...{ disabled }} tabIndex={disabled ? -1 : tabIndex} aria-disabled={disabled || undefined}
        onClickCapture={disabled ? preventPress : onClickCapture} onClick={pressHandler(onClick, onPress)}
      >{renderChild(render ?? <button />, () => children)}</Slot.Root>
    )
  }
  const { type, onKeyDown, onKeyUp, ...host } = rest
  return (
    <Slot.Root
      class={styles} data-slot='button' data-variant={variant} data-size={size}
      role='button' tabIndex={disabled ? -1 : tabIndex ?? 0} aria-disabled={disabled || undefined}
      {...host}
      onClick={pressHandler(onClick, onPress)}
      onClickCapture={disabled ? preventPress : onClickCapture}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (event.defaultPrevented || disabled || event.target !== event.currentTarget) return
        if (event.key === ' ') event.preventDefault()
        if (event.key === 'Enter' && !event.currentTarget.matches('a[href], button')) {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
      onKeyUp={event => {
        onKeyUp?.(event)
        if (event.key === ' ' && !event.defaultPrevented && !disabled && event.target === event.currentTarget) event.currentTarget.click()
      }}
    >{renderChild(render, () => children)}</Slot.Root>
  )
}

type NativeButtonProps = Extract<DefaultButtonProps, { asChild?: false }>
type SlottedButtonProps = Extract<DefaultButtonProps, { asChild: true }>

function NativeButton(props: NativeButtonProps) {
  const { asChild, class: classProp, className = classProp, variant = 'default', size = 'default',
    onPress, onClick, disabled, isDisabled, ...rest } = props
  return <button class={cn(buttonVariants({ variant, size }), className)} data-slot='button' data-variant={variant} data-size={size}
    disabled={disabled ?? isDisabled} onClick={pressHandler(onClick, onPress)} {...rest} />
}

function SlottedButton(props: SlottedButtonProps) {
  const { asChild, class: classProp, className = classProp, variant = 'default', size = 'default',
    onPress, onClick, onClickCapture, isDisabled, disabled = isDisabled, tabIndex, ...rest } = props
  return <Slot.Root class={cn(buttonVariants({ variant, size }), className)} data-slot='button' data-variant={variant} data-size={size}
    {...{ disabled }} tabIndex={disabled ? -1 : tabIndex} aria-disabled={disabled || undefined}
    onClickCapture={disabled ? preventPress : onClickCapture} onClick={pressHandler(onClick, onPress)} {...rest} />
}

export function Button(props: RenderButtonProps): JSX.Element
export function Button(props: DefaultButtonProps): JSX.Element
export function Button(props: ButtonProps): JSX.Element
export function Button(props: ButtonProps) {
  // A wrapper may create a fresh props object on every aria or data change.
  // Only switch elements when the actual rendering mode changes.
  const host = createMemo(() => 'render' in props ? 'render' : props.asChild ? 'slot' : 'native')
  if (host() === 'render') return <RenderButton {...props as RenderButtonProps} />
  if (host() === 'slot') return <SlottedButton {...props as SlottedButtonProps} />
  return <NativeButton {...props as NativeButtonProps} />
}

export { buttonVariants }

export function LinkButton(props: JSX.IntrinsicElements['a'] & VariantProps<typeof buttonVariants>) {
  const { class: classProp, className = classProp, variant = 'default', size = 'default', ...rest } = props
  return <a data-slot='button' data-variant={variant} data-size={size} class={cn(buttonVariants({ variant, size }), className)} {...rest} />
}
