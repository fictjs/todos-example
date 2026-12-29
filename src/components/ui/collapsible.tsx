import type { FictNode } from 'fict'
import { Collapsible as CollapsiblePrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

export const Collapsible = CollapsiblePrimitive.Root

type GenericProps = {
  class?: string
  children?: FictNode
  [key: string]: unknown
}

export function CollapsibleTrigger(props: GenericProps) {
  const { class: className, ...rest } = props
  return <CollapsiblePrimitive.Trigger class={cn('inline-flex items-center justify-center text-sm font-medium', className)} {...rest} />
}

export function CollapsibleContent(props: GenericProps) {
  const { class: className, ...rest } = props
  return <CollapsiblePrimitive.Content class={cn('overflow-hidden text-sm', className)} {...rest} />
}
