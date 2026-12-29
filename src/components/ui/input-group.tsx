import type { JSX } from 'fict'
import { cn } from '~/lib/cn'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Textarea } from '~/components/ui/textarea'

type DivProps = JSX.IntrinsicElements['div']
type SpanProps = JSX.IntrinsicElements['span']
type AddonProps = SpanProps & { align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end' }

type InputGroupInputProps = {
  class?: string
  [key: string]: unknown
}

export function InputGroup(props: DivProps) {
  const { class: className, ...rest } = props
  return <div class={cn('flex w-full items-stretch rounded-md border border-input bg-background', className)} {...rest} />
}

export function InputGroupAddon(props: AddonProps) {
  const { class: className, align = 'inline-start', ...rest } = props
  return <span data-slot='input-group-addon' data-align={align} class={cn('inline-flex items-center gap-2 px-2 text-sm text-muted-foreground', align === 'inline-end' && 'order-last', align.startsWith('block-') && 'w-full', className)} {...rest} />
}

export function InputGroupInput(props: InputGroupInputProps) {
  const { class: className, ...rest } = props
  return <Input class={cn('rounded-none border-0 shadow-none focus-visible:ring-0', className)} {...rest} />
}

export function InputGroupButton(props: InputGroupInputProps) {
  const { class: className, ...rest } = props
  return <Button type='button' variant='ghost' size='xs' class={cn('shadow-none', className)} {...rest} />
}

export function InputGroupText(props: SpanProps) {
  const { class: className, ...rest } = props
  return <span class={cn('flex items-center gap-2 text-sm text-muted-foreground', className)} {...rest} />
}

export function InputGroupTextarea(props: InputGroupInputProps) {
  const { class: className, ...rest } = props
  return <Textarea data-slot='input-group-control' class={cn('flex-1 resize-none rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0', className)} {...rest} />
}
