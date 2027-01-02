import type { JSX } from 'fict'
import { RadioGroup as RadioGroupPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'
import { useRootDirection } from '~/components/ui/direction'

type NativeProps = Parameters<typeof RadioGroupPrimitive.Root>[0]
type SharedProps = Omit<NativeProps, 'onChange'> & {
  asChild?: boolean
  isDisabled?: NativeProps['disabled']
  isInvalid?: boolean
}
type ValueProps = SharedProps & {
  onValueChange?: never
  onChange?: NativeProps['onValueChange']
} & ({ value: NonNullable<NativeProps['value']> } | { defaultValue: NonNullable<NativeProps['defaultValue']> })
type EventProps = SharedProps & Pick<NativeProps, 'onChange'> & (
  | { onValueChange: NonNullable<NativeProps['onValueChange']> }
  | { value?: undefined; defaultValue?: undefined }
)
type GroupProps = ValueProps | EventProps | (SharedProps & { onChange?: never })
type ItemProps = Parameters<typeof RadioGroupPrimitive.Item>[0] & {
  indicatorClass?: string
  isDisabled?: NativeProps['disabled']
}

function radioEvents(props: GroupProps) {
  if (!props.onChange) return { get onValueChange() { return props.onValueChange } }
  if (!props.onValueChange && (props.value !== undefined || props.defaultValue !== undefined)) {
    return { get onValueChange() { return props.onChange } }
  }
  return { get onValueChange() { return props.onValueChange }, get onChange() { return props.onChange } }
}

export function RadioGroup(props: ValueProps): JSX.Element
export function RadioGroup(props: EventProps): JSX.Element
export function RadioGroup(props: GroupProps): JSX.Element
export function RadioGroup(props: GroupProps) {
  const direction = useRootDirection(() => props.dir)
  const events = radioEvents(props)
  const { class: classProp, className = classProp, disabled, isDisabled, isInvalid, onChange, onValueChange, ...rest } = props
  return <RadioGroupPrimitive.Root data-slot='radio-group' class={cn('grid gap-2', 'cn-radio-group', className)}
    disabled={disabled ?? isDisabled} aria-invalid={isInvalid} {...events} {...rest} dir={direction()} />
}

export function RadioGroupItem(props: ItemProps) {
  const { class: classProp, className = classProp, indicatorClass, children, disabled, isDisabled, ...rest } = props
  return (
    <RadioGroupPrimitive.Item data-slot='radio-group-item' disabled={disabled ?? isDisabled}
      class={cn(
        'aspect-square h-4 w-4 rounded-full border border-primary text-primary ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        'cn-radio-group-item',
        className,
      )}
      {...rest}
    >
      <RadioGroupPrimitive.Indicator data-slot='radio-group-indicator' class={cn('relative flex items-center justify-center data-[state=unchecked]:hidden', 'cn-radio-group-indicator', indicatorClass)}>
        {children ?? <span class='cn-radio-group-indicator-icon block h-2.5 w-2.5 rounded-full bg-current' />}
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}
