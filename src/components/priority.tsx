import { useTranslations } from '@fictjs/i18n'
import { Star } from 'lucide'
import { Icon } from './icon'
import { Toggle } from './ui/toggle'

export function Priority(props: {
  active: boolean
  onChange: (value: boolean) => void
  labeled?: boolean
}) {
  const t = useTranslations()
  const pressed = () => props.active
  const title = () =>
    props.labeled ? t('important') : props.active ? t('unmarkImportant') : t('markImportant')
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
      {props.labeled && <span>{t('important')}</span>}
    </Toggle>
  )
}
