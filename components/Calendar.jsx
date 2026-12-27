'use client'

import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useBoard } from './BoardContext'
import { cn } from '@/lib/utils'
import { byDeadline, colors, dateKey, dayFrom, formatDay } from '@/lib/board'
import { Button } from './ui/button'
import DueChart from './DueChart'
import { TaskList } from './TaskView'

export default function Calendar() {
  const { today, tasks, open, projects, calendarDay, setCalendarDay: setSelected } = useBoard()
  const selected = calendarDay || today
  const month = selected.slice(0, 7)
  const first = month + '-01'
  const offset = (new Date(first + 'T12:00:00').getDay() + 6) % 7
  const next = new Date(first + 'T12:00:00')
  next.setMonth(next.getMonth() + 1)
  const lastDay = Number(dayFrom(dateKey(next), -1).slice(-2))
  const cells = Math.ceil((offset + lastDay) / 7) * 7
  const dates = Array.from({ length: cells }, (_, i) => dayFrom(first, i - offset))
  const byDay = new Map()
  for (const task of tasks) {
    if (!byDay.has(task.date)) byDay.set(task.date, [])
    byDay.get(task.date).push(task)
  }
  const selectedTasks = (byDay.get(selected) || []).sort(byDeadline)
  const full = (key) => formatDay(key, { dateStyle: 'full' })
  const colorFor = (id) => colors[projects.find((p) => p.id === id).color]

  return (
    <div>
      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between p-4 sm:p-5">
          <h2>{formatDay(first, { month: 'long', year: 'numeric' })}</h2>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={() => setSelected(today)}>
              Today
            </Button>
            <button
              aria-label="Previous month"
              className="icon-button"
              onClick={() => setSelected(dayFrom(first, -1))}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              aria-label="Next month"
              className="icon-button"
              onClick={() => setSelected(dateKey(next))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 text-sm">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <div key={day} className="bg-secondary py-2 text-center font-medium text-slate-600">
              {day}
            </div>
          ))}
          {dates.map((key) => {
            const items = byDay.get(key) || []
            return (
              <button
                key={key}
                aria-pressed={key === selected}
                aria-label={full(key) + ', ' + items.length + ' tasks'}
                onClick={() => setSelected(key)}
                className={cn(
                  'flex min-h-16 flex-col items-center gap-1.5 border-t border-r p-1.5 hover:bg-secondary sm:min-h-24 sm:items-start sm:p-2',
                  !key.startsWith(month) && 'text-slate-400',
                  key === selected && 'bg-accent ring-2 ring-primary ring-inset',
                )}
              >
                <span
                  className={cn(
                    'grid size-7 place-items-center rounded-full font-semibold',
                    key === today && 'bg-primary text-white',
                  )}
                >
                  {Number(key.slice(-2))}
                </span>
                {items.length > 0 && (
                  <>
                    <span className="flex gap-0.5 sm:hidden">
                      {items.slice(0, 3).map((t) => (
                        <span
                          key={t.id}
                          className="size-1.5 rounded-full"
                          style={{ background: colorFor(t.projectId) }}
                        />
                      ))}
                    </span>
                    <span
                      className="hidden w-full truncate border-l-2 pl-1.5 text-left text-[13px] font-medium sm:block"
                      style={{ borderColor: colorFor(items[0].projectId) }}
                    >
                      {items[0].title}
                    </span>
                    {items.length > 1 && (
                      <span className="hidden text-[13px] text-muted-foreground sm:block">
                        +{items.length - 1} more
                      </span>
                    )}
                  </>
                )}
              </button>
            )
          })}
        </div>
      </section>
      <div className="mt-7 mb-4 flex items-center justify-between gap-3">
        <h2>{full(selected)}</h2>
        <Button variant="outline" onClick={() => open('task', { date: selected })}>
          <Plus />
          Add task
        </Button>
      </div>
      {selectedTasks.length ? (
        <TaskList tasks={selectedTasks} />
      ) : (
        <p className="panel p-7 text-center text-muted-foreground">No tasks due on this day.</p>
      )}
      <DueChart tasks={tasks} today={today} />
    </div>
  )
}
