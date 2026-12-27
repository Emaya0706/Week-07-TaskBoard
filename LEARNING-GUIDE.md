# TaskBoard, one task at a time

## 1. What problem are we solving?

Imagine you are building a small online shop. You need to fix the cart, test checkout and check the layout on a phone. Those three jobs belong to the same project. Another project may have its own deadlines.

TaskBoard answers three questions. What should I work on today? What have I finished? Which project needs attention?

| Task | Priority | Status |
| --- | --- | --- |
| Fix the cart | High | Completed |
| Test checkout | High | In Progress |
| Check the mobile layout | Medium | To Do |

Priority tells you how important a task is. Status tells you how far it has progressed. The due date tells you when it should be finished. A high priority task can already be completed.

## 2. How does the app calculate progress?

Every task has exactly one status. Pending includes both To Do and In Progress.

- Total tasks = 3
- Completed = 1
- Pending = 3 − 1 = 2
- Progress = round(1 ÷ 3 × 100) = 33%

Finish checkout. Completed becomes 2, pending becomes 1 and progress becomes 67%. Moving a task between To Do and In Progress leaves the percentage unchanged. An empty project displays 0% to avoid dividing by zero.

## 3. How does JavaScript link a task to a project?

A project has an ID. Every task stores its own ID and the ID of its parent project. Here is a simplified example.

```js
const project = { id: 'shop', name: 'Online shop' }

const task = {
  id: 'task-01',
  projectId: 'shop',
  title: 'Test checkout',
  description: 'Try an order with two products',
  priority: 'High',
  date: '2026-12-28',
  status: 'In Progress',
}
```

Try changing the project name. Its ID is unchanged, so the task stays attached. When the task moves to a different project, only its projectId needs to change. The application gives new records unique IDs with crypto.randomUUID().

## 4. Follow a click through the code

1. Open components/TaskCard.jsx. The checkbox calls update with the new status.
2. The update function copies the task with the changed field and sends a task action to change.
3. In components/Workspace.jsx, change calls setBoard with the previous board. This tells React to prepare an updated workspace.
4. In lib/board.js, updateBoard uses map to replace the task with the matching ID. Other tasks keep their existing objects.
5. React Context supplies the new data to components on the screen. summary counts tasks by status. ProjectCard works out the percentage for that project only.
6. A useEffect in Workspace saves a JSON copy in localStorage. When the page opens again, a separate effect reads it.

A useful rule is to keep one copy of the facts. If a project stored its own independent completed count, every change to a task would also have to update that count. Calculating it from the tasks avoids that extra point of failure.

## 5. What does each technology teach?

| Concept | Where to look | Why it is used |
| --- | --- | --- |
| Next.js App Router | app/tasks/page.jsx | The folder gives the page its /tasks/ URL. |
| Server Component | app/layout.jsx | Next builds the shared page structure and metadata without browser event handlers. This version generates static files during the build. |
| Client Component | components/Workspace.jsx | The browser handles clicks, local storage and live updates. The client boundary starts with 'use client'. |
| Props | ProjectCard in components/Projects.jsx | The same component receives a different project and tasks each time. |
| useState | TaskSection in components/TaskView.jsx | Remembers the current search, filters and chosen view. |
| Context | components/BoardContext.js | Lets different pages read the same projects and tasks. |
| Tailwind CSS | ProjectGrid | Responsive classes change the project grid from one column to three. |
| shadcn/ui | components/ui/dialog.jsx | Reusable, editable dialog components handle focus and Escape. |
| Vitest | tests/board.test.js | Runs checks and compares actual results with expected results. |
| React Testing Library | tests/interactions.test.jsx | Finds controls by their visible names and tests actions a user would take. |

### How the colour themes work

Select Colour themes and choose Ink & sky. ThemePicker sends the theme name to updateBoard, which changes the theme field and keeps the projects and tasks. Workspace places that name on the HTML element. The CSS variables in app/themes.css then update the page, navigation and popups. A workspace saved before this feature was added uses Pine & honey until you choose another theme.

## 6. How do search and filtering work?

Open My tasks. Type “wireframes”, choose High and In Progress. The list keeps a task only if all active conditions match. The title comparison ignores case and surrounding spaces. An empty filter means any value is allowed. Clear the filters to see the original data again.

Sorting puts unfinished tasks first, then earlier deadlines and higher priorities. Filtering and sorting change what you see. They do not delete tasks.

## 7. Why use performance optimisation?

- **useMemo** reuses a filtered list while its tasks and filters stay the same. Opening a menu should not require repeating the whole search.
- **React.memo** lets React skip rendering a task card when its props are unchanged. It helps because the update function preserves unchanged task objects.
- **Code splitting** lets Next.js load page code separately. Workspace also uses next/dynamic to load the dialogs when they are needed.

These techniques do not replace testing. A component can still render when its state or a context it reads changes.

## 8. What can you demonstrate?

Create a project with two tasks. Complete one. Explain the 50% progress bar. Filter by priority. Switch to Board and move the second task to Completed. Show 100%, reload the page, and show that the tasks remain. Finally, run npm test and explain one test.

For example, the list-to-board test selects a checkbox in list view, opens Board view and checks the Completed column for that task title. If the checkbox only changes its own appearance, the test fails.

## 9. What are the limitations?

This is a personal workspace saved in one browser. There are no user accounts, team permissions or cloud sync. The calendar and reminders use the device date. Clearing browser storage removes the data. Two tabs editing at once can overwrite each other. A shared team version would need accounts, a backend, database storage and access checks.

## 10. Complete the AI-assisted review

v0 produced an initial dashboard draft. The implemented project uses the sidebar shortcut idea with pending counts. Codex assisted with the code, tests and debugging. Cursor review is still pending.

Open the project folder in Cursor and use this review prompt.

> Review the TaskBoard project in JavaScript. Trace the completion checkbox from TaskCard.jsx through Workspace.jsx to board.js. Check empty projects, filter combinations, mobile layout and saved data. Identify one concrete improvement, explain why it matters, and show me a small change with a test before applying it. Preserve Next.js App Router, Tailwind and shadcn/ui.

Review the suggestion, verify it, and record what you actually changed or why you kept the code. Run npm test and npm run build again after any edits. Only claim tools you used.
