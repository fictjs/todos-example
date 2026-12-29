import { RadioGroup as RadioGroupPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type GroupProps = {
  class?: string
  [key: string]: unknown
}

type ItemProps = Parameters<typeof RadioGroupPrimitive.Item>[0] & {
  indicatorClass?: string
}

export function RadioGroup(props: GroupProps) {
  const { class: className, ...rest } = props
  return <RadioGroupPrimitive.Root class={cn('grid gap-2', className)} {...rest} />
}

export function RadioGroupItem(props: ItemProps) {
  const { class: className, indicatorClass, children, ...rest } = props
  return (
    <RadioGroupPrimitive.Item
      class={cn(
        'aspect-square h-4 w-4 rounded-full border border-primary text-primary ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...rest}
    >
      <RadioGroupPrimitive.Indicator class={cn('flex items-center justify-center', indicatorClass)}>
        {children ?? <span class='block h-2.5 w-2.5 rounded-full bg-current' />}
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}
