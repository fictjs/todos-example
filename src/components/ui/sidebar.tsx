import type { JSX } from 'fict'
import { cn } from '~/lib/cn'

type DivProps = JSX.IntrinsicElements['div']
type NavProps = JSX.IntrinsicElements['nav']
type ButtonProps = JSX.IntrinsicElements['button']
type AnchorProps = JSX.IntrinsicElements['a']

export function Sidebar(props: JSX.IntrinsicElements['aside']) {
  const { class: className, ...rest } = props
  return <aside class={cn('flex h-full w-72 flex-col border-r bg-background', className)} {...rest} />
}

export function SidebarHeader(props: DivProps) {
  const { class: className, ...rest } = props
  return <div class={cn('border-b px-4 py-3', className)} {...rest} />
}

export function SidebarContent(props: NavProps) {
  const { class: className, ...rest } = props
  return <nav class={cn('flex-1 space-y-1 overflow-auto p-3', className)} {...rest} />
}

export function SidebarFooter(props: DivProps) {
  const { class: className, ...rest } = props
  return <div class={cn('border-t p-3', className)} {...rest} />
}

export function SidebarSection(props: JSX.IntrinsicElements['section']) {
  const { class: className, ...rest } = props
  return <section class={cn('space-y-1', className)} {...rest} />
}

export function SidebarSectionTitle(props: DivProps) {
  const { class: className, ...rest } = props
  return <div class={cn('px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground', className)} {...rest} />
}

export function SidebarItem(props: ButtonProps) {
  const { class: className, ...rest } = props
  return (
    <button
      type='button'
      class={cn('flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-left transition-colors hover:bg-accent hover:text-accent-foreground', className)}
      {...rest}
    />
  )
}

export function SidebarLink(props: AnchorProps) {
  const { class: className, ...rest } = props
  return <a class={cn('flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground', className)} {...rest} />
}
