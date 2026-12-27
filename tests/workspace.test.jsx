import ThemePicker from '@/components/ThemePicker'
import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Workspace from '@/components/Workspace'
import { useBoard } from '@/components/BoardContext'
import { summary } from '@/lib/board'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
  useRouter: () => ({ replace: vi.fn() }),
}))
vi.mock('next/link', () => ({ default: ({ children, href }) => <a href={href}>{children}</a> }))
vi.mock('next/dynamic', () => ({ default: () => () => null }))

function TestPage() {
  const { tasks, change } = useBoard()
  return (
    <button onClick={() => change({ type: 'remove-task', id: tasks[0].id })}>
      {summary(tasks).total} tasks
    </button>
  )
}

beforeEach(() => localStorage.clear())

it('loads the last saved state when the workspace is reopened', async () => {
  const user = userEvent.setup()
  const first = render(
    <Workspace>
      <TestPage />
    </Workspace>,
  )
  await user.click(await screen.findByRole('button', { name: '24 tasks' }))
  await waitFor(() => expect(screen.getByRole('button', { name: '23 tasks' })).toBeVisible())
  first.unmount()
  render(
    <Workspace>
      <TestPage />
    </Workspace>,
  )
  expect(await screen.findByRole('button', { name: '23 tasks' })).toBeVisible()
})

it('keeps an invalid saved copy intact and explains the fallback', async () => {
  localStorage.setItem('taskboard.week07.v1', '{bad-data')
  render(
    <Workspace>
      <TestPage />
    </Workspace>,
  )
  expect(await screen.findByRole('alert')).toHaveTextContent('temporary')
  expect(localStorage.getItem('taskboard.week07.v1')).toBe('{bad-data')
})

it('opens an older workspace in Pine and remembers a new palette without changing tasks', async () => {
  const user = userEvent.setup()
  const key = 'taskboard.week07.v1'
  const first = render(
    <Workspace>
      <ThemePicker />
    </Workspace>,
  )
  const before = JSON.parse(localStorage.getItem(key))
  expect(document.documentElement.dataset.theme).toBe('pine')
  await user.click(await screen.findByRole('button', { name: 'Ink & sky' }))
  expect(document.documentElement.dataset.theme).toBe('ink')
  first.unmount()
  render(
    <Workspace>
      <ThemePicker />
    </Workspace>,
  )
  expect(await screen.findByRole('button', { name: 'Ink & sky' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(JSON.parse(localStorage.getItem(key))).toEqual({ ...before, theme: 'ink' })
})

it('ignores an unknown palette when restoring a saved workspace', async () => {
  const previous = { name: 'Emay', theme: 'old', projects: [], tasks: [] }
  localStorage.setItem('taskboard.week07.v1', JSON.stringify(previous))
  render(
    <Workspace>
      <ThemePicker />
    </Workspace>,
  )
  expect(await screen.findByRole('button', { name: 'Pine & honey' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
