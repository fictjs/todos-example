import type { JSX } from 'fict'
import { cn } from '~/lib/cn'

type TextareaProps = JSX.IntrinsicElements['textarea']

export function Textarea(props: TextareaProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <textarea data-slot='textarea'
      class={cn(
        'flex w-full min-w-0 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50', 'cn-textarea min-h-20 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm',
        className,
      )}
      {...rest}
    />
  )
}
