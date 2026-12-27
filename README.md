# TaskBoard | Week 07

TaskBoard is a personal project manager built with Next.js App Router, JavaScript, Tailwind CSS and shadcn/ui. The same tasks appear in a dashboard, project pages, a list, a board and a monthly calendar.

## Run locally

Use Node.js 22.12 or newer. This project was checked with Node 24 and npm 11. Open a terminal in the extracted folder containing package.json.

```sh
npm ci
npm run dev -- --port 3007
```

Open [http://localhost:3007](http://localhost:3007). The separate port helps when another project is already running on your computer. Use that same address each time to see your saved workspace. Stop the server with Ctrl+C.

Run the checks from a second terminal in the same folder.

```sh
npm test
npm run build
```

The build produces an `out/` folder suitable for a static host. For local development use the dev command above. Opening an HTML file from Finder will not run a Next.js app correctly.

## Try it in two minutes

1. Start on Dashboard. The example workspace contains 3 projects and 24 tasks. Eleven are completed, six are in progress and seven are still to do. Thirteen are pending.
2. Open Projects and select **New project**. Give the project a name, an optional description, an icon and a colour. Open the new project.
3. Select **New task**. Enter a title, description, priority, due date and status. Save two tasks for this project.
4. Select **Board**. Drag one card to In Progress on a desktop or select its status badge on a phone. Complete one task. The project is now 50% complete.
5. Open **My tasks**. Search by part of a title. Combine the search with a project, priority and status. Clear the filters to see everything again.
6. Select a task title to edit it. Change the date, save, and find the task on the Calendar. Refresh to verify that the changes persist.
7. Open the three-dot menu on a task or project to edit or delete it. Cancel once and confirm once. Deleting a project also deletes the tasks that still belong to it.

## Useful details

- The dashboard shows the first three projects and up to five tasks ordered by completion, due date and priority. View all projects or expand the task list to see more.
- Open **Colour themes** in the sidebar to switch between Pine & honey, Ink & sky, and Clay & peach. Your choice is stored together with your workspace.
- The Calendar chart groups tasks by due date from six days ago through seven days ahead. Use the status selector above it to narrow the chart.
- The bell lists unfinished tasks due today or overdue. It does not send email or push notifications.
- Press N to create a task, Ctrl+K or Command+K to search all tasks, and Escape to dismiss a dialog.
- Settings lets you change the display name or remove sample data. Edited examples and projects needed by your own tasks are kept.
- Data uses browser localStorage with key `taskboard.week07.v1`. This is a single-browser demonstration. Devices and site addresses have separate data. Clearing site data removes saved work. Use one tab for editing.

## How the code fits together

| File | Purpose |
| --- | --- |
| app/layout.jsx and app/**/page.jsx | Server Components defining the shared layout, page metadata and routes |
| components/Workspace.jsx | Loads and saves the workspace and shares state through React Context |
| components/Navigation.jsx | Sidebar, mobile navigation and top bar |
| components/Dashboard.jsx | Summary counts, completion percentage and dashboard sections |
| components/Projects.jsx | Project cards, progress and project details |
| components/TaskView.jsx | Filtering, sorting, list and board columns |
| components/TaskCard.jsx | Completion, status, priority and task actions |
| components/Calendar.jsx | Month grid and selected date |
| components/DueChart.jsx | Calendar chart with a status selector |
| components/ThemePicker.jsx and app/themes.css | Colour options and their shared CSS variables |
| components/Forms.jsx and Dialogs.jsx | Project and task forms, validation, confirmation, global search and settings |
| components/ui/ | Locally owned shadcn/ui components, adapted to JavaScript |
| lib/board.js | Pure functions for updates, totals, filtering and local dates |
| lib/examples.js | Relative dates and starter data |
| tests/ | Vitest and React Testing Library checks |

## Development and credits

The initial dashboard layout was explored with v0. Its project shortcuts with counts informed the sidebar. The app was implemented and tested with Codex. The cat and notebook illustration is an original generated asset stored locally. The button, input, textarea, badge and dialog are adapted from the shadcn/ui New York registry. Its MIT license is in components/ui/LICENSE.md. Lucide provides icons and Fontsource provides DM Sans and the bundled Lora files. The Lora licence is in public/fonts/.

The project uses route-level code splitting, dynamically loaded dialogs, React.memo for task cards and useMemo for filtered lists and project lookups. See LEARNING-GUIDE.md for a worked example, design decisions and practice questions.
