import { useTranslations } from '@fictjs/i18n'
import { createSignal } from 'fict/advanced'
import { Check, ChevronLeft, ChevronRight, Image, Pencil, X } from 'lucide'
import type { Planner } from '~/lib/planner'
import { useDayLabels } from '~/lib/i18n'
import { covers, shiftDay, type Cover } from '~/lib/tasks'
import { Icon } from './icon'
import { DatePicker } from './pickers'
import { ToolButton } from './tool-button'
import { Button } from './ui/button'
import { ButtonGroup } from './ui/button-group'
import { Card, CardContent } from './ui/card'
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverPortal,
  PopoverTitle,
  PopoverTrigger,
} from './ui/popover'
import { Progress } from './ui/progress'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'

export function CoverChoices(props: { current: Cover; choose: (value: Cover) => void }) {
  const t = useTranslations()
  const current = () => props.current
  const choose = (value: string) => props.choose(value as Cover)
  return (
    <RadioGroup class="cover-grid" aria-label={t('cover')} value={current} onValueChange={choose}>
      {covers.map((theme) => (
        <RadioGroupItem
          key={theme}
          value={theme}
          data-cover={theme}
          title={t(theme)}
          aria-label={t(theme)}
        >
          <Icon icon={Check} size={14} stroke={2.8} />
        </RadioGroupItem>
      ))}
    </RadioGroup>
  )
}

export function CoverBanner({ app }: { app: Planner }) {
  const t = useTranslations()
  const open = createSignal(false)
  const { date } = useDayLabels()
  const completed = () => app.done().length
  const total = () => app.visible().length || 1
  const choose = (theme: Cover) => {
    app.profile(app.space().name, theme)
    open(false)
  }
  const navigate = (day: string) => {
    if (day >= '0001-01-01' && day <= '9999-12-31' && day.length === 10)
      app.date(day === app.today() ? '' : day)
  }
  const currentList = () => app.getList(app.selectedList())
  return (
    <Card class="hero" data-cover={app.space().cover}>
      <CardContent class="hero-copy">
        <div class="headline">
          <h1 title={app.heading()}>{app.heading()}</h1>
          {!app.searching() && currentList() && (
            <ToolButton
              label={t('editList')}
              icon={Pencil}
              size={17}
              onClick={() => app.editor({ kind: 'list', list: currentList()! })}
            />
          )}
        </div>
        {app.searching() ? (
          <div class="date-row">
            <span>“{app.query().trim()}”</span>
            <ToolButton icon={X} label={t('exitSearch')} size={16} onClick={() => app.search('')} />
          </div>
        ) : app.view() === 'day' ? (
          <ButtonGroup class="date-row" attached={false} aria-label={t('changeDay')}>
            <DatePicker mode="navigate" day={app.day()} today={app.today()} onDay={navigate} />
            <ToolButton
              label={t('previousDay')}
              icon={ChevronLeft}
              size={16}
              onClick={() => navigate(shiftDay(app.day(), -1))}
            />
            <ToolButton
              label={t('nextDay')}
              icon={ChevronRight}
              size={16}
              onClick={() => navigate(shiftDay(app.day(), 1))}
            />
            {app.day() !== app.today() && (
              <Button variant="ghost" type="button" class="back-today" onClick={() => app.date('')}>
                {t('today')}
              </Button>
            )}
          </ButtonGroup>
        ) : (
          <div class="date-row">
            {app.view() === 'upcoming'
              ? t('range', {
                  start: date(app.today(), app.today()),
                  end: date(shiftDay(app.today(), 6), app.today()),
                })
              : date(app.today(), app.today(), true)}
          </div>
        )}
        <div class="progress-line">
          <Progress
            aria-label={t('progress')}
            class="progress-track"
            indicatorClass="progress-fill"
            value={completed}
            max={total}
          />
          <span>{t('progressLabel', { done: app.done().length, total: app.visible().length })}</span>
        </div>
      </CardContent>
      <Popover open={open} onOpenChange={open}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            class="icon-button change-cover"
            aria-label={t('changeCover')}
            title={t('changeCover')}
          >
            <Icon icon={Image} size={17} />
          </Button>
        </PopoverTrigger>
        <PopoverPortal>
          <PopoverContent
            class="floating cover-popup"
            aria-label={t('changeCover')}
            align="end"
            sideOffset={7}
            collisionPadding={10}
          >
            <PopoverHeader>
              <PopoverTitle class="popup-label">{t('changeCover')}</PopoverTitle>
            </PopoverHeader>
            <CoverChoices current={app.space().cover} choose={choose} />
          </PopoverContent>
        </PopoverPortal>
      </Popover>
    </Card>
  )
}
