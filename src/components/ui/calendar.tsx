import { createContext, useContext } from 'fict'
import type { FictNode } from 'fict'
import { createSignal } from 'fict/advanced'

import { cn } from '~/lib/cn'

type DateLike = Date | string | null | undefined
type MaybeAccessor<T> = T | (() => T)
export type CalendarDateRange = { from?: Date; to?: Date }
type CalendarSelection = Date | CalendarDateRange | null
type CalendarDayModifiers = {
  selected: boolean
  rangeStart: boolean
  rangeMiddle: boolean
  rangeEnd: boolean
  outside: boolean
  disabled: boolean
}

type CalendarProps = {
  class?: string
  value?: MaybeAccessor<DateLike>
  defaultValue?: DateLike
  onValueChange?: (value: Date | null) => void
  mode?: 'single' | 'range'
  selected?: MaybeAccessor<DateLike | CalendarDateRange>
  defaultSelected?: DateLike | CalendarDateRange
  onSelect?: (value: Date | CalendarDateRange | undefined) => void
  month?: MaybeAccessor<DateLike>
  defaultMonth?: DateLike
  onMonthChange?: (month: Date) => void
  locale?: MaybeAccessor<string>
  weekStartsOn?: MaybeAccessor<number>
  showOutsideDays?: MaybeAccessor<boolean>
  numberOfMonths?: number
  captionLayout?: 'label' | 'dropdown'
  showWeekNumber?: boolean
  fixedWeeks?: boolean
  disabled?: ((date: Date) => boolean) | Date[]
  dayContent?: (date: Date, modifiers: CalendarDayModifiers) => FictNode
  children?: FictNode
  [key: string]: unknown
}

type CalendarContextValue = {
  selection: () => CalendarSelection
  setSelection: (value: Date) => void
  mode: 'single' | 'range'
  month: () => Date
  setMonth: (month: Date) => void
  locale: () => string
  weekStartsOn: () => number
  showOutsideDays: () => boolean
  showWeekNumber: boolean
  captionLayout: 'label' | 'dropdown'
  disabled: (date: Date) => boolean
  dayContent?: (date: Date, modifiers: CalendarDayModifiers) => FictNode
}

type GenericProps = {
  class?: string
  children?: FictNode
  [key: string]: unknown
}

type CalendarGridProps = GenericProps & {
  showOutsideDays?: MaybeAccessor<boolean>
  onDaySelect?: (day: Date, event: MouseEvent) => void
  monthOffset?: number
}

const CalendarContext = createContext<CalendarContextValue | null>(null)

function read<T>(value: MaybeAccessor<T> | undefined, fallback: T): T {
  if (typeof value === 'function') return (value as () => T)()
  return value ?? fallback
}

function toDate(value: DateLike): Date | null {
  if (value === null || value === undefined) return null
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function toSelection(value: DateLike | CalendarDateRange): CalendarSelection {
  if (value && typeof value === 'object' && !(value instanceof Date) && ('from' in value || 'to' in value)) {
    const from = toDate(value.from)
    const to = toDate(value.to)
    return { from: from ? normalizeDate(from) : undefined, to: to ? normalizeDate(to) : undefined }
  }
  const date = toDate(value as DateLike)
  return date ? normalizeDate(date) : null
}

// setFullYear keeps years 1–99 literal, unlike the numeric Date constructor.
function localDate(year: number, month: number, day: number): Date {
  const date = new Date(0)
  date.setFullYear(year, month, day)
  date.setHours(0, 0, 0, 0)
  return date
}

function normalizeDate(date: Date): Date {
  return localDate(date.getFullYear(), date.getMonth(), date.getDate())
}

function normalizeMonth(date: Date): Date {
  return localDate(date.getFullYear(), date.getMonth(), 1)
}

function isSameDay(left: Date | null, right: Date): boolean {
  return Boolean(
    left &&
      left.getFullYear() === right.getFullYear() &&
      left.getMonth() === right.getMonth() &&
      left.getDate() === right.getDate(),
  )
}

function dateTime(date: Date): number {
  return normalizeDate(date).getTime()
}

function isDateDisabled(disabled: CalendarProps['disabled'], date: Date): boolean {
  if (typeof disabled === 'function') return disabled(date)
  return disabled?.some(candidate => isSameDay(candidate, date)) ?? false
}

function selectionModifiers(selection: CalendarSelection, day: Date, outside: boolean, disabled: boolean): CalendarDayModifiers {
  if (selection instanceof Date || selection === null) {
    const selected = isSameDay(selection, day)
    return { selected, rangeStart: false, rangeMiddle: false, rangeEnd: false, outside, disabled }
  }
  const from = selection.from ? normalizeDate(selection.from) : undefined
  const to = selection.to ? normalizeDate(selection.to) : undefined
  const time = dateTime(day)
  const rangeStart = Boolean(from && isSameDay(from, day))
  const rangeEnd = Boolean(to && isSameDay(to, day))
  const rangeMiddle = Boolean(from && to && time > dateTime(from) && time < dateTime(to))
  return { selected: rangeStart || rangeMiddle || rangeEnd, rangeStart, rangeMiddle, rangeEnd, outside, disabled }
}

function isSameMonth(left: Date, right: Date): boolean {
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth()
}

function addMonths(month: Date, offset: number): Date {
  return localDate(month.getFullYear(), month.getMonth() + offset, 1)
}

function visibleDays(month: Date, weekStartsOn: number): Date[] {
  const offset = (month.getDay() - weekStartsOn + 7) % 7
  const start = localDate(month.getFullYear(), month.getMonth(), 1 - offset)
  return Array.from({ length: 42 }, (_, index) =>
    localDate(start.getFullYear(), start.getMonth(), start.getDate() + index),
  )
}

function weekNumber(date: Date): number {
  const firstDay = localDate(date.getFullYear(), 0, 1)
  const elapsedDays = Math.floor((normalizeDate(date).getTime() - normalizeDate(firstDay).getTime()) / 86400000)
  return Math.ceil((elapsedDays + firstDay.getDay() + 1) / 7)
}

function useCalendar(): CalendarContextValue {
  const context = useContext(CalendarContext)
  if (!context) throw new Error('Calendar parts must be used inside Calendar')
  return context
}

export function Calendar(props: CalendarProps) {
  const mode = props.mode ?? 'single'
  const initialSelection = toSelection(props.defaultSelected ?? props.defaultValue)
  const internalSelection = createSignal<CalendarSelection>(initialSelection)
  const internalMonth = createSignal(
    normalizeMonth(
      toDate(props.defaultMonth) ??
      toDate(read(props.month, null)) ??
      (initialSelection instanceof Date ? initialSelection : initialSelection?.from) ??
      new Date(),
    ),
  )

  const currentSelection = () => {
    if (props.selected !== undefined) return toSelection(read(props.selected, null))
    if (props.value !== undefined) return toSelection(read(props.value, null))
    return internalSelection()
  }
  const currentMonth = () => {
    const controlled = props.month === undefined ? null : toDate(read(props.month, null))
    return props.month === undefined ? internalMonth() : normalizeMonth(controlled ?? internalMonth())
  }
  const contextValue: CalendarContextValue = {
    selection: currentSelection,
    setSelection: value => {
      const next = normalizeDate(value)
      if (mode === 'range') {
        const current = currentSelection()
        const range = current && !(current instanceof Date) ? current : {}
        const nextRange = !range.from || range.to
          ? { from: next, to: undefined }
          : dateTime(next) < dateTime(range.from)
            ? { from: next, to: range.from }
            : { from: range.from, to: next }
        if (props.selected === undefined && props.value === undefined) internalSelection(nextRange)
        props.onSelect?.(nextRange)
      } else {
        if (props.selected === undefined && props.value === undefined) internalSelection(next)
        props.onValueChange?.(next)
        props.onSelect?.(next)
      }
    },
    mode,
    month: currentMonth,
    setMonth: value => {
      const next = normalizeMonth(value)
      if (props.month === undefined) internalMonth(next)
      props.onMonthChange?.(next)
    },
    locale: () => read(props.locale, 'en-US'),
    weekStartsOn: () => Math.min(6, Math.max(0, Math.floor(read(props.weekStartsOn, 0)))),
    showOutsideDays: () => read(props.showOutsideDays, true),
    showWeekNumber: props.showWeekNumber ?? false,
    captionLayout: props.captionLayout ?? 'label',
    disabled: date => isDateDisabled(props.disabled, date),
    dayContent: props.dayContent,
  }

  const {
    class: className,
    children,
    value,
    defaultValue,
    onValueChange,
    mode: _mode,
    selected,
    defaultSelected,
    onSelect,
    month,
    defaultMonth,
    onMonthChange,
    locale,
    weekStartsOn,
    showOutsideDays,
    numberOfMonths = 1,
    captionLayout,
    showWeekNumber,
    fixedWeeks,
    disabled,
    dayContent,
    ...rest
  } = props

  return (
    <CalendarContext.Provider value={contextValue}>
      <div data-slot='calendar' class={cn('rounded-lg border p-3', className)} {...rest}>
        {children ?? (
          <div data-slot='calendar-months' class='flex flex-col gap-4 md:flex-row'>
            {Array.from({ length: Math.max(1, numberOfMonths) }, (_, monthOffset) => (
              <section key={monthOffset} data-slot='calendar-month'>
                <CalendarHeader>
                  {monthOffset === 0 ? <CalendarPrevButton>Previous month</CalendarPrevButton> : <span />}
                  <CalendarTitle monthOffset={monthOffset} />
                  {monthOffset === Math.max(1, numberOfMonths) - 1 ? <CalendarNextButton>Next month</CalendarNextButton> : <span />}
                </CalendarHeader>
                <CalendarGrid monthOffset={monthOffset} />
              </section>
            ))}
          </div>
        )}
      </div>
    </CalendarContext.Provider>
  )
}

export function CalendarHeader(props: GenericProps) {
  const { class: className, ...rest } = props
  return <div data-slot='calendar-header' class={cn('mb-3 flex items-center justify-between gap-2', className)} {...rest} />
}

export function CalendarTitle(props: GenericProps) {
  const context = useCalendar()
  const { class: className, children, monthOffset = 0, ...rest } = props
  const visibleMonth = () => addMonths(context.month(), Number(monthOffset))
  if (context.captionLayout === 'dropdown') {
    const renderDropdown = () => {
      const month = visibleMonth()
      return (
        <span data-slot='calendar-title' class={cn('flex items-center gap-1 text-sm font-medium', className)} {...rest}>
          <select
            aria-label='Choose the Month'
            value={String(month.getMonth())}
            onChange={(event: Event) => context.setMonth(new Date(month.getFullYear(), Number((event.currentTarget as HTMLSelectElement).value) - Number(monthOffset), 1))}
          >
            {Array.from({ length: 12 }, (_, index) => <option key={index} value={String(index)}>{new Intl.DateTimeFormat(context.locale(), { month: 'short' }).format(new Date(2026, index, 1))}</option>)}
          </select>
          <select
            aria-label='Choose the Year'
            value={String(month.getFullYear())}
            onChange={(event: Event) => context.setMonth(new Date(Number((event.currentTarget as HTMLSelectElement).value), month.getMonth() - Number(monthOffset), 1))}
          >
            {Array.from({ length: 201 }, (_, index) => month.getFullYear() - 100 + index).map(year => <option key={year} value={String(year)}>{year}</option>)}
          </select>
        </span>
      )
    }
    return <>{renderDropdown()}</>
  }
  return (
    <span data-slot='calendar-title' class={cn('text-sm font-medium', className)} {...rest}>
      {children ?? new Intl.DateTimeFormat(context.locale(), { month: 'long', year: 'numeric' }).format(visibleMonth())}
    </span>
  )
}

export function CalendarPrevButton(props: GenericProps) {
  const context = useCalendar()
  const { class: className, children, onClick, ...rest } = props
  return (
    <button
      type='button'
      aria-label='Previous month'
      data-slot='calendar-prev'
      class={cn('rounded-md border px-2 py-1 text-xs hover:bg-accent', className)}
      onClick={(event: MouseEvent) => {
        ;(onClick as ((event: MouseEvent) => void) | undefined)?.(event)
        if (!event.defaultPrevented) context.setMonth(addMonths(context.month(), -1))
      }}
      {...rest}
    >
      {children ?? '‹'}
    </button>
  )
}

export function CalendarNextButton(props: GenericProps) {
  const context = useCalendar()
  const { class: className, children, onClick, ...rest } = props
  return (
    <button
      type='button'
      aria-label='Next month'
      data-slot='calendar-next'
      class={cn('rounded-md border px-2 py-1 text-xs hover:bg-accent', className)}
      onClick={(event: MouseEvent) => {
        ;(onClick as ((event: MouseEvent) => void) | undefined)?.(event)
        if (!event.defaultPrevented) context.setMonth(addMonths(context.month(), 1))
      }}
      {...rest}
    >
      {children ?? '›'}
    </button>
  )
}

function focusDate(host: Element, date: Date) {
  const target = host.querySelector<HTMLButtonElement>('[data-date="' + date.getTime() + '"]')
  if (!target || target.disabled) return
  const old = target.closest('[role="grid"]')?.querySelector<HTMLButtonElement>('[tabindex="0"]')
  if (old) old.tabIndex = -1
  target.tabIndex = 0
  target.focus()
}

function moveDate(event: KeyboardEvent, day: Date, context: CalendarContextValue, month: Date, monthOffset: number) {
  if (event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented) return
  const column = (day.getDay() - context.weekStartsOn() + 7) % 7
  const shifts: Record<string, number> = {
    ArrowRight: 1, ArrowLeft: -1, ArrowUp: -7, ArrowDown: 7, Home: -column, End: 6 - column,
  }
  const next = new Date(day)
  if (event.key === 'PageUp' || event.key === 'PageDown') {
    const step = (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1)
    const target = addMonths(day, step)
    const last = localDate(target.getFullYear(), target.getMonth() + 1, 0)
    next.setFullYear(target.getFullYear(), target.getMonth(), Math.min(day.getDate(), last.getDate()))
  } else if (Object.hasOwn(shifts, event.key)) {
    next.setDate(day.getDate() + shifts[event.key])
  } else return

  event.preventDefault()
  const host = (event.currentTarget as Element).closest('[data-slot="calendar-month"], [data-slot="calendar"]')
  if (!host || context.disabled(next)) return
  if (isSameMonth(month, next)) focusDate(host, next)
  else {
    context.setMonth(addMonths(next, -monthOffset))
    requestAnimationFrame(() => focusDate(host, next))
  }
}

export function CalendarGrid(props: CalendarGridProps) {
  const context = useCalendar()
  const { class: className, children, showOutsideDays, onDaySelect, monthOffset = 0, ...rest } = props
  const renderGrid = () => {
    if (children) {
      return <div role='grid' data-slot='calendar-grid' class={cn('grid grid-cols-7 gap-1', className)} {...rest}>{children}</div>
    }

    const month = addMonths(context.month(), monthOffset)
    const weekStartsOn = context.weekStartsOn()
    const weekday = new Intl.DateTimeFormat(context.locale(), { weekday: 'short' })
    const fullDate = new Intl.DateTimeFormat(context.locale(), { dateStyle: 'full' })
    const labels = Array.from({ length: 7 }, (_, index) =>
      weekday.format(new Date(2026, 0, 4 + ((weekStartsOn + index) % 7))),
    )
    const days = visibleDays(month, weekStartsOn)
    const today = new Date()
    const selection = context.selection()
    const selected = selection instanceof Date ? selection : selection?.from
    const available = days.filter(day => isSameMonth(day, month) && !context.disabled(day))
    const initial = available.find(day => isSameDay(selected ?? null, day))
      ?? available.find(day => isSameDay(today, day)) ?? available[0]
    const rows = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7))
    const rowClass = cn('grid gap-1', context.showWeekNumber ? 'grid-cols-8' : 'grid-cols-7')

    return (
      <div role='grid' data-slot='calendar-grid' class={cn('grid gap-1', className)} {...rest}>
        <div role='row' class={rowClass}>
          {context.showWeekNumber ? <span role='columnheader' class='py-1 text-center text-xs text-muted-foreground'>#</span> : null}
          {labels.map((label, index) => (
            <span key={index} role='columnheader' class='py-1 text-center text-xs text-muted-foreground'>{label}</span>
          ))}
        </div>
        {rows.map(week => (
          <div key={week[0].getTime()} role='row' class={rowClass}>
            {context.showWeekNumber ? <span role='rowheader' data-slot='calendar-week-number' class='flex h-8 items-center justify-center text-xs text-muted-foreground'>{weekNumber(week[0])}</span> : null}
            {week.map(day => {
              const outside = !isSameMonth(day, month)
              if (outside && !read(showOutsideDays, context.showOutsideDays())) return <span key={day.getTime()} aria-hidden='true' />
              const dayDisabled = context.disabled(day)
              const modifiers = selectionModifiers(selection, day, outside, dayDisabled)
              return (
                <button
                  key={day.getTime()}
                  type='button'
                  role='gridcell'
                  tabIndex={day === initial ? 0 : -1}
                  aria-label={fullDate.format(day)}
                  aria-current={isSameDay(today, day) ? 'date' : undefined}
                  aria-selected={modifiers.selected}
                  disabled={dayDisabled}
                  data-date={day.getTime()}
                  data-state={modifiers.selected ? 'selected' : 'idle'}
                  data-range-start={modifiers.rangeStart ? 'true' : undefined}
                  data-range-middle={modifiers.rangeMiddle ? 'true' : undefined}
                  data-range-end={modifiers.rangeEnd ? 'true' : undefined}
                  data-outside-month={outside ? 'true' : undefined}
                  class={cn(
                    'flex h-8 flex-col items-center justify-center rounded-md text-sm hover:bg-accent disabled:pointer-events-none disabled:opacity-40',
                    modifiers.selected && 'bg-primary text-primary-foreground hover:bg-primary',
                    modifiers.rangeMiddle && 'rounded-none bg-accent text-accent-foreground hover:bg-accent',
                    outside && 'text-muted-foreground opacity-60',
                  )}
                  onKeyDown={(event: KeyboardEvent) => moveDate(event, day, context, month, monthOffset)}
                  onClick={(event: MouseEvent) => {
                    onDaySelect?.(day, event)
                    if (event.defaultPrevented || dayDisabled) return
                    const host = (event.currentTarget as Element).closest('[data-slot="calendar-month"], [data-slot="calendar"]')
                    context.setSelection(day)
                    if (outside) context.setMonth(addMonths(day, -monthOffset))
                    if (host) requestAnimationFrame(() => focusDate(host, day))
                  }}
                >
                  {context.dayContent?.(day, modifiers) ?? String(day.getDate())}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    )
  }
  return <>{renderGrid()}</>
}
