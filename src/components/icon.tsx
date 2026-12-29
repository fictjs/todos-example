import { jsx } from 'fict/jsx-runtime'
import type { IconNode } from 'lucide'

export function Icon(props: { icon: IconNode; size?: number; stroke?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={props.size ?? 18}
      height={props.size ?? 18}
      fill="none"
      stroke="currentColor"
      stroke-width={props.stroke ?? 1.8}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {props.icon.map(([tag, attrs]) => jsx(tag, attrs))}
    </svg>
  )
}
