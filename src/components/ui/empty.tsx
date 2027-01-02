import type { JSX } from 'fict'
import { cn } from '~/lib/cn'

type DivProps = JSX.IntrinsicElements['div']
type HeadingProps = JSX.IntrinsicElements['h3']
type ParagraphProps = JSX.IntrinsicElements['p']

export function Empty(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='empty' class={cn('flex min-h-40 flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center', 'cn-empty', className)} {...rest} />
}

export function EmptyHeader(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='empty-header' class={cn('flex max-w-sm flex-col items-center gap-2', 'cn-empty-header', className)} {...rest} />
}

export function EmptyMedia(props: DivProps & { variant?: 'default' | 'icon' }) {
  const { class: classProp, className = classProp, variant = 'default', ...rest } = props
  return <div data-slot='empty-icon' data-variant={variant} class={cn('flex shrink-0 items-center justify-center', 'cn-empty-media mb-2', variant === 'icon' ? 'cn-empty-media-icon size-10 rounded-lg bg-muted text-foreground [&_svg]:size-5' : 'cn-empty-media-default', className)} {...rest} />
}

export function EmptyTitle(props: HeadingProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <h3 data-slot='empty-title' class={cn('text-lg font-semibold', 'cn-empty-title', className)} {...rest} />
}

export function EmptyDescription(props: ParagraphProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <p data-slot='empty-description' class={cn('max-w-prose text-sm text-muted-foreground', 'cn-empty-description', className)} {...rest} />
}

export function EmptyAction(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='empty-action' class={cn('mt-4 flex items-center justify-center gap-2', className)} {...rest} />
}

export function EmptyContent(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='empty-content' class={cn('mt-4 flex w-full max-w-sm flex-col items-center gap-2', 'cn-empty-content', className)} {...rest} />
}
