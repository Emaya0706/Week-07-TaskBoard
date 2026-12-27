import { memo } from 'react'
import { CalendarDays, Check, ChevronDown, Flag } from 'lucide-react'
import { Badge } from './ui/badge'
import { Choice, ItemMenu, Popup } from './Controls'
import { colors, dueLabel, formatDay, priorities, statuses } from '@/lib/board'
import { cn } from '@/lib/utils'

const statusStyles = {
  'To Do': 'bg-[#eeefeb] text-[#505954]',
  'In Progress': 'bg-[#fff0ca] text-[#8a540d]',
  Completed: 'bg-[#dcf0e6] text-[#16634c]',
}
const priorityStyles = { High: 'text-[#c14331]', Medium: 'text-[#9c6009]', Low: 'text-[#26735f]' }

export function StatusBadge({ status }) {
  return (
    <Badge
      className={cn(
        'gap-1.5 rounded-md px-2.5 py-1 text-[13px] font-semibold',
        statusStyles[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-80" />
      {status}
    </Badge>
  )
}

function TaskCard({ task, project, today, change, open, board = false }) {
  const done = task.status === 'Completed'
  const late = task.date < today && !done
  const edit = () => open('task', { item: task })
  function update(field, value) {
    if (task[field] !== value) {
      change(
        { type: 'task', value: { ...task, [field]: value, example: false } },
        field === 'status' ? 'Moved to ' + value : 'Priority updated',
      )
    }
  }
  const projectLabel = (
    <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
      <span
        className="size-2 shrink-0 rounded-full"
        style={{ background: colors[project.color] }}
      />
      <span className="truncate" title={project.name}>
        {project.name}
      </span>
    </span>
  )
  const title = (
    <div className="flex min-w-0 items-center gap-3">
      <button
        className={cn('task-check', done && 'checked')}
        role="checkbox"
        aria-checked={done}
        aria-label={'Complete ' + task.title}
        onClick={() => update('status', done ? 'To Do' : 'Completed')}
      >
        <Check size={13} strokeWidth={3} />
      </button>
      <button
        className={cn(
          'task-title text-left text-[15px] font-semibold hover:text-primary',
          done && 'text-muted-foreground line-through',
        )}
        title={task.title}
        onClick={edit}
      >
        {task.title}
      </button>
    </div>
  )
  const status = (
    <Popup
      trigger={
        <button
          aria-label={'Status for ' + task.title + ', ' + task.status}
          className="w-fit rounded-full hover:brightness-95"
        >
          <StatusBadge status={task.status} />
        </button>
      }
    >
      {statuses.map((s) => (
        <Choice key={s} checked={task.status === s} onSelect={() => update('status', s)}>
          <StatusBadge status={s} />
        </Choice>
      ))}
    </Popup>
  )
  const priority = (
    <Popup
      trigger={
        <button
          title={task.priority + ' priority'}
          aria-label={'Priority for ' + task.title + ', ' + task.priority}
          className={cn(
            'group flex w-fit items-center gap-1.5 font-medium',
            priorityStyles[task.priority],
          )}
        >
          <Flag size={14} fill="currentColor" />
          <span>{task.priority}</span>
          <ChevronDown size={12} className="opacity-0 group-hover:opacity-100" />
        </button>
      }
    >
      {priorities.map((p) => (
        <Choice key={p} checked={task.priority === p} onSelect={() => update('priority', p)}>
          <Flag size={14} fill="currentColor" className={priorityStyles[p]} />
          {p}
        </Choice>
      ))}
    </Popup>
  )
  const date = (
    <time
      dateTime={task.date}
      title={formatDay(task.date, { dateStyle: 'long' })}
      className={cn(
        'flex items-center gap-1.5 whitespace-nowrap text-muted-foreground',
        late && 'font-semibold text-red-700',
      )}
    >
      <CalendarDays size={15} />
      {late && <span className="sr-only">Overdue </span>}
      {dueLabel(task.date, today)}
    </time>
  )
  const actions = <ItemMenu type="task" item={task} />

  if (board)
    return (
      <article
        className="panel grid min-w-0 cursor-grab gap-3 p-4 text-sm active:cursor-grabbing"
        draggable
        onDragStart={(e) => e.dataTransfer.setData('text/plain', task.id)}
      >
        <div className="flex items-center justify-between gap-2">
          {projectLabel}
          {actions}
        </div>
        {title}
        {task.description && (
          <p className="line-clamp-3 wrap-anywhere text-muted-foreground">{task.description}</p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-1">
          {priority}
          {date}
        </div>
        {status}
      </article>
    )
  return (
    <article className="task-row task-grid text-sm">
      <div className="cell-title min-w-0">{title}</div>
      <div className="cell-project min-w-0">{projectLabel}</div>
      <div className="cell-priority">{priority}</div>
      <div className="cell-date">{date}</div>
      <div className="cell-status">{status}</div>
      <div className="cell-actions">{actions}</div>
    </article>
  )
}

export default memo(TaskCard)
