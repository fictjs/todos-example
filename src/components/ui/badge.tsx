import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '~/lib/cn'

const badgeVariants = cva(
  ['group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none', 'cn-badge gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-[color,box-shadow] [&>svg]:size-3'],
  {
    variants: {
      variant: {
        default: 'cn-badge-variant-default border-transparent bg-primary text-primary-foreground hover:bg-primary/80',
        secondary: 'cn-badge-variant-secondary border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive: 'cn-badge-variant-destructive border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80',
        outline: 'cn-badge-variant-outline text-foreground',
        ghost: 'cn-badge-variant-ghost border-transparent hover:bg-accent hover:text-accent-foreground',
        link: 'cn-badge-variant-link border-transparent text-primary underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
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

type DefaultBadgeProps = VariantProps<typeof badgeVariants> & (
  | (JSX.IntrinsicElements['span'] & { asChild?: false })
  | (Parameters<typeof Slot.Root>[0] & { asChild: true; render?: never })
)
type RenderBadgeProps = VariantProps<typeof badgeVariants> & JSX.IntrinsicElements['div'] & Required<RenderTarget> & { asChild?: false }
export type BadgeProps = DefaultBadgeProps | RenderBadgeProps

export function Badge(props: RenderBadgeProps): JSX.Element
export function Badge(props: DefaultBadgeProps): JSX.Element
export function Badge(props: BadgeProps): JSX.Element
export function Badge(props: BadgeProps) {
  if (props.asChild || 'render' in props) {
    const { asChild, render, class: classProp, className = classProp, variant = 'default', ...rest } = props
    const classValue = cn(badgeVariants({ variant }), className)
    return <Slot.Root class={classValue} data-slot='badge' data-variant={variant} {...rest}>{asChild ? props.children : renderChild(render ?? <span />, () => props.children)}</Slot.Root>
  }

  const { asChild, class: classProp, className = classProp, variant = 'default', ...rest } = props
  const classValue = cn(badgeVariants({ variant }), className)
  return <span class={classValue} data-slot='badge' data-variant={variant} {...rest} />
}

export { badgeVariants }
