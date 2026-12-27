import { dayFrom } from './board'

export function exampleBoard(today) {
  const projects = [
    {
      id: 'web',
      name: 'Website Redesign',
      color: 'Violet',
      icon: 'Website',
      description: 'Refresh the site, from the first sketch to the final accessibility check.',
    },
    {
      id: 'app',
      name: 'Mobile App',
      color: 'Blue',
      icon: 'Phone',
      description: 'Build a first release with onboarding, sign-in and a working home screen.',
    },
    {
      id: 'launch',
      name: 'Marketing Campaign',
      color: 'Orange',
      icon: 'Campaign',
      description: 'Prepare the email and social posts for launch week.',
    },
  ]
  const tasks = []
  function add(projectId, title, priority, days, status, description = '') {
    tasks.push({
      id: 'sample-' + tasks.length,
      projectId,
      title,
      priority,
      status,
      description,
      date: dayFrom(today, days),
      example: true,
    })
  }

  add(
    'web',
    'Design homepage wireframes',
    'High',
    0,
    'In Progress',
    'Sketch the hero, navigation and project gallery for desktop and mobile.',
  )
  add(
    'app',
    'Set up authentication',
    'Medium',
    0,
    'To Do',
    'Connect the login form and handle an expired session.',
  )
  add(
    'launch',
    'Draft social media posts',
    'Low',
    0,
    'In Progress',
    'Write two captions for launch day and choose the cover images.',
  )
  add(
    'app',
    'Test onboarding flow',
    'High',
    1,
    'To Do',
    'Check small screens and keyboard navigation.',
  )
  add('web', 'Review colour palette', 'Medium', 1, 'In Progress')
  add('launch', 'Schedule launch newsletter', 'Medium', 1, 'To Do')
  add('web', 'Build pricing page', 'High', 3, 'To Do')
  add('app', 'Add notification controls', 'Low', 3, 'In Progress')
  add('launch', 'Record a product demo', 'Medium', 3, 'In Progress')
  add('web', 'Check keyboard navigation', 'High', 4, 'To Do')
  add('app', 'Write release notes', 'Low', 4, 'To Do')
  add('launch', 'Set up campaign tracking', 'High', 5, 'In Progress')
  add('app', 'Run device tests', 'Medium', 6, 'To Do')
  add('app', 'Create app icon', 'High', -1, 'Completed')
  add('web', 'Review current website', 'Medium', -6, 'Completed')
  add('web', 'Map navigation', 'High', -4, 'Completed')
  add('web', 'Choose typefaces', 'Low', -3, 'Completed')
  add('web', 'Gather customer quotes', 'Low', -1, 'Completed')
  add('web', 'Organise image library', 'Medium', -2, 'Completed')
  add('web', 'Sketch page layouts', 'Medium', -1, 'Completed')
  add('app', 'Define user journeys', 'Medium', -6, 'Completed')
  add('app', 'Choose mobile framework', 'High', -4, 'Completed')
  add('launch', 'Confirm launch date', 'High', -5, 'Completed')
  add('launch', 'Define target audience', 'Medium', -4, 'Completed')
  return { name: 'Emay', projects: projects.map((p) => ({ ...p, example: true })), tasks }
}
