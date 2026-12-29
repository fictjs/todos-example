import { createSignal } from 'fict/advanced'
import { Check, ChevronLeft, ChevronRight, Image, Pencil, X } from 'lucide'
import type { Planner } from '~/lib/planner'
import { covers, formatDay, shiftDay, type Cover } from '~/lib/tasks'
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
  const options = Object.keys(covers) as Cover[]
  const current = () => props.current
  const choose = (value: string) => props.choose(value as Cover)
  return (
    <RadioGroup class="cover-grid" aria-label="清单封面" value={current} onValueChange={choose}>
      {options.map((theme) => (
        <RadioGroupItem
          key={theme}
          value={theme}
          data-cover={theme}
          title={covers[theme]}
          aria-label={covers[theme]}
        >
          <Icon icon={Check} size={14} stroke={2.8} />
        </RadioGroupItem>
      ))}
    </RadioGroup>
  )
}

export function CoverBanner({ app }: { app: Planner }) {
  const open = createSignal(false)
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
              label="编辑清单"
              icon={Pencil}
              size={17}
              onClick={() => app.editor({ kind: 'list', list: currentList()! })}
            />
          )}
        </div>
        {app.searching() ? (
          <div class="date-row">
            <span>“{app.query().trim()}”</span>
            <ToolButton icon={X} label="退出搜索" size={16} onClick={() => app.search('')} />
          </div>
        ) : app.view() === 'day' ? (
          <ButtonGroup class="date-row" attached={false} aria-label="切换日期">
            <DatePicker mode="navigate" day={app.day()} today={app.today()} onDay={navigate} />
            <ToolButton
              label="前一天"
              icon={ChevronLeft}
              size={16}
              onClick={() => navigate(shiftDay(app.day(), -1))}
            />
            <ToolButton
              label="后一天"
              icon={ChevronRight}
              size={16}
              onClick={() => navigate(shiftDay(app.day(), 1))}
            />
            {app.day() !== app.today() && (
              <Button variant="ghost" type="button" class="back-today" onClick={() => app.date('')}>
                今天
              </Button>
            )}
          </ButtonGroup>
        ) : (
          <div class="date-row">
            {app.view() === 'upcoming'
              ? formatDay(app.today(), app.today()) +
                ' 至 ' +
                formatDay(shiftDay(app.today(), 6), app.today())
              : formatDay(app.today(), app.today(), true)}
          </div>
        )}
        <div class="progress-line">
          <Progress
            aria-label="任务进度"
            class="progress-track"
            indicatorClass="progress-fill"
            value={completed}
            max={total}
          />
          <span>
            {app.done().length} / {app.visible().length} 已完成
          </span>
        </div>
      </CardContent>
      <Popover open={open} onOpenChange={open}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            class="icon-button change-cover"
            aria-label="更换封面"
            title="更换封面"
          >
            <Icon icon={Image} size={17} />
          </Button>
        </PopoverTrigger>
        <PopoverPortal>
          <PopoverContent
            class="floating cover-popup"
            aria-label="更换封面"
            align="end"
            sideOffset={7}
            collisionPadding={10}
          >
            <PopoverHeader>
              <PopoverTitle class="popup-label">更换封面</PopoverTitle>
            </PopoverHeader>
            <CoverChoices current={app.space().cover} choose={choose} />
          </PopoverContent>
        </PopoverPortal>
      </Popover>
    </Card>
  )
}
