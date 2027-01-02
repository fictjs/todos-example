import { Label as LabelPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

type LabelProps = Parameters<typeof LabelPrimitive.Root>[0]

export function Label(props: LabelProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <LabelPrimitive.Root data-slot='label' class={cn('flex items-center gap-2 leading-none select-none peer-disabled:opacity-50 peer-disabled:cursor-not-allowed', 'cn-label text-sm font-medium', className)} {...rest} />
}
