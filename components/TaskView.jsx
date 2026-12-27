'use client'

import { useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Columns3, List, ListChecks, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import { useBoard } from './BoardContext'
import { byDeadline, filterTasks, priorities, statuses } from '@/lib/board'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'
import { Input } from './ui/input'
import TaskCard, { StatusBadge } from './TaskCard'
import { Select } from './Controls'

function TaskColumn({ status, tasks, renderTask, create, move }) {
  const [over, setOver] = useState(false)
  return (
    <section
      aria-label={status}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={(e) => {
        if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget))
          setOver(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        move(e.dataTransfer.getData('text/plain'), status)
      }}
      className={cn(
        'grid min-h-36 min-w-0 content-start gap-3 board-column rounded-xl bg-secondary p-3',
        over && 'ring-2 ring-primary',
      )}
    >
      <div className="flex items-center gap-2">
        <StatusBadge status={status} />
        <strong className="text-sm">{tasks.length}</strong>
        <button
          className="icon-button ml-auto bg-white"
          aria-label={'Add to ' + status}
          onClick={() => create(status)}
        >
          <Plus size={17} />
        </button>
      </div>
      {tasks.map(renderTask)}
      {!tasks.length && (
        <button
          className="rounded-xl border border-dashed border-slate-300 py-5 text-sm font-medium text-slate-600 hover:text-primary"
          onClick={() => create(status)}
        >
          Add a task
        </button>
      )}
    </section>
  )
}

export function TaskList({ tasks, board = false, status, projectId, date, priority }) {
  const { projects, today, change, open } = useBoard()
  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects])
  function renderTask(task) {
    return (
      <TaskCard
        key={task.id}
        task={task}
        project={projectMap.get(task.projectId)}
        today={today}
        open={open}
        change={change}
        board={board}
      />
    )
  }
  function move(id, destination) {
    const task = tasks.find((t) => t.id === id)
    if (task && task.status !== destination) {
      change(
        { type: 'task', value: { ...task, status: destination, example: false } },
        'Moved to ' + destination,
      )
    }
  }

  if (board)
    return (
      <div className={cn('grid gap-4', !status && 'md:grid-cols-3')}>
        {statuses
          .filter((s) => !status || status === s)
          .map((s) => (
            <TaskColumn
              key={s}
              status={s}
              tasks={tasks.filter((t) => t.status === s)}
              renderTask={renderTask}
              create={(s) => open('task', { projectId, status: s, priority, date })}
              move={move}
            />
          ))}
      </div>
    )
  return (
    <div className="panel task-list overflow-hidden">
      <div className="task-grid task-head">
        <span>Task name</span>
        <span>Project</span>
        <span>Priority</span>
        <span>Due date</span>
        <span>Status</span>
      </div>
      {tasks.map(renderTask)}
    </div>
  )
}

function Filters({ filters, setFilters, projectId, reset }) {
  const { projects } = useBoard()
  const update = (key) => (e) => setFilters({ ...filters, [key]: e.target.value })
  return (
    <div className="filters mb-4 grid grid-cols-2 items-center gap-3">
      <div className="filter-search relative col-span-2 min-w-0 flex-1">
        <Search size={16} className="absolute top-3 left-3 text-muted-foreground" />
        <Input
          aria-label="Search by title"
          type="search"
          placeholder="Search by title"
          value={filters.query}
          className="h-10 rounded-lg bg-white pl-9"
          onChange={update('query')}
        />
      </div>
      {!projectId && (
        <Select
          aria-label="Project filter"
          value={filters.projectId}
          onChange={update('projectId')}
          className="w-full"
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      )}
      <Select aria-label="Status filter" value={filters.status} onChange={update('status')}>
        <option value="">All statuses</option>
        {statuses.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </Select>
      <Select aria-label="Priority filter" value={filters.priority} onChange={update('priority')}>
        <option value="">All priorities</option>
        {priorities.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </Select>
      <button
        onClick={reset}
        className="flex items-center justify-center gap-1 text-sm font-medium text-slate-600 hover:text-primary"
      >
        <X size={15} />
        Clear
      </button>
    </div>
  )
}

const blank = { query: '', priority: '', status: '', projectId: '' }

export default function TaskView(props) {
  const param = useSearchParams().get('status')
  const initial = statuses.includes(param) ? param : ''
  return <TaskSection key={initial} {...props} initial={initial} />
}

export function TaskSection({ projectId, compact = false, initial = '' }) {
  const { tasks, open } = useBoard()
  const [filters, setFilters] = useState({ ...blank, status: initial })
  const [showFilters, setShowFilters] = useState(!compact)
  const [board, setBoard] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const selected = projectId || filters.projectId
  const matches = useMemo(
    () => filterTasks(tasks, { ...filters, projectId: selected }).sort(byDeadline),
    [tasks, filters, selected],
  )
  const active = Object.values(filters).filter(Boolean).length
  const canExpand = compact && !active && !board && matches.length > 5
  const sliced = canExpand && !expanded
  const reset = () => setFilters(blank)
  const create = () =>
    open('task', { projectId: selected, status: filters.status, priority: filters.priority })

  return (
    <section
      aria-label="Tasks"
      className={cn('tasks', board && 'board-mode', compact && 'compact')}
    >
      <div className="task-tools mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2>
          {compact ? 'My tasks' : projectId ? 'Project tasks' : 'All tasks'}{' '}
          <span className="number">{matches.length}</span>
        </h2>
        <div className="flex items-center gap-2.5">
          <div className="view-switch" role="group" aria-label="Task view">
            <button aria-pressed={!board} aria-label="List view" onClick={() => setBoard(false)}>
              <List size={16} />
              <span>List</span>
            </button>
            <button aria-pressed={board} aria-label="Board view" onClick={() => setBoard(true)}>
              <Columns3 size={16} />
              <span>Board</span>
            </button>
          </div>
          <Button
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            variant="outline"
            className="h-9 rounded-lg px-3!"
          >
            <SlidersHorizontal />
            Filter{active > 0 && ' (' + active + ')'}
          </Button>
        </div>
      </div>
      {showFilters && (
        <Filters filters={filters} setFilters={setFilters} reset={reset} projectId={projectId} />
      )}
      {!matches.length && (active || !board) ? (
        <div className="panel flex flex-col items-center gap-3 p-8 text-center">
          <ListChecks className="text-primary" size={28} />
          <p className="font-semibold">
            {active ? 'No tasks match these filters' : 'No tasks yet'}
          </p>
          <Button variant="outline" onClick={active ? reset : create}>
            {active ? 'Clear filters' : 'Add a task'}
          </Button>
        </div>
      ) : (
        <TaskList
          tasks={sliced ? matches.slice(0, 5) : matches}
          board={board}
          status={filters.status}
          priority={filters.priority}
          projectId={selected}
        />
      )}
      {compact && !board && !!matches.length && (
        <div className="list-footer">
          <button className="text-link" onClick={create}>
            <Plus size={16} />
            Add task
          </button>
          {canExpand && (
            <button onClick={() => setExpanded(!expanded)} className="text-link">
              {expanded ? 'Show fewer tasks' : 'Show all ' + matches.length + ' tasks'}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
