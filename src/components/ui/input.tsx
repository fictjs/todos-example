import type { JSX } from 'fict'
import { cn } from '~/lib/cn'

type InputProps = JSX.IntrinsicElements['input']

export function Input(props: InputProps) {
  const { class: classProp, className = classProp, type = 'text', ...rest } = props
  return (
    <input data-slot='input'
      type={type}
      class={cn(
        'w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50', 'cn-input flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:text-sm file:font-medium md:text-sm',
        className,
      )}
      {...rest}
    />
  )
}
