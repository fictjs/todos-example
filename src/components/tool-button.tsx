import type { IconNode } from 'lucide'
import { Icon } from './icon'
import { Button } from './ui/button'
import { Tooltip, TooltipContent, TooltipPortal, TooltipTrigger } from './ui/tooltip'

export function ToolButton(props: {
  icon: IconNode
  label: string
  size?: number
  class?: string
  onClick: () => void
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          class={'icon-button ' + (props.class ?? '')}
          aria-label={props.label}
          onClick={props.onClick}
        >
          <Icon icon={props.icon} size={props.size} />
        </Button>
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent class="hint" sideOffset={7}>
          {props.label}
        </TooltipContent>
      </TooltipPortal>
    </Tooltip>
  )
}
