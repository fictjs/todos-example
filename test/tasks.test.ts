import { describe, expect, it } from 'vitest'
import { parseSpace } from '../src/lib/storage'
import {
  dayKey,
  relativeDay,
  deleteList,
  example,
  formatDay,
  inView,
  matches,
  localizeSamples,
  newTask,
  selectedTasks,
  shiftDay,
} from '../src/lib/tasks'

const today = '2026-12-29'

describe('local calendar', () => {
  it('keeps the calendar date instead of converting to UTC', () => {
    expect(dayKey(new Date(2026, 0, 1, 0, 1))).toBe('2026-01-01')
    expect(relativeDay('2026-12-28', today)).toBe('yesterday')
    expect(formatDay(today, today, 'en', true)).toBe('Tue, Dec 29')
    expect(formatDay('2027-01-01', today, 'en')).toBe('Jan 1, 2027')
    expect(formatDay(today, today, 'zh-CN', true)).toBe('12月29日 星期二')
    expect(formatDay('2027-01-01', today, 'zh-CN')).toBe('2027年1月1日')
  })
  it('shifts by days across year boundaries and leap days', () => {
    expect(shiftDay(today, 3)).toBe('2027-01-01')
    expect(shiftDay('2024-03-01', -1)).toBe('2024-02-29')
  })
  it('includes today and the following six days', () => {
    const upcoming = (day: string) => inView(newTask(day), 'upcoming', today, today)
    expect(upcoming(today)).toBe(true)
    expect(upcoming('2027-01-04')).toBe(true)
    expect(upcoming('2027-01-05')).toBe(false)
    expect(upcoming('2026-12-28')).toBe(false)
    expect(upcoming('')).toBe(false)
  })
})

describe('workspace', () => {
  it('translates only unchanged sample fields without mutating saved or user-created data', () => {
    const space = example(today, 'zh-CN')
    space.tasks[0].title = 'Customized'
    space.tasks[0].done = true
    space.tasks.push({ ...space.tasks[1], id: 'custom' })
    space.lists[1].name = '家务'
    const snapshot = structuredClone(space)
    const display = localizeSamples(space, 'en')
    expect(display.tasks[0]).toMatchObject({ title: 'Customized', done: true })
    expect(display.tasks[0].notes).toContain('usability')
    expect(display.tasks[1].title).toContain('sprint')
    expect(display.tasks.at(-1)).toEqual(snapshot.tasks.at(-1))
    expect(display.lists[0].name).toBe('Work')
    expect(display.lists[1].name).toBe('家务')
    expect(space).toEqual(snapshot)
  })

  it('finds notes outside the current view and applies the selected filter', () => {
    const { tasks } = example(today, 'zh-CN')
    const found = selectedTasks(tasks, 'list:life', today, today, '  可用性 ', 'important', 'manual')
    expect(found.map((t) => t.listId)).toEqual(['work'])
    expect(selectedTasks(tasks, 'all', today, today, '可用性', 'list:life', 'manual')).toEqual([])
  })
  it('orders by day then time, places undated tasks last, and leaves the source intact', () => {
    const tasks = [
      { ...newTask(''), time: '11:00' },
      newTask(today),
      { ...newTask(today), time: '11:00' },
      { ...newTask(today), time: '08:00' },
      newTask(shiftDay(today, 1)),
    ]
    expect(selectedTasks(tasks, 'all', today, today, '', 'any', 'date')).toEqual([
      tasks[3],
      tasks[2],
      tasks[1],
      tasks[4],
      tasks[0],
    ])
    expect(tasks[0].day).toBe('')
  })
  it('keeps tasks and notes when their list is deleted', () => {
    const before = example(today)
    const after = deleteList(before, 'work')
    expect(after.lists.some((list) => list.id === 'work')).toBe(false)
    expect(after.tasks).toHaveLength(before.tasks.length)
    expect(after.tasks[0]).toEqual({ ...before.tasks[0], listId: '' })
    expect(matches(after.tasks[0], 'unlisted')).toBe(true)
    expect(before.tasks[0].listId).toBe('work')
  })
  it('round-trips a normal workspace, including empty lists and no tasks', () => {
    const data = example(today)
    expect(parseSpace(JSON.stringify(data))).toEqual(data)
    const empty = { ...data, lists: [], tasks: [] }
    expect(parseSpace(JSON.stringify(empty))).toEqual(empty)
  })
  it('rejects invalid dates, duplicate IDs and dangling list references', () => {
    const data = example(today)
    const task = data.tasks[0]
    for (const invalid of [
      [{ ...task, day: '2026-02-30' }],
      [{ ...task, time: '24:01' }],
      [task, task],
      [{ ...task, listId: 'missing' }],
      [{ ...task, done: 'true' }],
    ]) {
      expect(() => parseSpace(JSON.stringify({ ...data, tasks: invalid }))).toThrow()
    }
  })
})
