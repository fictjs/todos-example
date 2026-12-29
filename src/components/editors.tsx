import { $state, untrack } from 'fict'
import { createSignal } from 'fict/advanced'
import { Check, Trash2 } from 'lucide'
import type { Planner } from '~/lib/planner'
import { colors, validSchedule, type Color, type Task, type TaskList } from '~/lib/tasks'
import { CoverChoices } from './cover'
import { Icon } from './icon'
import { DatePicker, keepPickerOpen, ListPicker, TimePicker } from './pickers'
import { Priority } from './priority'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPortal,
  AlertDialogTitle,
} from './ui/alert-dialog'
import { Button } from './ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogPortal,
  DialogTitle,
} from './ui/dialog'
import {
  Field,
  FieldGroup,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from './ui/field'
import { Form } from './ui/form'
import { Input } from './ui/input'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import { Textarea } from './ui/textarea'

function formValues(event: Event) {
  event.preventDefault()
  const data = new FormData(event.currentTarget as HTMLFormElement)
  return (name: string) => String(data.get(name) || '').trim()
}

function Actions(props: { app: Planner; label: string; remove?: () => void }) {
  return (
    <DialogFooter class="actions">
      {props.remove && (
        <Button variant="ghost" type="button" class="text-button danger" onClick={props.remove}>
          <Icon icon={Trash2} size={16} />
          删除
        </Button>
      )}
      <Button variant="ghost" type="button" onClick={() => props.app.editor(null)}>
        取消
      </Button>
      <Button type="submit" class="primary">
        {props.label}
      </Button>
    </DialogFooter>
  )
}

function TaskForm({ app, task }: { app: Planner; task: Task }) {
  const day = createSignal(task.day)
  const time = createSignal(task.time)
  const list = createSignal(task.listId)
  const important = createSignal(task.important)
  let error = $state('')
  const remove = () => app.removeTasks(new Set([task.id]))

  function save(event: Event) {
    const get = formValues(event)
    if (!get('title')) {
      error = '请填写任务名称'
      return
    }
    if (!validSchedule(day(), time())) {
      error = '请检查日期和时间'
      return
    }
    app.saveTask({
      ...task,
      title: get('title'),
      notes: get('notes'),
      listId: list(),
      day: day(),
      time: time(),
      important: important(),
    })
  }
  return (
    <Form onSubmit={save} class="editor">
      <DialogTitle>{task.id ? '编辑任务' : '添加任务'}</DialogTitle>
      <DialogDescription class="sr-only">填写任务的名称、备注、日期和所属清单</DialogDescription>
      <Field>
        <FieldLabel for="task-title">任务名称</FieldLabel>
        <Input
          id="task-title"
          name="title"
          value={task.title}
          maxLength={160}
          placeholder="准备做些什么？"
          required
          autoComplete="off"
        />
      </Field>
      <Field>
        <FieldLabel for="task-notes">备注</FieldLabel>
        <Textarea
          id="task-notes"
          name="notes"
          value={task.notes}
          maxLength={4000}
          rows={3}
          placeholder="补充一些细节…"
        />
      </Field>
      <FieldGroup class="field-row">
        <FieldSet>
          <FieldLegend variant="label">日期</FieldLegend>
          <DatePicker mode="editor" today={app.today()} day={day()} onDay={day} />
        </FieldSet>
        <FieldSet>
          <FieldLegend variant="label">时间</FieldLegend>
          <TimePicker time={time()} onChange={time} />
        </FieldSet>
      </FieldGroup>
      <FieldGroup class="field-row">
        <FieldSet>
          <FieldLegend variant="label">所属清单</FieldLegend>
          <ListPicker lists={app.lists()} id={list()} onChange={list} />
        </FieldSet>
        <Priority labeled active={important()} onChange={important} />
      </FieldGroup>
      {error && <FieldError role="alert">{error}</FieldError>}
      <Actions
        app={app}
        label={task.id ? '保存修改' : '添加任务'}
        remove={task.id ? remove : undefined}
      />
    </Form>
  )
}

function ListForm({ app, list }: { app: Planner; list: TaskList }) {
  const color = createSignal<Color>(list.color)
  let error = $state('')
  const choices = Object.keys(colors) as Color[]
  const remove = () => app.removeList(list)
  function save(event: Event) {
    const name = formValues(event)('name')
    if (!name) error = '请填写清单名称'
    else if (app.lists().some((l) => l.id !== list.id && l.name === name)) error = '已有同名清单'
    else app.saveList({ id: list.id, name, color: color() })
  }
  return (
    <Form onSubmit={save} class="editor">
      <DialogTitle>{list.id ? '编辑清单' : '新建清单'}</DialogTitle>
      <DialogDescription class="sr-only">设置清单名称和标识颜色</DialogDescription>
      <Field>
        <FieldLabel for="list-name">清单名称</FieldLabel>
        <Input
          id="list-name"
          name="name"
          placeholder="例如，旅行计划"
          value={list.name}
          autoComplete="off"
          required
          maxLength={24}
        />
      </Field>
      <FieldSet>
        <FieldLegend variant="label">清单颜色</FieldLegend>
        <RadioGroup
          class="swatches"
          aria-label="清单颜色"
          value={color}
          onValueChange={color}
          orientation="horizontal"
        >
          {choices.map((value) => (
            <RadioGroupItem
              key={value}
              data-color={value}
              title={colors[value]}
              value={value}
              aria-label={colors[value]}
            >
              <Icon icon={Check} size={16} stroke={3} />
            </RadioGroupItem>
          ))}
        </RadioGroup>
      </FieldSet>
      {error && <FieldError role="alert">{error}</FieldError>}
      {list.id && (
        <FieldDescription class="note">删除清单后，里面的任务会保留在「未分类」中。</FieldDescription>
      )}
      <Actions
        app={app}
        label={list.id ? '保存修改' : '创建清单'}
        remove={list.id ? remove : undefined}
      />
    </Form>
  )
}

function ProfileForm({ app }: { app: Planner }) {
  const theme = createSignal(app.space().cover)
  let error = $state('')
  function save(event: Event) {
    const name = formValues(event)('name')
    if (!name) error = '请填写昵称'
    else app.profile(name, theme())
  }
  return (
    <Form class="editor" onSubmit={save}>
      <DialogTitle>个人设置</DialogTitle>
      <DialogDescription class="note">你的任务和偏好保存在当前浏览器中。</DialogDescription>
      <Field>
        <FieldLabel for="profile-name">昵称</FieldLabel>
        <Input
          id="profile-name"
          name="name"
          value={app.space().name}
          maxLength={24}
          autoComplete="off"
          required
        />
      </Field>
      <FieldSet>
        <FieldLegend variant="label">清单封面</FieldLegend>
        <CoverChoices current={theme()} choose={theme} />
      </FieldSet>
      {error && <FieldError role="alert">{error}</FieldError>}
      <Actions app={app} label="保存设置" />
    </Form>
  )
}

export function EditorDialog({ app }: { app: Planner }) {
  const item = untrack(() => app.editor())
  if (!item) return null
  const menu = document.activeElement?.closest('[role="menu"]')
  const previous =
    document.getElementById(menu?.getAttribute('aria-labelledby') || '') ?? document.activeElement
  const focusFirst = (event: Event) => {
    event.preventDefault()
    const panel = event.currentTarget as HTMLElement
    // A closing menu may restore focus to its trigger during this frame.
    requestAnimationFrame(() => {
      if (panel.isConnected && !panel.contains(document.activeElement)) {
        panel.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true })
      }
    })
  }
  const restore = (event: Event) => {
    event.preventDefault()
    // A mobile sheet may have closed, or the action may have removed the triggering row.
    if (previous instanceof HTMLElement && previous !== document.body && previous.isConnected) {
      previous.focus({ preventScroll: true })
      if (document.activeElement === previous) return
    }
    const sidebar = item.kind === 'profile' || item.kind === 'list'
    const fallback = sidebar && document.getElementById('sidebar-trigger')
    const target =
      fallback ||
      document.querySelector<HTMLElement>('.quick-add:not([hidden]) .quick-field, .toggle-section')
    target?.focus({ preventScroll: true })
  }
  const toggle = (open: boolean) => {
    if (!open) app.editor(null)
  }
  if (item.kind === 'clear') {
    return (
      <AlertDialog defaultOpen onOpenChange={toggle}>
        <AlertDialogPortal>
          <AlertDialogContent
            class="editor-modal clear-confirm"
            onOpenAutoFocus={focusFirst}
            onCloseAutoFocus={restore}
          >
            <AlertDialogHeader>
              <AlertDialogTitle>清空已完成的任务？</AlertDialogTitle>
              <AlertDialogDescription class="note">
                将删除当前视图中的 {item.ids.size} 项已完成任务，其他任务会保留。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter class="actions">
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                class="primary destructive"
                onClick={() => app.removeTasks(item.ids)}
              >
                确认清空
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialog>
    )
  }
  return (
    <Dialog defaultOpen onOpenChange={toggle}>
      <DialogPortal>
        <DialogContent
          class="editor-modal"
          aria-modal="true"
          onInteractOutside={keepPickerOpen}
          onOpenAutoFocus={focusFirst}
          onCloseAutoFocus={restore}
        >
          {item.kind === 'task' && <TaskForm app={app} task={item.task} />}
          {item.kind === 'list' && <ListForm app={app} list={item.list} />}
          {item.kind === 'profile' && <ProfileForm app={app} />}
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
