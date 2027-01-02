import { useI18n, useTranslations } from '@fictjs/i18n'
import { onDestroy } from 'fict'
import { createSignal } from 'fict/advanced'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3, List, X } from 'lucide'
import { isMobile, subscribeIsMobile } from '~/lib/hooks/is-mobile'
import { useDayLabels } from '~/lib/i18n'
import { dayKey, relativeDay, shiftDay, type TaskList } from '~/lib/tasks'
import { focusChoice } from './choice-focus'
import { Icon } from './icon'
import { Button } from './ui/button'
import { ButtonGroup } from './ui/button-group'
import {
  Calendar,
  CalendarDayButton,
  type CalendarDayProps,
  CalendarGrid,
  CalendarHeader,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarTitle,
} from './ui/calendar'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
} from './ui/drawer'
import { Popover, PopoverContent, PopoverPortal, PopoverTrigger } from './ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger } from './ui/select'
import { Separator } from './ui/separator'

const digits = (total: number) => Array.from({ length: total }, (_, i) => String(i).padStart(2, '0'))
const hours = digits(24)
const minutes = digits(60)

// A modal hides any existing portal hosts outside it, even those that are empty.
// Mount the menu only when the user opens it inside the drawer or editor.
function PickerOptions(props: Parameters<typeof SelectContent>[0] & { open: () => boolean }) {
  const { open, ...content } = props
  return open() ? <SelectContent {...content} /> : null
}

function TimeUnit(props: {
  label: string
  value: string
  choices: string[]
  onChange: (value: string) => void
}) {
  const t = useTranslations()
  const open = createSignal(false)
  const current = () => props.value
  return (
    <Select open={open} onOpenChange={open} value={current} onValueChange={props.onChange}>
      <SelectTrigger
        title={props.label}
        class="picker-trigger time-unit"
        aria-label={t('fieldValue', { field: props.label, value: props.value || t('unset') })}
      >
        <span>{props.value || '--'}</span>
      </SelectTrigger>
      <PickerOptions
        open={open}
        aria-label={props.label}
        onOpenAutoFocus={focusChoice}
        class="choice-panel numbers"
        position="popper"
        sideOffset={4}
        collisionPadding={10}
        align="center"
      >
        {props.choices.map((value) => (
          <SelectItem key={value} value={value}>
            {value}
          </SelectItem>
        ))}
      </PickerOptions>
    </Select>
  )
}

export function TimePicker(props: { time: string; onChange: (value: string) => void }) {
  const t = useTranslations()
  const hour = () => props.time.slice(0, 2)
  const minute = () => props.time.slice(3)
  const setHour = (value: string) => props.onChange(value + ':' + (minute() || '00'))
  const setMinute = (value: string) => props.onChange((hour() || '00') + ':' + value)
  return (
    <div class="time-fields" role="group" aria-label={t('time')}>
      <TimeUnit label={t('hour')} value={hour()} choices={hours} onChange={setHour} />
      <span aria-hidden="true">:</span>
      <TimeUnit label={t('minute')} value={minute()} choices={minutes} onChange={setMinute} />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={t('clearTime')}
        title={t('clearTime')}
        class="icon-button remove-time"
        disabled={!props.time}
        onClick={() => props.onChange('')}
      >
        <Icon icon={X} size={15} />
      </Button>
    </div>
  )
}

type DatePickerProps = {
  today: string
  day: string
  time?: string
  onDay: (day: string) => void
  onTime?: (time: string) => void
  mode: 'editor' | 'quick' | 'navigate'
}

// A date-only ISO string is parsed as UTC by Date. Keep the selected local day.
const localDate = (value: string) => new Date(value + 'T12:00')

function DayButton(props: CalendarDayProps) {
  const date = props.day instanceof Date ? props.day : props.day.date
  return (
    <CalendarDayButton
      {...props}
      aria-label={date.toLocaleDateString(props.locale, { dateStyle: 'full' })}
    />
  )
}

const outsideCalendar = (day: Date) => day.getFullYear() < 1 || day.getFullYear() > 9999

// A nested picker is portaled outside its parent. For touch input Radix checks
// the original pointer target after click, when the option may already be detached.
export function keepPickerOpen(event: Event) {
  const target = event.target
  if (!(target instanceof Element)) return
  const touch = event instanceof CustomEvent && event.detail?.originalEvent?.pointerType === 'touch'
  if (target.closest('.choice-panel, .date-popup') || (touch && !target.isConnected))
    event.preventDefault()
}

export function DatePicker(props: DatePickerProps) {
  const { t, locale } = useI18n()
  const { date, dayTitle } = useDayLabels()
  const smallScreen = '(max-width: 760px), (max-height: 680px)'
  const drawer = createSignal(isMobile(smallScreen))
  onDestroy(subscribeIsMobile(drawer, smallScreen))
  const open = createSignal(false)
  const month = createSignal(localDate(props.day || props.today))
  const selected = () => (props.day ? localDate(props.day) : null)
  const quick = props.mode === 'quick'
  const navigating = props.mode === 'navigate'
  const title = () => (navigating ? t('jump') : quick ? t('schedule') : t('date'))
  const label = () => {
    if (!props.day) return t('noDate')
    if (quick) return dayTitle(props.day, props.today)
    return date(props.day, props.today, navigating)
  }
  const shortLabel = () => {
    const value = label()
    if (
      !quick ||
      !props.day ||
      !drawer() ||
      relativeDay(props.day, props.today) ||
      props.day.slice(0, 4) === props.today.slice(0, 4)
    )
      return value
    return locale() === 'zh-CN'
      ? props.day.split('-').map(Number).join('/')
      : localDate(props.day).toLocaleDateString('en-US')
  }
  const display = () => shortLabel() + (props.time ? ' ' + props.time : '')
  const toggle = (value: boolean) => {
    if (value) month(localDate(props.day || props.today))
    open(value)
  }
  const pick = (value: string) => {
    props.onDay(value)
    month(localDate(value || props.today))
    if (!quick) open(false)
  }
  const select = (value: Date | null) => pick(value ? dayKey(value) : '')
  const trigger = () => (
    <Button
      type="button"
      variant="ghost"
      title={title()}
      aria-label={t('fieldValue', { field: title(), value: display() })}
      class={quick ? 'quick-chip date-chip' : navigating ? 'navigate-date' : 'picker-trigger date-field'}
    >
      {!navigating && <Icon icon={CalendarDays} size={17} />}
      <span>{shortLabel()}</span>
      {props.time && <time dateTime={props.time}>{props.time}</time>}
      {props.mode === 'editor' && <Icon icon={ChevronDown} size={14} />}
    </Button>
  )
  const panel = () => (
    <>
      <ButtonGroup attached={false} class="day-presets" aria-label={t('presets')}>
        <Button
          type="button"
          variant="ghost"
          aria-pressed={props.day === props.today}
          onClick={() => pick(props.today)}
        >
          {t('today')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          aria-pressed={props.day === shiftDay(props.today, 1)}
          onClick={() => pick(shiftDay(props.today, 1))}
        >
          {t('tomorrow')}
        </Button>
        {navigating ? (
          <Button type="button" variant="ghost" onClick={() => pick(shiftDay(props.today, 7))}>
            {t('nextWeek')}
          </Button>
        ) : (
          <Button type="button" variant="ghost" aria-pressed={!props.day} onClick={() => pick('')}>
            {t('noDate')}
          </Button>
        )}
      </ButtonGroup>
      <Calendar
        disabled={outsideCalendar}
        class="date-calendar"
        locale={locale}
        weekStartsOn={1}
        fixedWeeks
        components={{ DayButton }}
        value={selected}
        month={month}
        onMonthChange={month}
        onValueChange={select}
      >
        <CalendarHeader>
          <CalendarPrevButton
            aria-label={t('prevMonth')}
            disabled={month().getFullYear() === 1 && month().getMonth() === 0}
          >
            <Icon icon={ChevronLeft} size={16} />
          </CalendarPrevButton>
          <CalendarTitle aria-live="polite" />
          <CalendarNextButton
            aria-label={t('nextMonth')}
            disabled={month().getFullYear() === 9999 && month().getMonth() === 11}
          >
            <Icon icon={ChevronRight} size={16} />
          </CalendarNextButton>
        </CalendarHeader>
        <CalendarGrid aria-label={t('chooseDate')} />
      </Calendar>
      {props.onTime && (
        <>
          <Separator />
          <div class="schedule-actions">
            <span class="time-caption">
              <Icon icon={Clock3} size={15} />
              {t('time')}
            </span>
            <TimePicker time={props.time || ''} onChange={props.onTime} />
            <Button type="button" class="primary" size="sm" onClick={() => open(false)}>
              {t('confirm')}
            </Button>
          </div>
        </>
      )}
    </>
  )
  return (
    <>
      {drawer() ? (
        <Drawer open={open} onOpenChange={toggle} showSwipeHandle={false}>
          <DrawerTrigger asChild>{trigger()}</DrawerTrigger>
          <DrawerPortal>
            <DrawerContent
              class="date-popup date-drawer"
              aria-modal="true"
              onInteractOutside={keepPickerOpen}
            >
              <DrawerHeader class="date-heading">
                <DrawerTitle>{title()}</DrawerTitle>
                <DrawerDescription class="sr-only">{t('dateHint')}</DrawerDescription>
                <DrawerClose asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    class="icon-button"
                    aria-label={t('closeDate')}
                  >
                    <Icon icon={X} size={18} />
                  </Button>
                </DrawerClose>
              </DrawerHeader>
              {panel()}
            </DrawerContent>
          </DrawerPortal>
        </Drawer>
      ) : (
        <Popover open={open} onOpenChange={toggle}>
          <PopoverTrigger asChild>{trigger()}</PopoverTrigger>
          <PopoverPortal>
            <PopoverContent
              onInteractOutside={keepPickerOpen}
              class="floating date-popup"
              sideOffset={8}
              align={quick ? 'end' : 'start'}
              collisionPadding={10}
              aria-label={title()}
            >
              {panel()}
            </PopoverContent>
          </PopoverPortal>
        </Popover>
      )}
    </>
  )
}

const none = '__none__'
export function ListPicker(props: {
  lists: TaskList[]
  id: string
  compact?: boolean
  onChange: (id: string) => void
}) {
  const t = useTranslations()
  const open = createSignal(false)
  const list = () => props.lists.find((item) => item.id === props.id)
  const value = () => list()?.id || none
  const choose = (id: string) => props.onChange(id === none ? '' : id)
  const title = () => (props.compact ? t('chooseList') : t('taskList'))
  return (
    <Select open={open} onOpenChange={open} value={value} onValueChange={choose}>
      <SelectTrigger
        class={props.compact ? 'quick-chip list-chip' : 'picker-trigger list-field'}
        title={title()}
        aria-label={t('fieldValue', { field: title(), value: list()?.name || t('unlisted') })}
      >
        {list() ? (
          <span class="marker" data-color={list()?.color}>
            <i />
          </span>
        ) : (
          <Icon icon={List} size={17} />
        )}
        <span class="list-name">{list()?.name || (props.compact ? t('list') : t('unlisted'))}</span>
      </SelectTrigger>
      <PickerOptions
        open={open}
        aria-label={title()}
        onOpenAutoFocus={focusChoice}
        class="choice-panel list-choices"
        position="popper"
        align="end"
        collisionPadding={10}
        sideOffset={6}
      >
        <SelectItem value={none}>
          <span class="list-option">
            <Icon icon={List} size={16} />
            {t('unlisted')}
          </span>
        </SelectItem>
        {props.lists.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            <span class="list-option">
              <span class="marker" data-color={item.color}>
                <i />
              </span>
              {item.name}
            </span>
          </SelectItem>
        ))}
      </PickerOptions>
    </Select>
  )
}
