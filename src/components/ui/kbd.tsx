import type { JSX } from 'fict'
import { cn } from '~/lib/cn'

type KbdProps = JSX.IntrinsicElements['kbd']

export function Kbd(props: KbdProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <kbd data-slot='kbd' class={cn('inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 text-xs font-medium text-muted-foreground', 'cn-kbd', className)} {...rest} />
}

export function KbdGroup(props: KbdProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <kbd data-slot='kbd-group' class={cn('inline-flex items-center gap-1', 'cn-kbd-group', className)} {...rest} />
}
