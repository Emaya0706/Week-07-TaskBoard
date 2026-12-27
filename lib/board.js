export const statuses = ['To Do', 'In Progress', 'Completed']
export const priorities = ['High', 'Medium', 'Low']
export const colors = {
  Violet: '#9172bc',
  Orange: '#d27a45',
  Teal: '#409378',
  Blue: '#4b8aaa',
  Rose: '#bc627a',
  Indigo: '#5c65a9',
}

// Keep calendar dates in local time, including during daylight saving changes.
export function dateKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
}

export function dayFrom(key, offset) {
  const date = new Date(key + 'T12:00:00')
  date.setDate(date.getDate() + offset)
  return dateKey(date)
}

export function formatDay(key, options = { day: 'numeric', month: 'short' }) {
  return new Date(key + 'T12:00:00').toLocaleDateString('en-GB', options)
}

export function dueLabel(key, today) {
  if (key === today) return 'Today'
  if (key === dayFrom(today, 1)) return 'Tomorrow'
  if (key.slice(0, 4) !== today.slice(0, 4)) {
    return formatDay(key, { day: 'numeric', month: 'short', year: 'numeric' })
  }
  return formatDay(key)
}

export function summary(tasks) {
  const counts = { 'To Do': 0, 'In Progress': 0, Completed: 0 }
  for (const task of tasks) counts[task.status]++
  return { ...counts, total: tasks.length, pending: tasks.length - counts.Completed }
}

export function filterTasks(tasks, { query = '', status, priority, projectId, date }) {
  const title = query.toLowerCase().trim()
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(title) &&
      (!projectId || task.projectId === projectId) &&
      (!date || task.date === date) &&
      (!status || task.status === status) &&
      (!priority || task.priority === priority),
  )
}

export function byDeadline(a, b) {
  const done = (task) => Number(task.status === 'Completed')
  return (
    done(a) - done(b) ||
    a.date.localeCompare(b.date) ||
    priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
  )
}

export function updateBoard(board, action) {
  switch (action.type) {
    case 'project': {
      const project = action.value
      const projects = board.projects.some((p) => p.id === project.id)
        ? board.projects.map((p) => (p.id === project.id ? project : p))
        : [project, ...board.projects]
      return { ...board, projects }
    }
    case 'task': {
      const task = action.value
      if (!board.projects.some((p) => p.id === task.projectId)) return board
      const tasks = board.tasks.some((t) => t.id === task.id)
        ? board.tasks.map((t) => (t.id === task.id ? task : t))
        : [task, ...board.tasks]
      return { ...board, tasks }
    }
    case 'remove-project':
      return {
        ...board,
        projects: board.projects.filter((p) => p.id !== action.id),
        tasks: board.tasks.filter((t) => t.projectId !== action.id),
      }
    case 'remove-task':
      return { ...board, tasks: board.tasks.filter((t) => t.id !== action.id) }
    case 'theme':
      return { ...board, theme: action.theme }
    case 'rename':
      return { ...board, name: action.name }
    case 'clear-examples': {
      // Preserve sample projects that now contain the user's own tasks.
      const tasks = board.tasks.filter((t) => !t.example)
      const projects = board.projects.filter(
        (p) => !p.example || tasks.some((t) => t.projectId === p.id),
      )
      return { ...board, tasks, projects: projects.map((p) => ({ ...p, example: false })) }
    }
    default:
      return board
  }
}

export function validBoard(board) {
  if (
    typeof board?.name !== 'string' ||
    !Array.isArray(board.projects) ||
    !Array.isArray(board.tasks)
  )
    return false
  return (
    board.projects.every(
      (p) =>
        typeof p?.id === 'string' &&
        typeof p.name === 'string' &&
        typeof p.description === 'string' &&
        Object.hasOwn(colors, p.color),
    ) &&
    board.tasks.every(
      (t) =>
        typeof t?.id === 'string' &&
        typeof t.title === 'string' &&
        typeof t.description === 'string' &&
        statuses.includes(t.status) &&
        priorities.includes(t.priority) &&
        /^\d{4}-\d\d-\d\d$/.test(t.date) &&
        board.projects.some((p) => p.id === t.projectId),
    )
  )
}
