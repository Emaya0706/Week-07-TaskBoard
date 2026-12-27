import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BoardContext } from '@/components/BoardContext'
import { TaskSection } from '@/components/TaskView'
import { ProjectForm, TaskForm } from '@/components/Forms'
import { ProjectCard } from '@/components/Projects'
import Calendar from '@/components/Calendar'
import Dialogs from '@/components/Dialogs'
import { exampleBoard } from '@/lib/examples'
import { updateBoard } from '@/lib/board'

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }))
vi.mock('next/link', () => ({ default: ({ children, href }) => <a href={href}>{children}</a> }))

const today = '2026-12-27'
const sample = exampleBoard(today)
const task = sample.tasks[0]
const project = sample.projects[0]

function mount(view) {
  const change = vi.fn()
  const open = vi.fn()
  function Board() {
    const [data, setData] = useState(sample)
    const [calendarDay, setCalendarDay] = useState(today)
    function dispatch(action) {
      change(action)
      setData((previous) => updateBoard(previous, action))
    }
    return (
      <BoardContext.Provider
        value={{ ...data, today, open, change: dispatch, calendarDay, setCalendarDay }}
      >
        {view}
      </BoardContext.Provider>
    )
  }
  render(<Board />)
  return { user: userEvent.setup(), change, open }
}

describe('User actions', () => {
  it('creates a named project, rejecting whitespace and duplicate names', async () => {
    const { user, change } = mount(<ProjectForm modal={{}} close={vi.fn()} />)
    const input = screen.getByLabelText('Project name')
    const submit = screen.getByRole('button', { name: 'Create project' })
    await user.type(input, '    ')
    await user.click(submit)
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a project name')
    await user.type(input, 'mobile app')
    await user.click(submit)
    expect(screen.getByRole('alert')).toHaveTextContent('already exists')
    expect(change).not.toHaveBeenCalled()
    await user.clear(input)
    await user.type(input, 'Shop launch')
    await user.click(screen.getByRole('button', { name: 'Blue' }))
    await user.click(submit)
    expect(change).toHaveBeenCalledWith({
      type: 'project',
      value: expect.objectContaining({ name: 'Shop launch', color: 'Blue' }),
    })
  })

  it('keeps the project ID on edit', async () => {
    const { user, change } = mount(<ProjectForm modal={{ item: project }} close={vi.fn()} />)
    await user.type(screen.getByLabelText('Project name'), ' 2')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(change.mock.calls[0][0].value).toMatchObject({ name: 'Website Redesign 2', id: 'web' })
  })

  it('creates a task with the selected project, priority, date, description and status', async () => {
    const { user, change } = mount(<TaskForm modal={{ projectId: 'app' }} close={vi.fn()} />)
    await user.type(screen.getByLabelText('Task title'), 'Check cart')
    await user.type(screen.getByLabelText('Description'), 'Try an empty basket')
    await user.selectOptions(screen.getByLabelText('Priority'), 'High')
    await user.selectOptions(screen.getByLabelText('Status'), 'In Progress')
    await user.click(screen.getByRole('button', { name: 'Create task' }))
    expect(change.mock.calls[0][0].value).toMatchObject({
      title: 'Check cart',
      description: 'Try an empty basket',
      projectId: 'app',
      priority: 'High',
      date: today,
      status: 'In Progress',
    })
  })

  it('moves an existing task between projects without changing its ID', async () => {
    const { user, change } = mount(<TaskForm modal={{ item: task }} close={vi.fn()} />)
    await user.selectOptions(screen.getByLabelText('Project'), 'app')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(change.mock.calls[0][0].value).toMatchObject({ id: task.id, projectId: 'app' })
  })

  it('filters by title, status and priority, then clears an empty result', async () => {
    const { user } = mount(<TaskSection />)
    await user.type(screen.getByRole('searchbox'), 'wireframes')
    await user.selectOptions(screen.getByLabelText('Status filter'), 'In Progress')
    await user.selectOptions(screen.getByLabelText('Priority filter'), 'High')
    expect(screen.getAllByRole('article')).toHaveLength(1)
    await user.selectOptions(screen.getByLabelText('Priority filter'), 'Low')
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getAllByRole('article')).toHaveLength(24)
  })

  it('shows the new status in both list and board views', async () => {
    const { user } = mount(<TaskSection projectId="web" />)
    await user.click(screen.getByRole('checkbox', { name: 'Complete ' + task.title }))
    expect(screen.getByRole('checkbox', { name: 'Complete ' + task.title })).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Board view' }))
    const column = screen.getByRole('region', { name: 'Completed' })
    expect(within(column).getByText(task.title)).toBeVisible()
  })

  it('shows 60% progress for six completed tasks out of ten', () => {
    mount(
      <ProjectCard project={project} tasks={sample.tasks.filter((t) => t.projectId === 'web')} />,
    )
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60')
  })

  it('confirms deletion before removing a task', async () => {
    const { user, change } = mount(
      <Dialogs modal={{ type: 'remove-task', item: task }} close={vi.fn()} />,
    )
    expect(change).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(change).toHaveBeenCalledWith({ type: 'remove-task', id: task.id })
  })

  it('selects a deadline across years and passes it to the task form', async () => {
    const { user, open } = mount(<Calendar />)
    await user.click(screen.getByRole('button', { name: 'Next month' }))
    expect(screen.getByRole('heading', { name: 'January 2027' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Add task' }))
    expect(open).toHaveBeenCalledWith('task', { date: '2027-01-01' })
  })
})

it('recalculates the due date chart when the status selector changes', async () => {
  const { user } = mount(<Calendar />)
  const chart = screen.getByRole('combobox', { name: 'Chart status' })
  const todayLabel = screen.getByText('Today', { selector: 'span' })
  expect(todayLabel.parentElement.querySelector('strong')).toHaveTextContent('3')
  await user.selectOptions(chart, 'In Progress')
  expect(todayLabel.parentElement.querySelector('strong')).toHaveTextContent('2')
})
