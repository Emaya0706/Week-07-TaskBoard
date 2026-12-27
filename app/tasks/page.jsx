import { Suspense } from 'react'
import TaskView from '@/components/TaskView'

export const metadata = { title: 'My tasks' }

export default function TasksPage() {
  return (
    <Suspense>
      <TaskView />
    </Suspense>
  )
}
