import { Star } from 'lucide'
import { Icon } from './icon'
import { Toggle } from './ui/toggle'

export function Priority(props: {
  active: boolean
  onChange: (value: boolean) => void
  labeled?: boolean
}) {
  const pressed = () => props.active
  const title = () => (props.labeled ? '重要任务' : props.active ? '取消重要' : '标为重要')
  return (
    <Toggle
      type="button"
      pressed={pressed}
      onPressedChange={props.onChange}
      class={props.labeled ? 'important-control star' : 'icon-button star'}
      title={title()}
      aria-label={title()}
    >
      <Icon icon={Star} size={props.labeled ? 17 : 18} />
      {props.labeled && <span>重要任务</span>}
    </Toggle>
  )
}
