import { Label as LabelPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type LabelProps = Parameters<typeof LabelPrimitive.Root>[0]

export function Label(props: LabelProps) {
  const { class: className, ...rest } = props
  return <LabelPrimitive.Root class={cn('text-sm font-medium leading-none', className)} {...rest} />
}
