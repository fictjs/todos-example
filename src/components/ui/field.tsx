import type { JSX } from 'fict'
import { cn } from '~/lib/cn'
import { Label } from '~/components/ui/label'

type DivProps = JSX.IntrinsicElements['div']
type ParagraphProps = JSX.IntrinsicElements['p']
type FieldsetProps = JSX.IntrinsicElements['fieldset']
type LegendProps = JSX.IntrinsicElements['legend']

export function Field(props: DivProps & { orientation?: 'vertical' | 'horizontal' | 'responsive' }) {
  const { class: classProp, className = classProp, orientation = 'vertical', ...rest } = props
  return <div data-slot='field' data-orientation={orientation} class={cn('group/field grid min-w-0 grid-cols-1 gap-2', orientation === 'horizontal' && 'grid-cols-[auto_1fr] items-center', orientation === 'responsive' && 'grid-cols-1 sm:grid-cols-[1fr_2fr] sm:items-center', 'cn-field', className)} {...rest} />
}

export function FieldLabel(props: JSX.IntrinsicElements['label']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Label data-slot='field-label' class={cn('cn-field-label', className)} {...rest} />
}

export function FieldControl(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='field-control' class={cn('grid gap-1', className)} {...rest} />
}

export function FieldDescription(props: ParagraphProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <p data-slot='field-description' class={cn('text-xs text-muted-foreground', 'cn-field-description', className)} {...rest} />
}

export function FieldTitle(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='field-title' class={cn('flex items-center gap-2 text-sm leading-snug font-medium', 'cn-field-title', className)} {...rest} />
}

type FieldErrorProps = DivProps & { errors?: readonly ({ message?: string } | null | undefined)[] }

export function FieldError(props: FieldErrorProps) {
  const { class: classProp, className = classProp, children, errors, ...rest } = props
  const messages = () => Array.from(new Set((errors ?? []).flatMap(error => error?.message ? [error.message] : [])))
  const content = () => children ?? (messages().length > 1
    ? <ul class='ms-4 flex list-disc flex-col gap-1'>{messages().map(message => <li key={message}>{message}</li>)}</ul>
    : messages()[0])
  return content() ? (
    <div role='alert' data-slot='field-error' class={cn('text-sm font-normal text-destructive', 'cn-field-error', className)} {...rest}>
      {content()}
    </div>
  ) : null
}

export function FieldSet(props: FieldsetProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <fieldset data-slot='field-set' class={cn('grid gap-4', 'cn-field-set', className)} {...rest} />
}

export function FieldLegend(props: LegendProps & { variant?: 'legend' | 'label' }) {
  const { class: classProp, className = classProp, variant = 'legend', ...rest } = props
  return <legend data-slot='field-legend' data-variant={variant} class={cn(variant === 'legend' ? 'text-base font-semibold' : 'text-sm font-medium', 'cn-field-legend', className)} {...rest} />
}

export function FieldGroup(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='field-group' class={cn('group/field-group grid grid-cols-1 gap-4', 'cn-field-group', className)} {...rest} />
}

export function FieldContent(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='field-content' class={cn('grid gap-1', 'cn-field-content', className)} {...rest} />
}

export function FieldSeparator(props: DivProps) {
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <div role='separator' data-slot='field-separator' data-content={!!children} class={cn('relative my-2 flex items-center justify-center text-xs', 'cn-field-separator', className)} {...rest}>
      <span class='absolute inset-x-0 h-px bg-border' />
      {children ? <span data-slot='field-separator-content' class={cn('relative bg-background px-2 text-muted-foreground', 'cn-field-separator-content')}>{children}</span> : null}
    </div>
  )
}
