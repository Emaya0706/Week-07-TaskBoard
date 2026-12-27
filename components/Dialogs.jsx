import { useState } from 'react'
import ThemePicker from './ThemePicker'
import { Search } from 'lucide-react'
import { useBoard } from './BoardContext'
import { byDeadline, dueLabel, filterTasks } from '@/lib/board'
import { Dialog, DialogContent, DialogFooter, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { ProjectForm, TaskForm } from './Forms'
import { ProjectIcon } from './Controls'

function Lookup({ reminders }) {
  const { tasks, projects, today, open } = useBoard()
  const [query, setQuery] = useState('')
  const results = reminders
    ? tasks.filter((t) => t.status !== 'Completed' && t.date <= today)
    : filterTasks(tasks, { query })
  return (
    <>
      {!reminders && (
        <div className="relative">
          <Search size={17} className="absolute top-3 left-3 text-muted-foreground" />
          <Input
            aria-label="Task title"
            className="h-10 pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by task title"
          />
        </div>
      )}
      <div className="grid max-h-[50dvh] gap-1 overflow-y-auto">
        {results.sort(byDeadline).map((t) => {
          const project = projects.find((p) => p.id === t.projectId)
          return (
            <button
              className="flex min-w-0 items-center gap-3 rounded-lg p-2 text-left hover:bg-slate-50"
              key={t.id}
              onClick={() => open('task', { item: t })}
            >
              <ProjectIcon className="size-9" project={project} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{t.title}</span>
                <span className="block truncate text-[13px] text-muted-foreground">
                  {project.name} · {t.status}
                </span>
              </span>
              <span className="text-sm">
                {reminders && t.date < today ? 'Overdue · ' : ''}
                {dueLabel(t.date, today)}
              </span>
            </button>
          )
        })}
        {!results.length && (
          <p className="py-6 text-center text-muted-foreground">
            {reminders ? 'No overdue tasks or tasks due today.' : 'No matching tasks.'}
          </p>
        )}
      </div>
    </>
  )
}

function Settings({ close }) {
  const { name, open, change, projects, tasks } = useBoard()
  function save(event) {
    event.preventDefault()
    const name = new FormData(event.currentTarget).get('name').trim()
    if (!name) return
    change({ type: 'rename', name }, 'Name updated')
    close()
  }
  return (
    <>
      <form onSubmit={save} className="edit-form">
        <label>
          Display name
          <Input name="name" required pattern=".*\S.*" maxLength={32} defaultValue={name} />
        </label>
        <Button className="justify-self-start">Save changes</Button>
      </form>
      <div className="space-y-3 border-t pt-4 text-sm">
        <button className="text-link" onClick={() => open('themes')}>
          Change colour theme
        </button>
        <h3 className="font-bold">Personal workspace</h3>
        <p className="text-muted-foreground">
          Your projects and tasks are saved in this browser on this device. Clearing site data
          removes them.
        </p>
        {[...projects, ...tasks].some((item) => item.example) && (
          <Button onClick={() => open('clear-examples')} variant="outline">
            Remove sample data
          </Button>
        )}
      </div>
    </>
  )
}

const titles = {
  task: 'New task',
  project: 'New project',
  search: 'Search tasks',
  alerts: 'Due today & overdue',
  settings: 'Settings',
  themes: 'Colour themes',
  help: 'Help & shortcuts',
  'remove-project': 'Delete project?',
  'remove-task': 'Delete task?',
  'clear-examples': 'Remove sample data?',
}

export default function Dialogs({ modal, close, removeProject }) {
  const { type, item } = modal
  const { tasks, change } = useBoard()
  const form = type === 'task' || type === 'project'
  const count = tasks.filter((t) => t.projectId === item?.id).length
  const clearing = type === 'clear-examples'
  function confirm() {
    if (type === 'remove-project') return removeProject(item)
    change({ type, id: item?.id }, clearing ? 'Sample data removed' : 'Task deleted')
    close()
  }
  return (
    <Dialog
      open
      onOpenChange={(visible) => {
        if (!visible) close()
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[90dvh] overflow-y-auto rounded-2xl bg-white"
      >
        <DialogTitle className="pr-8 text-xl font-bold tracking-tight">
          {form && item ? 'Edit ' + type : titles[type]}
        </DialogTitle>
        {type === 'task' && <TaskForm modal={modal} close={close} />}
        {type === 'project' && <ProjectForm modal={modal} close={close} />}
        {(type === 'search' || type === 'alerts') && <Lookup reminders={type === 'alerts'} />}
        {type === 'settings' && <Settings close={close} />}
        {type === 'themes' && (
          <>
            <p className="text-sm text-muted-foreground">
              Choose a palette for this workspace. Changes save automatically.
            </p>
            <ThemePicker />
            <DialogFooter>
              <Button onClick={close}>Done</Button>
            </DialogFooter>
          </>
        )}
        {type === 'help' && (
          <div className="grid gap-4 text-[15px] text-slate-700">
            <p>
              Press <kbd>N</kbd> to add a task. Press <kbd>Ctrl</kbd> or <kbd>⌘</kbd> with{' '}
              <kbd>K</kbd> to search all tasks. Press <kbd>Esc</kbd> to close a dialog.
            </p>
            <p>
              Select a task title to edit it. Tap its status or drag the card to another column in
              Board view. Tick the checkbox to complete a task.
            </p>
            <p>
              Pending tasks include To Do and In Progress. Open Calendar to see how deadlines are
              spread across two weeks.
            </p>
            <p>
              Use the plus beside My projects to create a project. Open its three-dot menu to rename
              or delete it.
            </p>
          </div>
        )}
        {(type.startsWith('remove-') || clearing) && (
          <>
            <p className="wrap-anywhere text-slate-600">
              {clearing ? (
                'This removes unchanged sample tasks and unused sample projects. Your own tasks and edited items stay.'
              ) : (
                <>
                  This permanently deletes <strong>{item.title || item.name}</strong>
                  {type === 'remove-project' &&
                    ' and its ' + count + (count === 1 ? ' task' : ' tasks')}
                  . This cannot be undone.
                </>
              )}
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirm}>
                {clearing ? 'Remove samples' : 'Delete'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
