import { useState } from 'react'
import { Check } from 'lucide-react'
import { colors, priorities, statuses } from '@/lib/board'
import { useBoard } from './BoardContext'
import { Select, icons } from './Controls'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { DialogFooter } from './ui/dialog'

function Actions({ close, label, error }) {
  return (
    <>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <DialogFooter className="mt-2">
        <Button type="button" onClick={close} variant="outline">
          Cancel
        </Button>
        <Button type="submit">{label}</Button>
      </DialogFooter>
    </>
  )
}

export function TaskForm({ modal, close }) {
  const { projects, today, change } = useBoard()
  const [error, setError] = useState('')
  const task = modal.item
  const initial = task || modal

  function save(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    values.title = values.title.trim()
    values.description = values.description.trim()
    if (!values.title) return setError('Enter a task title.')
    if (!projects.some((p) => p.id === values.projectId)) return setError('Choose a project.')
    change(
      { type: 'task', value: { ...values, id: task?.id || crypto.randomUUID() } },
      task ? 'Task updated' : 'Task created',
    )
    close()
  }

  return (
    <form className="edit-form" onSubmit={save}>
      <label>
        Task title
        <Input
          name="title"
          defaultValue={task?.title}
          placeholder="What needs to be done?"
          maxLength={120}
          required
        />
      </label>
      <label>
        Description
        <Textarea
          name="description"
          maxLength={1500}
          placeholder="Add details (optional)"
          defaultValue={task?.description}
        />
      </label>
      <label>
        Project
        <Select name="projectId" defaultValue={initial.projectId || projects[0].id} required>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          Priority
          <Select name="priority" defaultValue={initial.priority || 'Medium'}>
            {priorities.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </label>
        <label>
          Status
          <Select name="status" defaultValue={initial.status || 'To Do'}>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </label>
      </div>
      <label>
        Due date
        <Input
          name="date"
          type="date"
          required
          min="1000-01-01"
          max="9999-12-31"
          defaultValue={initial.date || today}
        />
      </label>
      <Actions error={error} close={close} label={task ? 'Save changes' : 'Create task'} />
    </form>
  )
}

export function ProjectForm({ modal, close }) {
  const { change, projects, open } = useBoard()
  const project = modal.item
  const [color, setColor] = useState(project?.color || 'Teal')
  const [error, setError] = useState('')

  function save(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    values.name = values.name.trim()
    values.description = values.description.trim()
    if (!values.name) return setError('Enter a project name.')
    if (
      projects.some(
        (p) => p.id !== project?.id && p.name.toLowerCase() === values.name.toLowerCase(),
      )
    ) {
      return setError('A project with that name already exists.')
    }
    const id = project?.id || crypto.randomUUID()
    change(
      { type: 'project', value: { ...values, color, id } },
      project ? 'Project updated' : 'Project created',
    )
    if (modal.nextTask) open('task', { ...modal.nextTask, projectId: id, afterCreate: true })
    else close()
  }

  return (
    <form className="edit-form" onSubmit={save}>
      {modal.nextTask && (
        <p className="text-sm text-muted-foreground">
          Create a project first. Then you can add your task.
        </p>
      )}
      <label>
        Project name
        <Input
          name="name"
          defaultValue={project?.name}
          placeholder="e.g. Portfolio website"
          required
          maxLength={60}
        />
      </label>
      <label>
        Description
        <Textarea
          name="description"
          maxLength={500}
          placeholder="What’s the goal? (optional)"
          defaultValue={project?.description}
        />
      </label>
      <label>
        Project icon
        <Select name="icon" defaultValue={project?.icon || 'Folder'}>
          {Object.keys(icons).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </Select>
      </label>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Project colour</legend>
        <div className="flex flex-wrap gap-3">
          {Object.entries(colors).map(([name, value]) => (
            <button
              type="button"
              key={name}
              className="grid size-8 place-items-center rounded-full text-white aria-pressed:ring-2 aria-pressed:ring-slate-500 aria-pressed:ring-offset-2"
              aria-label={name}
              aria-pressed={name === color}
              style={{ backgroundColor: value }}
              onClick={() => setColor(name)}
            >
              {name === color && <Check size={17} />}
            </button>
          ))}
        </div>
      </fieldset>
      <Actions error={error} close={close} label={project ? 'Save changes' : 'Create project'} />
    </form>
  )
}
