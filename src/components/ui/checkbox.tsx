import type { JSX } from 'fict'
import { Checkbox as CheckboxPrimitive } from '@fictjs/radix-ui'
import { CheckIcon, MinusIcon } from '~/lib/component-icons'

import { cn } from '~/lib/cn'

type NativeProps = Parameters<typeof CheckboxPrimitive.Root>[0]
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
      onCheckedChange: (selected: boolean | 'indeterminate') => {
        if (props.onCheckedChange) props.onCheckedChange(selected)
        else props.onChange?.(selected === true)
      },
    }
  }
  return {
    get onChange() { return props.onChange },
    get onCheckedChange() { return props.onCheckedChange },
  }
}

type CheckboxOptions = {
  isDisabled?: NativeProps['disabled']
  isInvalid?: boolean
  indeterminate?: Selected
  isIndeterminate?: Selected
  indicatorClass?: string
}

type CheckboxProps = CheckboxOptions & SelectionProps
export function Checkbox(props: CheckboxOptions & SelectedProps): JSX.Element
export function Checkbox(props: CheckboxOptions & NativeSelectionProps): JSX.Element
export function Checkbox(props: CheckboxProps): JSX.Element
export function Checkbox(props: CheckboxProps) {
  const events = selectionEvents(props)
  const {
    class: classProp, className = classProp, indicatorClass, children,
    isSelected, defaultSelected, isIndeterminate, isDisabled, isInvalid, onChange, onCheckedChange,
    checked = isSelected, indeterminate = isIndeterminate, disabled, defaultChecked, ...rest
  } = props
  const state = () => {
    if (typeof indeterminate === 'function' ? indeterminate() : indeterminate) return 'indeterminate' as const
    return typeof checked === 'function' ? checked() : checked
  }

  return (
    <CheckboxPrimitive.Root data-slot='checkbox' checked={state}
      defaultChecked={defaultChecked ?? defaultSelected} disabled={disabled ?? isDisabled}
      aria-invalid={isInvalid} {...events}
      class={cn(
        'group/checkbox peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        'cn-checkbox',
        className,
      )}
      {...rest}
    >
      <CheckboxPrimitive.Indicator data-slot='checkbox-indicator' class={cn('flex items-center justify-center text-[10px]', 'cn-checkbox-indicator', indicatorClass)}>
        {children ?? (
          <>
            <CheckIcon class='size-3.5 group-data-[state=indeterminate]/checkbox:hidden' />
            <MinusIcon class='hidden size-3.5 group-data-[state=indeterminate]/checkbox:inline' />
          </>
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
