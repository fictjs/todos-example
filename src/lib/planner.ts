import type { Locale, Translate } from '@fictjs/i18n'
import { createMemo, batch, onDestroy, onMount } from 'fict'
import { createSignal } from 'fict/advanced'
import { loadSpace, parseSpace, storageKey } from './storage'
import {
  dayKey,
  relativeDay,
  localizeSamples,
  deleteList,
  inView,
  matches,
  newTask,
  selectedTasks,
  type Cover,
  type Filter,
  type Sort,
  type Task,
  type TaskList,
  type View,
  type Workspace,
} from './tasks'

export type Editor =
  | { kind: 'task'; task: Task }
  | { kind: 'list'; list: TaskList }
  | { kind: 'profile' }
  | { kind: 'clear'; ids: Set<string> }

export const views = ['day', 'upcoming', 'important', 'all', 'done'] as const

export type Planner = ReturnType<typeof createPlanner>

export function createPlanner(
  notices: ReturnType<typeof import('~/components/ui/toast').useToast>,
  t: Translate<'common'>,
  locale: () => Locale,
) {
  const today = createSignal(dayKey())
  const initial = loadSpace(today(), locale())
  const space = createSignal(initial.space)
  const writable = createSignal(initial.writable)
  const view = createSignal<View>('day')
  const date = createSignal('')
  const day = createMemo(() => date() || today())
  const query = createSignal('')
  const searching = createMemo(() => !!query().trim())
  const filter = createSignal<Filter>('any')
  const sort = createSignal<Sort>('manual')
  const folded = createSignal(false)
  const hideDone = createSignal(false)
  const sidebar = createSignal(false)
  const compact = createSignal(false)
  const editor = createSignal<Editor | null>(null)
  const display = createMemo(() => localizeSamples(space(), locale()))
  const lists = createMemo(() => display().lists)
  const tasks = createMemo(() => display().tasks)
  const getList = (id: string) => lists().find((list) => list.id === id)
  const selectedList = createMemo(() => (view().startsWith('list:') ? view().slice(5) : ''))
  const onlyDone = createMemo(() => view() === 'done' && !searching())
  const heading = createMemo(() => {
    if (searching()) return t('searchResults')
    if (view() === 'day' && day() !== today()) {
      return t(relativeDay(day(), today()) || 'plan')
    }
    const key = views.find((key) => key === view())
    return key ? t(key) : getList(selectedList())?.name || t('myLists')
  })
  const visible = createMemo(() =>
    selectedTasks(tasks(), view(), today(), day(), query(), filter(), sort()),
  )
  const active = createMemo(() => visible().filter((task) => !task.done))
  const done = createMemo(() => visible().filter((task) => task.done))
  const counts = createMemo(() => {
    const result: Record<string, number> = { day: 0, upcoming: 0, important: 0, all: 0, done: 0 }
    for (const task of tasks()) {
      if (task.done) {
        result.done++
        continue
      }
      result.all++
      if (task.important) result.important++
      if (task.day === today()) result.day++
      if (inView(task, 'upcoming', today(), today())) result.upcoming++
      const list = 'list:' + task.listId
      result[list] = (result[list] || 0) + 1
    }
    return result
  })

  let interval: number
  function notify(message: string, undo?: () => void) {
    notices.show({
      id: 'task-status',
      title: message,
      position: 'bottom-center',
      duration: undo ? 6500 : 2600,
      action: undo ? { label: t('undo'), onClick: undo } : undefined,
    })
  }

  function navigate(next: View, selectedDay = '') {
    batch(() => {
      view(next)
      date(selectedDay === today() ? '' : selectedDay)
      sort(next === 'upcoming' ? 'date' : 'manual')
      filter('any')
      query('')
      folded(false)
      hideDone(false)
      sidebar(false)
    })
    window.scrollTo(0, 0)
  }
  function search(text: string) {
    batch(() => {
      query(text)
      filter('any')
      folded(false)
      hideDone(false)
    })
  }
  function replaceSpace(next: Workspace) {
    batch(() => {
      space(next)
      notices.dismiss('task-status')
      if (selectedList() && !getList(selectedList())) navigate('all')
      const current = filter()
      if (current.startsWith('list:') && !getList(current.slice(5))) filter('any')
    })
  }
  function commit(next: Workspace, undoMessage?: string) {
    const previous = space()
    replaceSpace(next)
    if (writable()) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        writable(false)
      }
    }
    if (undoMessage) notify(undoMessage, () => commit(previous))
  }
  function updateTask(task: Task, patch: Partial<Task>) {
    const updated = space().tasks.map((t) => (t.id === task.id ? { ...t, ...patch } : t))
    commit({ ...space(), tasks: updated })
  }
  function defaults() {
    const current = filter()
    const listId = current.startsWith('list:')
      ? current.slice(5)
      : current === 'unlisted'
        ? ''
        : selectedList()
    return newTask(
      view() === 'day' ? day() : today(),
      listId,
      view() === 'important' || current === 'important',
    )
  }
  function saveTask(item: Task) {
    const task = {
      ...item,
      id: item.id || crypto.randomUUID(),
      title: item.title.trim(),
      notes: item.notes.trim(),
    }
    if (!task.title) return
    if (!getList(task.listId)) task.listId = ''
    batch(() => {
      if (item.id) {
        updateTask(item, task)
        if (!visible().some((t) => t.id === task.id)) notify(t('updated'))
      } else {
        if (searching() || !inView(task, view(), today(), day())) {
          navigate(task.day ? 'day' : 'all', task.day)
        }
        if (!matches(task, filter())) filter('any')
        folded(false)
        commit({ ...space(), tasks: [task, ...space().tasks] })
      }
      editor(null)
    })
  }
  function removeTasks(ids: Set<string>) {
    const kept = space().tasks.filter((t) => !ids.has(t.id))
    const removed = tasks().length - kept.length
    commit({ ...space(), tasks: kept }, t('tasksRemoved', { count: removed }))
    editor(null)
  }
  function saveList(list: TaskList) {
    const next = { ...list, name: list.name.trim(), id: list.id || crypto.randomUUID() }
    const updated = list.id
      ? space().lists.map((l) => (l.id === list.id ? next : l))
      : [...space().lists, next]
    batch(() => {
      commit({ ...space(), lists: updated })
      if (!list.id) navigate(`list:${next.id}`)
      editor(null)
    })
  }
  function removeList(list: TaskList) {
    commit(deleteList(space(), list.id), t('listDeleted'))
    editor(null)
  }
  function profile(name: string, cover: Cover) {
    commit({ ...space(), name: name.trim(), cover })
    editor(null)
  }
  function refreshDay() {
    today(dayKey())
  }
  function sync(event: StorageEvent) {
    if (event.key !== storageKey || !event.newValue) return
    try {
      replaceSpace(parseSpace(event.newValue))
    } catch {
      writable(false)
    }
  }
  onMount(() => {
    interval = window.setInterval(refreshDay, 60000)
    window.addEventListener('focus', refreshDay)
    window.addEventListener('storage', sync)
  })
  onDestroy(() => {
    window.clearInterval(interval)
    window.removeEventListener('storage', sync)
    window.removeEventListener('focus', refreshDay)
  })

  // Keep derived values live when accessed through component props.
  return {
    today,
    day: () => day(),
    date,
    space,
    writable,
    view,
    query,
    searching: () => searching(),
    sort,
    filter,
    folded,
    hideDone,
    sidebar,
    compact,
    editor,
    lists: () => lists(),
    getList,
    selectedList: () => selectedList(),
    onlyDone: () => onlyDone(),
    heading: () => heading(),
    visible: () => visible(),
    active: () => active(),
    done: () => done(),
    counts: () => counts(),
    notify,
    navigate,
    search,
    updateTask,
    defaults,
    saveTask,
    removeTasks,
    saveList,
    removeList,
    profile,
  }
}
