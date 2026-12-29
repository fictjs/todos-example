import type { FictNode } from 'fict'
import { Form as FormPrimitive } from '@fictjs/radix-ui'

import { cn } from '~/lib/cn'

export const Form = FormPrimitive.Root
export const FormField = FormPrimitive.Field

type GenericProps = {
  class?: string
  children?: FictNode
  [key: string]: unknown
}

export function FormLabel(props: GenericProps) {
  const { class: className, ...rest } = props
  return <FormPrimitive.Label class={cn('text-sm font-medium leading-none', className)} {...rest} />
}

export function FormControl(props: GenericProps) {
  const { class: className, ...rest } = props
  return <FormPrimitive.Control class={cn('w-full', className)} {...rest} />
}

export function FormDescription(props: GenericProps) {
  const { class: className, ...rest } = props
  return <p class={cn('text-[0.8rem] text-muted-foreground', className)} {...rest} />
}

export function FormMessage(props: GenericProps) {
  const { class: className, ...rest } = props
  return <FormPrimitive.Message class={cn('text-[0.8rem] font-medium text-destructive', className)} {...rest} />
}
