import { useTranslations } from '@fictjs/i18n'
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
  const t = useTranslations()
  return (
    <DialogFooter class="actions">
      {props.remove && (
        <Button variant="ghost" type="button" class="text-button danger" onClick={props.remove}>
          <Icon icon={Trash2} size={16} />
          {t('delete')}
        </Button>
      )}
      <Button variant="ghost" type="button" onClick={() => props.app.editor(null)}>
        {t('cancel')}
      </Button>
      <Button type="submit" class="primary">
        {props.label}
      </Button>
    </DialogFooter>
  )
}

function TaskForm({ app, task }: { app: Planner; task: Task }) {
  const t = useTranslations()
  const day = createSignal(task.day)
  const time = createSignal(task.time)
  const list = createSignal(task.listId)
  const important = createSignal(task.important)
  let error = $state('')
  const remove = () => app.removeTasks(new Set([task.id]))

  function save(event: Event) {
    const get = formValues(event)
    if (!get('title')) {
      error = t('missingTitle')
      return
    }
    if (!validSchedule(day(), time())) {
      error = t('invalidSchedule')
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
      <DialogTitle>{task.id ? t('editTask') : t('addTask')}</DialogTitle>
      <DialogDescription class="sr-only">{t('taskHint')}</DialogDescription>
      <Field>
        <FieldLabel for="task-title">{t('taskName')}</FieldLabel>
        <Input
          id="task-title"
          name="title"
          value={task.title}
          maxLength={160}
          placeholder={t('namePlaceholder')}
          required
          autoComplete="off"
        />
      </Field>
      <Field>
        <FieldLabel for="task-notes">{t('notes')}</FieldLabel>
        <Textarea
          id="task-notes"
          name="notes"
          value={task.notes}
          maxLength={4000}
          rows={3}
          placeholder={t('notesPlaceholder')}
        />
      </Field>
      <FieldGroup class="field-row">
        <FieldSet>
          <FieldLegend variant="label">{t('date')}</FieldLegend>
          <DatePicker mode="editor" today={app.today()} day={day()} onDay={day} />
        </FieldSet>
        <FieldSet>
          <FieldLegend variant="label">{t('time')}</FieldLegend>
          <TimePicker time={time()} onChange={time} />
        </FieldSet>
      </FieldGroup>
      <FieldGroup class="field-row">
        <FieldSet>
          <FieldLegend variant="label">{t('taskList')}</FieldLegend>
          <ListPicker lists={app.lists()} id={list()} onChange={list} />
        </FieldSet>
        <Priority labeled active={important()} onChange={important} />
      </FieldGroup>
      {error && <FieldError role="alert">{error}</FieldError>}
      <Actions
        app={app}
        label={task.id ? t('save') : t('addTask')}
        remove={task.id ? remove : undefined}
      />
    </Form>
  )
}

function ListForm({ app, list }: { app: Planner; list: TaskList }) {
  const t = useTranslations()
  const color = createSignal<Color>(list.color)
  let error = $state('')
  const remove = () => app.removeList(list)
  function save(event: Event) {
    const name = formValues(event)('name')
    if (!name) error = t('missingList')
    else if (app.lists().some((l) => l.id !== list.id && l.name === name)) error = t('duplicateList')
    else app.saveList({ id: list.id, name, color: color() })
  }
  return (
    <Form onSubmit={save} class="editor">
      <DialogTitle>{list.id ? t('editList') : t('newList')}</DialogTitle>
      <DialogDescription class="sr-only">{t('listHint')}</DialogDescription>
      <Field>
        <FieldLabel for="list-name">{t('listName')}</FieldLabel>
        <Input
          id="list-name"
          name="name"
          placeholder={t('listPlaceholder')}
          value={list.name}
          autoComplete="off"
          required
          maxLength={24}
        />
      </Field>
      <FieldSet>
        <FieldLegend variant="label">{t('listColor')}</FieldLegend>
        <RadioGroup
          class="swatches"
          aria-label={t('listColor')}
          value={color}
          onValueChange={color}
          orientation="horizontal"
        >
          {colors.map((value) => (
            <RadioGroupItem
              key={value}
              data-color={value}
              title={t(value)}
              value={value}
              aria-label={t(value)}
            >
              <Icon icon={Check} size={16} stroke={3} />
            </RadioGroupItem>
          ))}
        </RadioGroup>
      </FieldSet>
      {error && <FieldError role="alert">{error}</FieldError>}
      {list.id && <FieldDescription class="note">{t('deleteListHint')}</FieldDescription>}
      <Actions
        app={app}
        label={list.id ? t('save') : t('createList')}
        remove={list.id ? remove : undefined}
      />
    </Form>
  )
}

function ProfileForm({ app }: { app: Planner }) {
  const t = useTranslations()
  const theme = createSignal(app.space().cover)
  let error = $state('')
  function save(event: Event) {
    const name = formValues(event)('name')
    if (!name) error = t('missingName')
    else app.profile(name, theme())
  }
  return (
    <Form class="editor" onSubmit={save}>
      <DialogTitle>{t('profile')}</DialogTitle>
      <DialogDescription class="note">{t('profileHint')}</DialogDescription>
      <Field>
        <FieldLabel for="profile-name">{t('nickname')}</FieldLabel>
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
        <FieldLegend variant="label">{t('cover')}</FieldLegend>
        <CoverChoices current={theme()} choose={theme} />
      </FieldSet>
      {error && <FieldError role="alert">{error}</FieldError>}
      <Actions app={app} label={t('saveSettings')} />
    </Form>
  )
}

export function EditorDialog({ app }: { app: Planner }) {
  const t = useTranslations()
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
              <AlertDialogTitle>{t('clearTitle')}</AlertDialogTitle>
              <AlertDialogDescription class="note">
                {t('clearDescription', { count: item.ids.size })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter class="actions">
              <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                class="primary destructive"
                onClick={() => app.removeTasks(item.ids)}
              >
                {t('confirmClear')}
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
          closeLabel={t('close')}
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
