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
import { dayTitle, shiftDay, type Filter, type Sort, type Task } from '~/lib/tasks'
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

const orders: [Sort, string][] = [
  ['manual', '默认顺序'],
  ['date', '日期和时间'],
  ['important', '重要优先'],
]
const filters: [Filter, string][] = [
  ['any', '所有任务'],
  ['important', '仅重要任务'],
  ['timed', '已设置时间'],
  ['unlisted', '未分类'],
]

function ViewMenu(props: {
  title: string
  label: string
  icon: IconNode
  value: () => string
  onChange: (value: string) => void
  choices: [string, string][]
  children?: FictNode
}) {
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
                  {name}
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
  const label = () =>
    filters.find(([key]) => key === app.filter())?.[1] || app.getList(app.filter().slice(5))?.name
  const setSort = (value: string) => app.sort(value as Sort)
  const setFilter = (value: string) => app.filter(value as Filter)
  return (
    <div class="list-actions">
      <ViewMenu
        title="排序"
        label="排序方式"
        icon={ArrowDownUp}
        value={app.sort}
        onChange={setSort}
        choices={orders}
      />
      <ViewMenu
        title="筛选"
        label="筛选任务"
        icon={SlidersHorizontal}
        value={app.filter}
        onChange={setFilter}
        choices={filters}
      >
        {(!app.selectedList() || app.searching()) && app.lists().length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>按清单</DropdownMenuLabel>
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
          title="清除筛选"
          aria-label={label() + '，清除筛选'}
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
    const neighbor = row.nextElementSibling || row.previousElementSibling
    const fallback =
      neighbor?.querySelector<HTMLElement>('.more') ??
      row.closest('section')?.querySelector<HTMLElement>('.toggle-section')
    requestAnimationFrame(() => {
      if (!trigger?.isConnected && document.activeElement === document.body)
        fallback?.focus({ preventScroll: true })
    })
  }
  const move = (event: Event) => {
    followRow(event)
    const next = movedDay()
    app.updateTask(task, { day: next })
    app.notify('已移至' + dayTitle(next, app.today()))
  }
  const duplicate = () =>
    app.saveTask({ ...task, id: '', title: task.title.slice(0, 156) + '（副本）', done: false })
  const remove = (event: Event) => {
    followRow(event)
    app.removeTasks(new Set([task.id]))
  }
  return (
    <Item role="listitem" class="task" data-done={task.done}>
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
        title={task.notes || '编辑任务'}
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
            aria-label="更多操作"
            title="更多操作"
          >
            <Icon icon={Ellipsis} size={19} stroke={2.4} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <div class="contents" role="region" aria-label={task.title + '的操作'}>
            <DropdownMenuContent
              onOpenAutoFocus={focusChoice}
              class="floating options"
              align="end"
              sideOffset={5}
              collisionPadding={10}
            >
              <DropdownMenuItem onSelect={edit}>
                <Icon icon={Pencil} size={16} />
                编辑任务
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={move}>
                <Icon icon={CalendarArrowUp} size={16} />
                移至{dayTitle(movedDay(), app.today())}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={duplicate}>
                <Icon icon={CopyPlus} size={16} />
                复制任务
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem class="danger" onSelect={remove}>
                <Icon icon={Trash2} size={16} />
                删除任务
              </DropdownMenuItem>
            </DropdownMenuContent>
          </div>
        </DropdownMenuPortal>
      </DropdownMenu>
    </Item>
  )
}

function EmptyTasks({ app }: { app: Planner }) {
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
            ? '没有匹配的任务'
            : finished()
              ? '全部完成，享受一下空闲时光吧'
              : app.onlyDone()
                ? '还没有已完成的任务'
                : '这里还没有任务'}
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
            清除搜索和筛选
          </Button>
        </EmptyAction>
      )}
    </Empty>
  )
}

function TaskSection({ app, completed }: { app: Planner; completed: boolean }) {
  const tasks = () => (completed ? app.done() : app.active())
  const expanded = () => !(completed ? app.hideDone() : app.folded())
  const toggle = (open: boolean) => (completed ? app.hideDone(!open) : app.folded(!open))
  const clear = () => app.editor({ kind: 'clear', ids: new Set(app.done().map((task) => task.id)) })
  const showEmpty = () => completed || !app.done().length || (!app.searching() && app.filter() === 'any')
  return (
    <section
      aria-label={completed ? '已完成任务' : '待办任务'}
      class={completed && !app.onlyDone() ? 'finished' : ''}
    >
      <Collapsible open={expanded} onOpenChange={toggle}>
        <div class="list-head">
          <h2>
            <CollapsibleTrigger class="toggle-section">
              <Icon icon={ChevronDown} size={17} stroke={2.25} />
              {completed ? '已完成' : '待办任务'}
              <Badge variant="secondary">{tasks().length}</Badge>
            </CollapsibleTrigger>
          </h2>
          {(!completed || app.onlyDone()) && <SortFilter app={app} />}
          {completed && tasks().length > 0 && (
            <Button
              type="button"
              variant="ghost"
              class="text-button clear"
              title="清空已完成"
              aria-label="清空已完成"
              onClick={clear}
            >
              <Icon icon={Trash2} size={15} />
              <span>清空</span>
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
