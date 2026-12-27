'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Bell,
  Check,
  Folder,
  Palette,
  CalendarDays,
  CheckSquare,
  ChevronDown,
  CircleHelp,
  FolderKanban,
  LayoutDashboard,
  Menu,
  PanelLeft,
  Plus,
  Search,
  Settings2,
} from 'lucide-react'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogTitle } from './ui/dialog'
import { useBoard } from './BoardContext'
import { colors, summary } from '@/lib/board'
import { cn } from '@/lib/utils'

const links = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/tasks/', 'My tasks', CheckSquare],
  ['/projects/', 'Projects', FolderKanban],
  ['/calendar/', 'Calendar', CalendarDays],
]

function ProjectLinks({ close }) {
  const { projects, tasks } = useBoard()
  const selected = useSearchParams().get('id')
  return projects.map((p) => (
    <Link
      key={p.id}
      href={'/projects/?id=' + p.id}
      onClick={close}
      className={cn('nav-item', selected === p.id && 'active')}
      aria-current={selected === p.id ? 'page' : undefined}
    >
      <Folder
        size={17}
        fill="currentColor"
        strokeWidth={1.6}
        style={{ color: 'color-mix(in srgb, ' + colors[p.color] + ' 65%, white)' }}
      />
      <span className="truncate" title={p.name}>
        {p.name}
      </span>
      <span className="project-count ml-auto text-[13px] tabular-nums" title="Pending tasks">
        {tasks.filter((t) => t.projectId === p.id && t.status !== 'Completed').length}
      </span>
    </Link>
  ))
}

function Sidebar({ current, close }) {
  const { name, tasks, projects, open } = useBoard()
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
  function show(type) {
    close()
    open(type)
  }

  return (
    <div className="sidebar flex h-full min-h-0 flex-col">
      <Link href="/" onClick={close} className="wordmark">
        <span className="brand" aria-hidden="true">
          <Check size={21} strokeWidth={3.3} />
        </span>{' '}
        TaskBoard
      </Link>
      <nav aria-label="Workspace" className="flex-1 overflow-y-auto px-4 pt-5">
        <p className="nav-label mb-3">Workspace</p>
        <div className="grid gap-1">
          {links.map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              className={cn('nav-item', current === label && 'active')}
              aria-current={current === label ? 'page' : undefined}
              onClick={close}
            >
              <Icon size={19} />
              {label}
              {label === 'My tasks' && (
                <span title="Pending tasks" className="pending-count">
                  {summary(tasks).pending}
                </span>
              )}
            </Link>
          ))}
        </div>
        <div className="side-projects mt-6 mb-2 flex items-center justify-between border-t pt-4">
          <p className="nav-label">My projects</p>
          <button className="icon-button" aria-label="New project" onClick={() => show('project')}>
            <Plus size={17} />
          </button>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-0.5 pb-4">
          <Suspense>
            <ProjectLinks close={close} />
          </Suspense>
          {!projects.length && (
            <button className="nav-item" onClick={() => show('project')}>
              Create a project
            </button>
          )}
        </div>
      </nav>
      <div className="grid shrink-0 gap-1 px-4 py-4">
        <button className="nav-item" onClick={() => show('themes')}>
          <Palette size={19} /> Colour themes
        </button>
        <button className="nav-item" onClick={() => show('settings')}>
          <Settings2 size={19} /> Settings
        </button>
        <button className="nav-item" onClick={() => show('help')}>
          <CircleHelp size={19} /> Help & shortcuts
        </button>
      </div>
      <button
        onClick={() => show('settings')}
        className="profile flex items-center gap-3 border-t px-5 py-5 text-left"
        aria-label="Edit profile"
      >
        <span className="avatar">{initials}</span>
        <span className="min-w-0 flex-1">
          <strong className="block truncate text-sm font-bold">{name}</strong>
          <span className="text-[13px] opacity-75">Personal workspace</span>
        </span>
        <ChevronDown className="opacity-75" size={16} />
      </button>
    </div>
  )
}

export default function Navigation({ path, children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobile, setMobile] = useState(false)
  const { tasks, today, newTask, open } = useBoard()
  const current = links.find(([href]) => href === path || href === path + '/')?.[1]
  const alerts = tasks.some((t) => t.date <= today && t.status !== 'Completed')
  const close = () => setMobile(false)

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      {!collapsed && (
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[var(--sidebar)] lg:block">
          <Sidebar current={current} close={close} />
        </aside>
      )}
      <Dialog open={mobile} onOpenChange={setMobile}>
        <DialogContent aria-describedby={undefined} className="drawer">
          <DialogTitle className="sr-only">Navigation</DialogTitle>
          <Sidebar current={current} close={close} />
        </DialogContent>
      </Dialog>
      <div className={cn(!collapsed && 'lg:pl-[var(--sidebar)]')}>
        <header className="topbar sticky top-0 z-20 border-b">
          <div className="wrap flex h-16 items-center gap-2 sm:gap-4 lg:h-[72px]">
            <button
              className="icon-button -ml-2 lg:hidden!"
              aria-label="Open menu"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <button
              className="icon-button -ml-2 hidden! lg:flex!"
              aria-label="Toggle sidebar"
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsed)}
            >
              <PanelLeft size={19} />
            </button>
            <span className="hidden h-5 w-px bg-border lg:block" />
            <h1 className="text-base font-bold tracking-[-.025em] sm:text-[17px]">{current}</h1>
            <button
              onClick={() => open('search')}
              aria-label="Search tasks"
              className="quick-search"
            >
              <Search size={18} />
              <span className="hidden sm:block">Search tasks…</span>
              <kbd className="ml-auto hidden rounded border px-1.5 py-0.5 text-xs sm:block">
                ⌘ K
              </kbd>
            </button>
            <button
              onClick={() => open('alerts')}
              className="icon-button relative"
              aria-label="Due reminders"
            >
              <Bell size={20} />
              {alerts && (
                <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full border-2 border-white bg-red-500" />
              )}
            </button>
            <span className="hidden h-6 w-px bg-border sm:block" />
            <Button
              className="h-10 gap-1.5 rounded-[10px] px-3 sm:px-4"
              onClick={newTask}
              aria-label="New task"
            >
              <Plus className="size-[18px]" />
              <span className="hidden min-[380px]:inline">New task</span>
            </Button>
          </div>
        </header>
        <div className={cn('wrap pb-12', path !== '/' && 'pt-7')}>{children}</div>
      </div>
    </div>
  )
}
