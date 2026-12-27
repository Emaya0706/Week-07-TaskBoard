import { useState } from 'react'
import { dayFrom, formatDay, statuses } from '@/lib/board'
import { Select } from './Controls'

export default function DueChart({ tasks, today }) {
  const [status, setStatus] = useState('')
  const dates = Array.from({ length: 14 }, (_, i) => dayFrom(today, i - 6))
  const counts = new Map()
  for (const task of tasks) {
    if (!status || task.status === status) counts.set(task.date, (counts.get(task.date) || 0) + 1)
  }
  const max = Math.max(1, ...dates.map((key) => counts.get(key) || 0))
  return (
    <section className="mt-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2>Tasks by due date</h2>
        <Select
          aria-label="Chart status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
      </div>
      <div className="panel overflow-x-auto p-4">
        <div className="flex min-w-[565px] justify-around gap-2 text-center text-[13px]">
          {dates.map((key) => {
            const n = counts.get(key) || 0
            return (
              <div key={key} className="flex flex-1 flex-col items-center justify-end gap-2">
                <strong>{n}</strong>
                <span
                  className="w-full max-w-7 rounded-t bg-primary"
                  style={{ height: Math.max(2, (n / max) * 82), opacity: n ? 1 : 0.12 }}
                />
                <span className="whitespace-nowrap text-muted-foreground">
                  {key === today ? 'Today' : formatDay(key)}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
