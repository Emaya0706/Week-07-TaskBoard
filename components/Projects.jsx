'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight, FolderPlus, Plus } from 'lucide-react'
import { useBoard } from './BoardContext'
import { ProjectIcon, ItemMenu } from './Controls'
import { Button } from './ui/button'
import { colors, summary } from '@/lib/board'
import TaskView from './TaskView'

export function ProjectCard({ project, tasks, detailed }) {
  const counts = summary(tasks)
  const percent = counts.total ? Math.round((counts.Completed / counts.total) * 100) : 0
  return (
    <article className="project-card" style={{ '--project': colors[project.color] }}>
      <div className="project-info">
        <ProjectIcon project={project} className="project-symbol" />
        <h3 className="line-clamp-2 min-w-0 flex-1 wrap-anywhere">
          <Link title={project.name} href={'/projects/?id=' + project.id}>
            {project.name}
          </Link>
        </h3>
        <div className="project-menu">
          <ItemMenu item={project} type="project" />
        </div>
      </div>
      {detailed && (
        <p className="mt-3 line-clamp-2 min-h-10 text-sm break-words opacity-80">
          {project.description}
        </p>
      )}
      <div className="project-totals">
        <span>
          {counts.Completed} of {counts.total} tasks
        </span>
        <strong>{percent}%</strong>
      </div>
      <div
        className="meter"
        role="progressbar"
        aria-label={project.name}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress-fill" style={{ width: percent + '%' }} />
      </div>
    </article>
  )
}

export function ProjectGrid({ compact = false }) {
  const { projects, tasks, open } = useBoard()
  const shown = compact ? projects.slice(0, 3) : projects
  return (
    <section className="projects">
      <div className="mb-4 flex min-h-9 items-center justify-between">
        <h2>
          {compact ? 'My projects' : 'All projects'}{' '}
          <span className="number">{projects.length}</span>
        </h2>
        {compact ? (
          <Link className="text-link" href="/projects/">
            View all <ChevronRight size={16} />
          </Link>
        ) : (
          <Button onClick={() => open('project')} variant="outline">
            <Plus />
            New project
          </Button>
        )}
      </div>
      {shown.length ? (
        <div className="folders">
          {shown.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              tasks={tasks.filter((t) => t.projectId === p.id)}
              detailed={!compact}
            />
          ))}
          {compact && (
            <button className="add-project" onClick={() => open('project')}>
              <Plus size={17} />
              Add project
            </button>
          )}
        </div>
      ) : (
        <button
          onClick={() => open('project')}
          className="panel flex w-full items-center justify-center gap-2 border-dashed py-9 font-semibold text-primary hover:border-primary"
        >
          <FolderPlus size={20} />
          Create your first project
        </button>
      )}
    </section>
  )
}

export default function Projects() {
  const { projects, tasks } = useBoard()
  const id = useSearchParams().get('id')
  const project = projects.find((p) => p.id === id)
  if (!project) return <ProjectGrid />

  const counts = summary(tasks.filter((t) => t.projectId === id))
  return (
    <div className="space-y-6">
      <Link className="text-link" href="/projects/">
        <ChevronLeft size={16} />
        All projects
      </Link>
      <section className="panel flex items-start gap-4 p-5">
        <ProjectIcon project={project} className="sm:size-14" />
        <div className="min-w-0 flex-1 wrap-anywhere">
          <h2>{project.name}</h2>
          {project.description && (
            <p className="mt-1 text-muted-foreground">{project.description}</p>
          )}
          <p className="mt-2 text-sm font-medium">
            {counts.Completed} of {counts.total} tasks completed
          </p>
        </div>
        <ItemMenu type="project" item={project} />
      </section>
      <TaskView key={id} projectId={id} />
    </div>
  )
}
