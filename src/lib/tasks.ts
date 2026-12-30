import type { Locale } from '@fictjs/i18n'
import en from '../../locales/en/examples.json' with { type: 'json' }
import zh from '../../locales/zh-CN/examples.json' with { type: 'json' }

const examples = { en, 'zh-CN': zh }

export const colors = ['violet', 'mint', 'amber', 'rose', 'blue', 'cyan', 'lime', 'slate'] as const
export type Color = (typeof colors)[number]
export const covers = ['dawn', 'lagoon', 'apricot', 'dusk'] as const
export type Cover = (typeof covers)[number]

export interface TaskList {
  id: string
  name: string
  color: Color
}
export interface Task {
  id: string
  title: string
  notes: string
  listId: string
  day: string
  time: string
  important: boolean
  done: boolean
}
export interface Workspace {
  name: string
  cover: Cover
  lists: TaskList[]
  tasks: Task[]
}
export type View = 'day' | 'upcoming' | 'important' | 'all' | 'done' | `list:${string}`
export type Sort = 'manual' | 'date' | 'important'
export type Filter = 'any' | 'important' | 'timed' | 'unlisted' | `list:${string}`

const pad = (n: number) => String(n).padStart(2, '0')

// A task's due day is a local calendar date, even across a DST change.
export function dayKey(d = new Date()) {
  return `${d.getFullYear().toString().padStart(4, '0')}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Validate the optional values consistently on input and when loading storage.
export function validSchedule(day: unknown, time: unknown) {
  return (
    typeof day === 'string' &&
    typeof time === 'string' &&
    (day === '' ||
      (/^\d{4}-\d\d-\d\d$/.test(day) &&
        day >= '0001-01-01' &&
        dayKey(new Date(day + 'T12:00')) === day)) &&
    (time === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(time))
  )
}

export function shiftDay(day: string, amount: number) {
  const d = new Date(day + 'T12:00')
  d.setDate(d.getDate() + amount)
  return dayKey(d)
}
export function relativeDay(day: string, today: string) {
  if (day === today) return 'today'
  if (day === shiftDay(today, 1)) return 'tomorrow'
  if (day === shiftDay(today, -1)) return 'yesterday'
  return ''
}
export function formatDay(day: string, today: string, locale: 'en' | 'zh-CN', weekday = false) {
  const date = new Date(day + 'T12:00')
  const year = day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric'
  if (locale === 'zh-CN') {
    const label = date.toLocaleDateString(locale, { year, month: 'long', day: 'numeric' })
    return weekday ? label + ' ' + date.toLocaleDateString(locale, { weekday: 'long' }) : label
  }
  return date.toLocaleDateString('en-US', {
    year,
    month: 'short',
    day: 'numeric',
    weekday: weekday ? 'short' : undefined,
  })
}

export function newTask(day: string, listId = '', important = false): Task {
  return { id: '', title: '', notes: '', listId, day, time: '', important, done: false }
}

type ExampleKey = keyof typeof en
const entries: [ExampleKey, string, string, number | null, boolean?, boolean?, ExampleKey?][] = [
  ['feedback', 'work', '09:30', 0, true, false, 'feedbackNotes'],
  ['planning', 'work', '11:00', 0],
  ['flowers', 'life', '14:30', 0],
  ['run', 'sport', '18:00', 0, true],
  ['read', 'learn', '21:00', 0, false, false, 'readNotes'],
  ['plants', 'life', '08:00', 0, false, true],
  ['mail', 'work', '09:00', 0, false, true],
  ['prototype', 'work', '10:00', 1, true],
  ['court', 'sport', '12:30', 1],
  ['study', 'learn', '', 2],
  ['market', 'life', '15:00', 4],
  ['lamp', 'life', '', null],
  ['backup', '', '', null],
]

const sampleTasks = new Map(
  entries.map(([title, , , , , , notes], i) => ['sample-' + i, { title, notes }]),
)
const sampleLists = [
  { id: 'work', color: 'violet' },
  { id: 'life', color: 'mint' },
  { id: 'learn', color: 'amber' },
  { id: 'sport', color: 'rose' },
] as const

export function example(today: string, locale: Locale = 'en'): Workspace {
  const text = examples[locale]
  return {
    name: text.name,
    cover: 'dawn',
    lists: sampleLists.map((list) => ({ ...list, name: text[list.id] })),
    tasks: entries.map(([title, listId, time, offset, important = false, done = false, notes], i) => ({
      id: 'sample-' + i,
      title: text[title],
      listId,
      time,
      day: offset === null ? '' : shiftDay(today, offset),
      important,
      done,
      notes: notes ? text[notes] : '',
    })),
  }
}

// Legacy workspaces store literal sample text. Match both the stable ID and the
// original field, and translate only the display model, never the saved records.
export function localizeSamples(space: Workspace, locale: Locale) {
  const label = (value: string, key?: ExampleKey) =>
    key && (value === en[key] || value === zh[key]) ? examples[locale][key] : value
  return {
    lists: space.lists.map((list) => {
      const sample = sampleLists.find(({ id }) => id === list.id)
      return sample ? { ...list, name: label(list.name, sample.id) } : list
    }),
    tasks: space.tasks.map((task) => {
      const sample = sampleTasks.get(task.id)
      if (!sample) return task
      return { ...task, title: label(task.title, sample.title), notes: label(task.notes, sample.notes) }
    }),
  }
}

export function inView(task: Task, view: View, today: string, day: string) {
  switch (view) {
    case 'day':
      return task.day === day
    case 'upcoming':
      return task.day >= today && task.day < shiftDay(today, 7)
    case 'important':
      return task.important
    case 'all':
      return true
    case 'done':
      return task.done
    default:
      return task.listId === view.slice(5)
  }
}

export function matches(task: Task, filter: Filter) {
  switch (filter) {
    case 'any':
      return true
    case 'timed':
      return !!task.time
    case 'important':
      return task.important
    case 'unlisted':
      return !task.listId
    default:
      return task.listId === filter.slice(5)
  }
}

export function selectedTasks(
  tasks: Task[],
  view: View,
  today: string,
  day: string,
  search: string,
  filter: Filter,
  sort: Sort,
) {
  const query = search.trim().toLowerCase()
  const results = tasks.filter((task) => {
    const shown = query
      ? (task.title + '\n' + task.notes).toLowerCase().includes(query)
      : inView(task, view, today, day)
    return shown && matches(task, filter)
  })
  if (sort === 'important') results.sort((a, b) => Number(b.important) - Number(a.important))
  if (sort === 'date') {
    const key = (t: Task) => (t.day || '9999-99-99') + (t.time || '24:00')
    results.sort((a, b) => key(a).localeCompare(key(b)))
  }
  return results
}

export function deleteList(space: Workspace, listId: string): Workspace {
  return {
    ...space,
    lists: space.lists.filter((list) => list.id !== listId),
    tasks: space.tasks.map((task) => (task.listId === listId ? { ...task, listId: '' } : task)),
  }
}
