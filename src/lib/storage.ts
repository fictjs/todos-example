import type { Locale } from '@fictjs/i18n'
import {
  colors,
  covers,
  validSchedule,
  example,
  type Task,
  type TaskList,
  type Workspace,
} from './tasks'

export const storageKey = 'dayflow.workspace.v1'

const hasId = (v: unknown): v is { id: string } =>
  !!v && typeof v === 'object' && 'id' in v && typeof v.id === 'string' && v.id.length > 0

function validTask(t: Task, lists: Set<string>) {
  return (
    hasId(t) &&
    typeof t.title === 'string' &&
    !!t.title.trim() &&
    typeof t.notes === 'string' &&
    (t.listId === '' || lists.has(t.listId)) &&
    typeof t.important === 'boolean' &&
    typeof t.done === 'boolean' &&
    validSchedule(t.day, t.time)
  )
}

export function parseSpace(text: string): Workspace {
  const data: Workspace = JSON.parse(text)
  if (
    !data ||
    typeof data.name !== 'string' ||
    !data.name.trim() ||
    typeof data.cover !== 'string' ||
    !covers.includes(data.cover) ||
    !Array.isArray(data.lists) ||
    !Array.isArray(data.tasks) ||
    !data.lists.every(
      (l: TaskList) =>
        hasId(l) &&
        typeof l.name === 'string' &&
        l.name.trim() &&
        typeof l.color === 'string' &&
        colors.includes(l.color),
    )
  ) {
    throw new Error('无法读取工作区')
  }
  const ids = new Set(data.lists.map((l) => l.id))
  if (
    ids.size !== data.lists.length ||
    !data.tasks.every((t) => validTask(t, ids)) ||
    new Set(data.tasks.map((t) => t.id)).size !== data.tasks.length
  ) {
    throw new Error('清单或任务格式不正确')
  }
  return data
}

export function loadSpace(today: string, locale: Locale) {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved !== null) return { space: parseSpace(saved), writable: true }
    const space = example(today, locale)
    localStorage.setItem(storageKey, JSON.stringify(space))
    return { space, writable: true }
  } catch {
    // Keep unknown or damaged data intact rather than replacing it with the demo.
    return { space: example(today, locale), writable: false }
  }
}
