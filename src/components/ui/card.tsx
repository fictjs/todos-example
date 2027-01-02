import type { JSX } from 'fict'
import { cn } from '~/lib/cn'

type DivProps = JSX.IntrinsicElements['div']
type HeadingProps = JSX.IntrinsicElements['h3']
type ParagraphProps = JSX.IntrinsicElements['p']
type CardProps = DivProps & { size?: 'default' | 'sm' }

export function Card(props: CardProps) {
  const { class: classProp, className = classProp, size = 'default', ...rest } = props
  return <div data-slot='card' data-size={size} class={cn('group/card flex min-w-0 flex-col has-data-[slot=card-footer]:pb-0', 'cn-card gap-(--card-spacing) rounded-xl border bg-card py-(--card-spacing) text-sm text-card-foreground shadow-sm has-[>img:first-child]:pt-0 [--card-spacing:--spacing(4)] data-[size=sm]:[--card-spacing:--spacing(3)]', className)} {...rest} />
}

export function CardHeader(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='card-header' class={cn('group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]', 'cn-card-header gap-1 rounded-t-xl px-(--card-spacing) [.border-b]:pb-(--card-spacing)', className)} {...rest} />
}

export function CardTitle(props: HeadingProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <h3 data-slot='card-title' class={cn('cn-font-heading', 'cn-card-title text-base leading-snug font-medium group-data-[size=sm]/card:text-sm', className)} {...rest} />
}

export function CardDescription(props: ParagraphProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <p data-slot='card-description' class={cn('cn-card-description text-sm text-muted-foreground', className)} {...rest} />
}

export function CardAction(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='card-action' class={cn('cn-card-action col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)} {...rest} />
}

export function CardContent(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='card-content' class={cn('cn-card-content px-(--card-spacing)', className)} {...rest} />
}

export function CardFooter(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='card-footer' class={cn('flex items-center', 'cn-card-footer rounded-b-xl border-t bg-muted/50 p-(--card-spacing)', className)} {...rest} />
}
