import type { JSX } from 'fict'
import { Toggle as TogglePrimitive } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '~/lib/cn'

const toggleVariants = cva(
  ['inline-flex items-center justify-center outline-none transition-colors disabled:opacity-50 disabled:pointer-events-none', 'cn-toggle rounded-md text-sm font-medium ring-offset-background hover:bg-muted hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-[state=on]:bg-accent data-[state=on]:text-accent-foreground'],
  {
    variants: {
      variant: {
        default: 'cn-toggle-variant-default bg-transparent',
        outline: 'cn-toggle-variant-outline border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'cn-toggle-size-default h-9 px-3',
        sm: 'cn-toggle-size-sm h-8 px-2.5',
        lg: 'cn-toggle-size-lg h-10 px-3.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type NativeProps = Parameters<typeof TogglePrimitive.Root>[0]
type Selected = boolean | (() => boolean | undefined)
type SelectedProps = Omit<NativeProps, 'onChange'> & {
  isSelected?: Selected
  defaultSelected?: Selected
  onChange?: (selected: boolean) => void
} & ({ isSelected: Selected } | { defaultSelected: Selected })
type NativeSelectionProps = NativeProps & { isSelected?: never; defaultSelected?: never }
type SelectionProps = NativeSelectionProps | SelectedProps

function selectionEvents(props: SelectionProps) {
  if (props.isSelected !== undefined || props.defaultSelected !== undefined) {
    return {
      onPressedChange: (selected: boolean) => {
        if (props.onPressedChange) props.onPressedChange(selected)
        else props.onChange?.(selected === true)
      },
    }
  }
  return {
    get onChange() { return props.onChange },
    get onPressedChange() { return props.onPressedChange },
  }
}

type ToggleOptions = VariantProps<typeof toggleVariants> & {
  isDisabled?: NativeProps['disabled']
}

type ToggleProps = ToggleOptions & SelectionProps
export function Toggle(props: ToggleOptions & SelectedProps): JSX.Element
export function Toggle(props: ToggleOptions & NativeSelectionProps): JSX.Element
export function Toggle(props: ToggleProps): JSX.Element
export function Toggle(props: ToggleProps) {
  const events = selectionEvents(props)
  const {
    class: classProp, className = classProp, variant = 'default', size = 'default', children,
    isSelected, defaultSelected, isDisabled, onChange, onPressedChange, pressed, defaultPressed, disabled, ...rest
  } = props
  return (
    <TogglePrimitive.Root pressed={pressed ?? isSelected} defaultPressed={defaultPressed ?? defaultSelected}
      disabled={disabled ?? isDisabled} {...events} data-slot='toggle' data-size={size} data-variant={variant} class={cn(toggleVariants({ variant, size }), className)} {...rest}>
      {children}
    </TogglePrimitive.Root>
  )
}

export { toggleVariants }
