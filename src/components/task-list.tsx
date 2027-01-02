import { useTranslations } from '@fictjs/i18n'
import type { FictNode } from 'fict'
import {
  AlignLeft,
  ArrowDownUp,
  CalendarArrowUp,
  Check,
  ChevronDown,
  CircleCheckBig,
  Clock3,
  CopyPlus,
  Ellipsis,
  Layers,
  ListFilter,
  Pencil,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
  type IconNode,
} from 'lucide'
import type { Planner } from '~/lib/planner'
import { useDayLabels } from '~/lib/i18n'
import { shiftDay, type Filter, type Sort, type Task } from '~/lib/tasks'
import { focusChoice } from './choice-focus'
import { Icon } from './icon'
import { Priority } from './priority'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { Empty, EmptyAction, EmptyDescription, EmptyHeader, EmptyMedia } from './ui/empty'
import { Item, ItemGroup } from './ui/item'

type Choice =
  'manual' | 'byDate' | 'importantFirst' | 'allFilter' | 'importantOnly' | 'timed' | 'unlisted'
const orders: [Sort, Choice][] = [
  ['manual', 'manual'],
  ['date', 'byDate'],
  ['important', 'importantFirst'],
]
const filters: [Filter, Choice][] = [
  ['any', 'allFilter'],
  ['important', 'importantOnly'],
  ['timed', 'timed'],
  ['unlisted', 'unlisted'],
]

function ViewMenu(props: {
  title: string
  label: string
  icon: IconNode
  value: () => string
  onChange: (value: string) => void
  choices: [string, Choice][]
  children?: FictNode
}) {
  const t = useTranslations()
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          title={props.title}
          aria-label={props.title}
          class={props.value() !== props.choices[0][0] ? 'text-button chosen' : 'text-button'}
        >
          <Icon icon={props.icon} size={16} />
          {props.title}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <div class="contents" role="region" aria-label={props.label}>
          <DropdownMenuContent
            onOpenAutoFocus={focusChoice}
            class="floating options"
            align="end"
            sideOffset={6}
            collisionPadding={10}
          >
            <DropdownMenuLabel>{props.label}</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={props.value} onValueChange={props.onChange}>
              {props.choices.map(([value, name]) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  {t(name)}
                  <Icon icon={Check} size={15} stroke={2.4} />
                </DropdownMenuRadioItem>
              ))}
              {props.children}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </div>
      </DropdownMenuPortal>
    </DropdownMenu>
  )
}

function SortFilter({ app }: { app: Planner }) {
  const t = useTranslations()
  const label = () => {
    const choice = filters.find(([key]) => key === app.filter())
    return choice ? t(choice[1]) : app.getList(app.filter().slice(5))?.name || ''
  }
  const setSort = (value: string) => app.sort(value as Sort)
  const setFilter = (value: string) => app.filter(value as Filter)
  return (
    <div class="list-actions">
      <ViewMenu
        title={t('sort')}
        label={t('sortBy')}
        icon={ArrowDownUp}
        value={app.sort}
        onChange={setSort}
        choices={orders}
      />
      <ViewMenu
        title={t('filter')}
        label={t('filterTasks')}
        icon={SlidersHorizontal}
        value={app.filter}
        onChange={setFilter}
        choices={filters}
      >
        {(!app.selectedList() || app.searching()) && app.lists().length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>{t('byList')}</DropdownMenuLabel>
            {app.lists().map((list) => (
              <DropdownMenuRadioItem key={list.id} value={'list:' + list.id}>
                <span class="list-option">
                  <span class="marker" data-color={list.color}>
                    <i />
                  </span>
                  {list.name}
                </span>
                <Icon icon={Check} size={15} stroke={2.4} />
              </DropdownMenuRadioItem>
            ))}
          </>
        )}
      </ViewMenu>
      {app.filter() !== 'any' && (
        <Button
          variant="secondary"
          size="xs"
          type="button"
          class="filter-tag"
          title={t('clearFilter')}
          aria-label={t('removeFilter', { name: label() })}
          onClick={() => app.filter('any')}
        >
          <span>{label()}</span>
          <Icon icon={X} size={13} />
        </Button>
      )}
    </div>
  )
}

function TaskRow({ app, task }: { app: Planner; task: Task }) {
  const t = useTranslations()
  const { dayTitle } = useDayLabels()
  const checked = () => task.done
  const list = () => app.getList(task.listId)
  const edit = () => app.editor({ kind: 'task', task })
  const priority = (important: boolean) => app.updateTask(task, { important })
  const movedDay = () => shiftDay(app.today(), task.day === app.today() ? 1 : 0)
  const dateLabel = () => {
    if (!task.day || (app.view() === 'day' && !app.searching())) return ''
    return dayTitle(task.day, app.today())
  }
  // Moving or deleting a row can remove the menu trigger before Radix restores focus.
  const followRow = (event: Event) => {
    const menu = (event.currentTarget as Element).closest('[role="menu"]')
    const trigger = document.getElementById(menu?.getAttribute('aria-labelledby') || '')
    const row = trigger?.closest('.task')
    if (!row) return
    const neighbor = row.nextElementSibling ?? row.previousElementSibling
    const nextId = neighbor?.getAttribute('data-task-id')
    const section = row.closest('section')
    requestAnimationFrame(() => {
      if (trigger?.isConnected || document.activeElement !== document.body) return
      // The list can remount its remaining rows, so resolve the button after the update.
      const next =
        nextId && document.querySelector<HTMLElement>(`[data-task-id="${CSS.escape(nextId)}"] .more`)
      const fallback = next || section?.querySelector<HTMLElement>('.toggle-section')
      fallback?.focus({ preventScroll: true })
    })
  }
  const move = (event: Event) => {
    followRow(event)
    const next = movedDay()
    app.updateTask(task, { day: next })
    app.notify(t('moved', { day: dayTitle(next, app.today()) }))
  }
  const duplicate = () => {
    const limit = 160 - t('copyTitle', { name: '' }).length
    const name = task.title.slice(0, limit).replace(/[\uD800-\uDBFF]$/, '')
    app.saveTask({ ...task, id: '', title: t('copyTitle', { name }), done: false })
  }
  const remove = (event: Event) => {
    followRow(event)
    app.removeTasks(new Set([task.id]))
  }
  return (
    <Item role="listitem" class="task" data-task-id={task.id} data-done={task.done}>
      <Checkbox
        class="task-check"
        checked={checked}
        aria-label={task.title}
        onCheckedChange={(value) => app.updateTask(task, { done: value === true })}
      >
        <Icon icon={Check} size={14} stroke={3} />
      </Checkbox>
      <Button
        variant="ghost"
        type="button"
        class="task-detail"
        onClick={edit}
        title={task.notes || t('editTask')}
      >
        <span class="task-text">
          <span>{task.title}</span>
          {task.notes && <Icon icon={AlignLeft} size={15} />}
        </span>
        <span class="task-meta">
          {(dateLabel() || task.time) && (
            <span class="task-time" data-overdue={!!task.day && task.day < app.today() && !task.done}>
              <Icon icon={Clock3} size={14} />
              {[dateLabel(), task.time].filter(Boolean).join(' ')}
            </span>
          )}
          <span class="tag-cell" data-color={list()?.color}>
            {list() && (
              <Badge class="list-tag" variant="secondary">
                <i />
                <span>{list()?.name}</span>
              </Badge>
            )}
          </span>
        </span>
      </Button>
      <Priority active={task.important} onChange={priority} />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            class="icon-button more"
            aria-label={t('more')}
            title={t('more')}
          >
            <Icon icon={Ellipsis} size={19} stroke={2.4} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <div class="contents" role="region" aria-label={t('actions', { name: task.title })}>
            <DropdownMenuContent
              onOpenAutoFocus={focusChoice}
              class="floating options"
              align="end"
              sideOffset={5}
              collisionPadding={10}
            >
              <DropdownMenuItem onSelect={edit}>
                <Icon icon={Pencil} size={16} />
                {t('editTask')}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={move}>
                <Icon icon={CalendarArrowUp} size={16} />
                {t('move', { day: dayTitle(movedDay(), app.today()) })}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={duplicate}>
                <Icon icon={CopyPlus} size={16} />
                {t('copy')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem class="danger" onSelect={remove}>
                <Icon icon={Trash2} size={16} />
                {t('deleteTask')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </div>
        </DropdownMenuPortal>
      </DropdownMenu>
    </Item>
  )
}

function EmptyTasks({ app }: { app: Planner }) {
  const t = useTranslations()
  const filtered = () => app.searching() || app.filter() !== 'any'
  const finished = () => app.done().length > 0
  return (
    <Empty class="empty">
      <EmptyHeader>
        <EmptyMedia>
          <Icon
            icon={filtered() ? Search : finished() ? CircleCheckBig : Layers}
            size={28}
            stroke={1.6}
          />
        </EmptyMedia>
        <EmptyDescription>
          {filtered()
            ? t('noMatch')
            : finished()
              ? t('finished')
              : app.onlyDone()
                ? t('noCompleted')
                : t('empty')}
        </EmptyDescription>
      </EmptyHeader>
      {filtered() && (
        <EmptyAction>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            class="text-button chosen"
            onClick={() => app.search('')}
          >
            <Icon icon={ListFilter} size={16} />
            {t('resetSearch')}
          </Button>
        </EmptyAction>
      )}
    </Empty>
  )
}

function TaskSection({ app, completed }: { app: Planner; completed: boolean }) {
  const t = useTranslations()
  const tasks = () => (completed ? app.done() : app.active())
  const expanded = () => !(completed ? app.hideDone() : app.folded())
  const toggle = (open: boolean) => (completed ? app.hideDone(!open) : app.folded(!open))
  const clear = () => app.editor({ kind: 'clear', ids: new Set(app.done().map((task) => task.id)) })
  const showEmpty = () => completed || !app.done().length || (!app.searching() && app.filter() === 'any')
  return (
    <section
      aria-label={completed ? t('completedTasks') : t('todo')}
      class={completed && !app.onlyDone() ? 'finished' : ''}
    >
      <Collapsible open={expanded} onOpenChange={toggle}>
        <div class="list-head">
          <h2>
            <CollapsibleTrigger class="toggle-section">
              <Icon icon={ChevronDown} size={17} stroke={2.25} />
              {completed ? t('done') : t('todo')}
              <Badge variant="secondary">{tasks().length}</Badge>
            </CollapsibleTrigger>
          </h2>
          {(!completed || app.onlyDone()) && <SortFilter app={app} />}
          {completed && tasks().length > 0 && (
            <Button
              type="button"
              variant="ghost"
              class="text-button clear"
              title={t('clearCompleted')}
              aria-label={t('clearCompleted')}
              onClick={clear}
            >
              <Icon icon={Trash2} size={15} />
              <span>{t('clear')}</span>
            </Button>
          )}
        </div>
        <CollapsibleContent class="task-content">
          {tasks().length ? (
            <ItemGroup role="list" class="task-group">
              {tasks().map((task) => (
                <TaskRow key={task.id} task={task} app={app} />
              ))}
            </ItemGroup>
          ) : (
            showEmpty() && <EmptyTasks app={app} />
          )}
        </CollapsibleContent>
      </Collapsible>
    </section>
  )
}

export function TaskListView({ app }: { app: Planner }) {
  return (
    <div class="task-area">
      {!app.onlyDone() && <TaskSection app={app} completed={false} />}
      {(app.done().length > 0 || app.onlyDone()) && <TaskSection app={app} completed />}
    </div>
  )
}
