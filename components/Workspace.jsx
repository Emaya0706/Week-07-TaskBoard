'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { usePathname, useRouter } from 'next/navigation'
import { CheckCircle2, LoaderCircle } from 'lucide-react'
import { dateKey, updateBoard, validBoard } from '@/lib/board'
import { exampleBoard } from '@/lib/examples'
import { BoardContext } from './BoardContext'
import Navigation from './Navigation'
import { themes } from './ThemePicker'

const Dialogs = dynamic(() => import('./Dialogs'), { ssr: false })
const storageKey = 'taskboard.week07.v1'

export default function Workspace({ children }) {
  const [board, setBoard] = useState(null)
  const [clock, setClock] = useState(null)
  const [calendarDay, setCalendarDay] = useState(null)
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const path = usePathname()
  const router = useRouter()

  useEffect(() => {
    const now = new Date()
    setClock(now)
    const timer = setInterval(() => setClock(new Date()), 60000)
    try {
      const saved = localStorage.getItem(storageKey)
      const data = saved === null ? exampleBoard(dateKey(now)) : JSON.parse(saved)
      if (!validBoard(data)) throw new Error('Invalid workspace')
      setBoard(data)
    } catch {
      setError('Saved data is unavailable. Changes are temporary in this tab.')
      setBoard(exampleBoard(dateKey(now)))
    }
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!board || error) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(board))
    } catch {
      setError('Storage is full or blocked. Changes are temporary in this tab.')
    }
  }, [board, error])

  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => setNotice(''), 2300)
    return () => clearTimeout(id)
  }, [notice])

  // Radix dialogs render outside the app root. Set the palette on the document.
  const theme = Object.hasOwn(themes, board?.theme) ? board.theme : 'pine'
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [theme])

  const hasProjects = Boolean(board?.projects.length)
  const open = useCallback(
    (type, options = {}) => {
      if (type === 'task' && !options.item && !options.afterCreate && !hasProjects) {
        setModal({ type: 'project', nextTask: options })
      } else {
        setModal({ type, ...options })
      }
    },
    [hasProjects],
  )

  const change = useCallback((action, message) => {
    setBoard((previous) => updateBoard(previous, action))
    if (message) setNotice(message)
  }, [])

  const newTask = useCallback(() => {
    const projectId = new URLSearchParams(window.location.search).get('id')
    const date = path.startsWith('/calendar') ? calendarDay : null
    open('task', { projectId, date })
  }, [open, calendarDay, path])

  useEffect(() => {
    if (!board) return
    function shortcuts(event) {
      if (modal || event.defaultPrevented || document.querySelector('[role="menu"]')) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        open('search')
      }
      if (
        event.target instanceof Element &&
        event.target.closest('input, select, textarea, [contenteditable]')
      )
        return
      if (event.key === 'n' && !event.altKey && !event.ctrlKey && !event.metaKey) newTask()
    }
    document.addEventListener('keydown', shortcuts)
    return () => document.removeEventListener('keydown', shortcuts)
  }, [board, open, modal, newTask])

  const value = useMemo(() => {
    if (!board) return null
    return {
      ...board,
      theme,
      today: dateKey(clock),
      hour: clock.getHours(),
      open,
      change,
      newTask,
      calendarDay,
      setCalendarDay,
    }
  }, [board, clock, open, change, newTask, calendarDay, theme])

  if (!value)
    return (
      <div role="status" className="grid min-h-dvh place-items-center text-primary">
        <LoaderCircle className="animate-spin" aria-label="Loading dashboard" />
      </div>
    )

  function close() {
    setModal(null)
  }

  function removeProject(item) {
    change({ type: 'remove-project', id: item.id }, 'Project deleted')
    if (new URLSearchParams(window.location.search).get('id') === item.id)
      router.replace('/projects/')
    close()
  }

  return (
    <BoardContext.Provider value={value}>
      <Navigation path={path}>
        {error && (
          <p role="alert" className="mb-5 rounded-lg bg-amber-50 p-3 text-amber-900">
            {error}
          </p>
        )}
        <main id="main" key={path} className="page-enter">
          {children}
        </main>
      </Navigation>
      {modal && (
        <Dialogs key={modal.type} modal={modal} close={close} removeProject={removeProject} />
      )}
      {notice && (
        <div
          role="status"
          className="notice fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm whitespace-nowrap text-white shadow-lg"
        >
          <CheckCircle2 size={17} className="text-emerald-300" />
          {notice}
        </div>
      )}
    </BoardContext.Provider>
  )
}
