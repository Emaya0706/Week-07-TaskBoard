'use client'

import Link from 'next/link'
import { CalendarDays, CircleCheck, CircleDashed, CircleDot, ListChecks } from 'lucide-react'
import { useBoard } from './BoardContext'
import { ProjectGrid } from './Projects'
import { TaskSection } from './TaskView'
import { formatDay, summary } from '@/lib/board'

const metrics = [
  ['Total tasks', 'total', ListChecks, 'total'],
  ['To do', 'To Do', CircleDashed, 'todo'],
  ['In progress', 'In Progress', CircleDot, 'working'],
  ['Completed', 'Completed', CircleCheck, 'done'],
]

function Overview({ counts }) {
  const percentage = counts.total ? Math.round((counts.Completed * 100) / counts.total) : 0
  return (
    <section className="overview" aria-label="Task summary">
      {metrics.map(([label, key, Icon, tone]) => (
        <Link
          key={key}
          href={key === 'total' ? '/tasks/' : '/tasks/?status=' + encodeURIComponent(key)}
          className={'stat ' + tone}
          aria-label={label + ' ' + counts[key]}
        >
          <Icon size={23} aria-hidden="true" />
          <span>
            <strong>{counts[key]}</strong>
            {label}
          </span>
          {key === 'Completed' && (
            <span
              className="completion"
              title={percentage + '% of all tasks completed'}
              style={{ '--amount': percentage + '%' }}
            >
              {percentage}%
            </span>
          )}
        </Link>
      ))}
    </section>
  )
}

export default function Dashboard() {
  const { hour, name, today, tasks, setCalendarDay } = useBoard()
  const period = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
  const counts = summary(tasks)
  const due = tasks.filter((t) => t.date === today && t.status !== 'Completed').length

  return (
    <>
      <section className="welcome">
        <div>
          <p className="date-line">
            <CalendarDays size={16} />
            {formatDay(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <h2>
            Good {period}, <em>{name.trim().split(' ')[0]}!</em>
          </h2>
          <p className="brief">
            {counts.pending ? (
              <>
                You have{' '}
                <strong>
                  {counts.pending} pending {counts.pending === 1 ? 'task' : 'tasks'}
                </strong>
                {' and '}
                <Link href="/calendar/" onClick={() => setCalendarDay(today)}>
                  {due || 'none'} due today
                </Link>
                .
              </>
            ) : tasks.length ? (
              'All tasks complete. Enjoy the break!'
            ) : (
              'Create a project to plan your first task.'
            )}
          </p>
        </div>
        <img className="desk-cat" src={(process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/desk-cat.webp"} alt="" width="1200" height="400" />
      </section>
      <Overview counts={counts} />
      <div className="desk">
        <TaskSection compact />
        <ProjectGrid compact />
      </div>
    </>
  )
}
