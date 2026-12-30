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

export function example(today: string): Workspace {
  const entries: [string, string, string, number | null, boolean?, boolean?, string?][] = [
    [
      '整理新版首页的设计反馈',
      'work',
      '09:30',
      0,
      true,
      false,
      '汇总可用性测试中的建议，标记需要和开发一起确认的细节。',
    ],
    ['和团队同步下周的迭代计划', 'work', '11:00', 0],
    ['去花店买一束洋桔梗', 'life', '14:30', 0],
    ['沿江慢跑 5 公里', 'sport', '18:00', 0, true],
    [
      '阅读《设计心理学》30 页',
      'learn',
      '21:00',
      0,
      false,
      false,
      '读完第三章，记下两个日常生活中的例子。',
    ],
    ['浇水，照顾阳台的植物', 'life', '08:00', 0, false, true],
    ['回复客户邮件', 'work', '09:00', 0, false, true],
    ['把交互原型发给开发同事', 'work', '10:00', 1, true],
    ['预约周末的羽毛球场', 'sport', '12:30', 1],
    ['整理读书笔记', 'learn', '', 2],
    ['和小雨逛周末市集', 'life', '15:00', 4],
    ['给家里挑一盏落地灯', 'life', '', null],
    ['备份相册', '', '', null],
  ]
  return {
    name: '林夏',
    cover: 'dawn',
    lists: [
      { id: 'work', name: '工作', color: 'violet' },
      { id: 'life', name: '生活', color: 'mint' },
      { id: 'learn', name: '学习', color: 'amber' },
      { id: 'sport', name: '运动', color: 'rose' },
    ],
    tasks: entries.map(
      ([title, listId, time, offset, important = false, done = false, notes = ''], i) => ({
        id: 'sample-' + i,
        title,
        listId,
        time,
        day: offset === null ? '' : shiftDay(today, offset),
        important,
        done,
        notes,
      }),
    ),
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
