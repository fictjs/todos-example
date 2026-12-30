import { useTranslations } from '@fictjs/i18n'
import { $state } from 'fict'
import { CornerDownLeft, Plus } from 'lucide'
import type { Planner } from '~/lib/planner'
import type { Task } from '~/lib/tasks'
import { Icon } from './icon'
import { DatePicker, ListPicker } from './pickers'
import { Priority } from './priority'
import { Button } from './ui/button'
import { Form } from './ui/form'
import { InputGroup, InputGroupAddon, InputGroupInput } from './ui/input-group'

export function QuickAdd({ app }: { app: Planner }) {
  const t = useTranslations()
  let draft = $state<Partial<Task>>({})
  const fields = () => ({ ...app.defaults(), ...draft })
  const setDay = (day: string) => {
    draft = { ...draft, day }
  }
  const setTime = (time: string) => {
    draft = { ...draft, time }
  }
  const setList = (listId: string) => {
    draft = { ...draft, listId }
  }
  const setPriority = (important: boolean) => {
    draft = { ...draft, important }
  }
  function submit(event: Event) {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    const title = form.querySelector<HTMLInputElement>('input[name="quick-title"]')!
    const task = { ...fields(), title: title.value.trim() }
    if (!task.title) {
      app.editor({ kind: 'task', task })
      return
    }
    app.saveTask(task)
    title.value = ''
    title.focus()
    draft = {}
  }
  return (
    <Form
      class="quick-add"
      hidden={app.onlyDone() || app.searching()}
      aria-label={t('quickAdd')}
      onSubmit={submit}
    >
      <InputGroup class="quick-text">
        <InputGroupAddon>
          <Icon icon={Plus} size={22} stroke={2} />
        </InputGroupAddon>
        <InputGroupInput
          class="quick-field"
          name="quick-title"
          aria-label={t('newTask')}
          maxLength={160}
          placeholder={t('placeholder')}
          autoComplete="off"
        />
      </InputGroup>
      <div class="quick-tools">
        <DatePicker
          mode="quick"
          today={app.today()}
          day={fields().day}
          time={fields().time}
          onDay={setDay}
          onTime={setTime}
        />
        <ListPicker compact lists={app.lists()} id={fields().listId} onChange={setList} />
        <Priority active={fields().important} onChange={setPriority} />
        <Button class="primary add" type="submit">
          {t('add')}
          <Icon icon={CornerDownLeft} size={14} stroke={2.2} />
        </Button>
      </div>
    </Form>
  )
}
