import { describe, expect, it } from 'vitest'
import { dayFrom, filterTasks, summary, updateBoard, validBoard } from '@/lib/board'
import { exampleBoard } from '@/lib/examples'

const sample = exampleBoard('2026-12-27')

describe('TaskBoard data', () => {
  it('counts To Do and In Progress as pending, without double counting', () => {
    expect(summary(sample.tasks)).toEqual({
      total: 24,
      'To Do': 7,
      'In Progress': 6,
      Completed: 11,
      pending: 13,
    })
    expect(summary([]).pending).toBe(0)
  })

  it('keeps search, status, priority and project filters in sync', () => {
    const filters = {
      query: '  HOMEpage  ',
      status: 'In Progress',
      priority: 'High',
      projectId: 'web',
    }
    expect(filterTasks(sample.tasks, filters)).toEqual([sample.tasks[0]])
    expect(filterTasks(sample.tasks, { ...filters, priority: 'Low' })).toEqual([])
  })

  it('changes a task without duplicating it or mutating the old state', () => {
    const task = { ...sample.tasks[0], status: 'Completed' }
    const board = updateBoard(sample, { type: 'task', value: task })
    expect(summary(board.tasks)).toMatchObject({ total: 24, pending: 12, Completed: 12 })
    expect(sample.tasks[0].status).toBe('In Progress')
  })

  it('deletes only the selected project and its own tasks', () => {
    const board = updateBoard(sample, { type: 'remove-project', id: 'web' })
    expect(board.projects.map((p) => p.id)).toEqual(['app', 'launch'])
    expect(board.tasks).toEqual(sample.tasks.filter((t) => t.projectId !== 'web'))
    expect(validBoard(board)).toBe(true)
  })

  it('preserves a sample project when a personal task depends on it', () => {
    const value = { ...sample.tasks[0], example: false, id: 'new', title: 'Confirm timing' }
    const edited = updateBoard(sample, { type: 'task', value })
    const cleared = updateBoard(edited, { type: 'clear-examples' })
    expect(cleared.tasks).toEqual([value])
    expect(cleared.projects.map((p) => p.id)).toEqual(['web'])
  })

  it('does not accept an orphan task or malformed data', () => {
    const value = { ...sample.tasks[0], projectId: 'missing' }
    expect(updateBoard(sample, { type: 'task', value })).toBe(sample)
    expect(validBoard({ ...sample, tasks: [value] })).toBe(false)
    expect(validBoard(null)).toBe(false)
  })

  it('uses local calendar dates across month, year and daylight-saving changes', () => {
    expect(dayFrom('2026-12-31', 1)).toBe('2027-01-01')
    expect(dayFrom('2028-03-01', -1)).toBe('2028-02-29')
    expect(dayFrom('2026-03-29', 1)).toBe('2026-03-30')
  })
})
