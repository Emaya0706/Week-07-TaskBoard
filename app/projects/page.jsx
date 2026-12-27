import { Suspense } from 'react'
import Projects from '@/components/Projects'

export const metadata = { title: 'Projects' }

export default function ProjectsPage() {
  return (
    <Suspense>
      <Projects />
    </Suspense>
  )
}
