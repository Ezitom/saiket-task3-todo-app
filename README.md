# Saiket Systems Task 3: React To-Do List App

A mobile-first To-Do List application built with React, Vite, JavaScript, and plain CSS. All tasks and theme preferences are stored in browser `localStorage` with no backend required.

## Features

- **Add tasks**: Submit using the Add button or the Enter key. Leading and trailing whitespace is trimmed, and empty submissions are rejected with an inline validation message.
- **Inline editing**: Edit any task in place. Press Enter or click Save to confirm changes, or press Escape or click Cancel to discard them. Empty edits are rejected with an inline message.
- **Inline delete confirmation**: Deleting a task prompts for confirmation directly inside the row without using `window.confirm()`.
- **Complete and incomplete toggling**: Check or uncheck any task to toggle its completion status.
- **Filtering**: Switch between `All`, `Active`, `Completed`, and `Overdue` views, each with its own friendly empty state message.
- **Remaining count and bulk clear**: Displays the number of active tasks left and provides a "Clear completed" button.
- **Light and dark theme**: Switches CSS custom properties between light and dark palettes and persists the selected theme in `localStorage`.

## Calendar, Time and Due Date Features

- **Due dates and times**: Tasks support optional `dueDate` (`YYYY-MM-DD`) and `dueTime` (`HH:mm`) fields in both add and edit modes. Setting a time requires selecting a date, enforced with an inline validation error. Existing saved tasks without these fields continue to load safely.
- **Live clock and date**: The header displays a live clock updating every second (via `useEffect` and `setInterval` with cleanup on unmount) along with today's full date.
- **Overdue and due-today badges**: Uncompleted tasks past their due date and time display a red `Overdue` label. Uncompleted tasks due later today display an amber `Due today` label. Statuses refresh automatically on every clock tick, and completed tasks never show these labels.
- **Month calendar view**: Built from scratch with plain React and JavaScript `Date` (no calendar libraries). Weeks start on Monday, today's cell is highlighted, and days with tasks show a count badge. Clicking a day filters the task list to that date and sets the add-task form's default date to it. A `Clear date filter` button resets the view.
- **Sorting**: Switch between `Creation order` and `Due date (soonest first)` (tasks without a date appear last).
- **Responsive layout**: On mobile, the calendar stacks above the task list; on wider screens, they appear side by side.

## React Concepts Used

- **Functional Components**: UI is split into focused components (`App`, `Clock`, `Calendar`, `ThemeToggle`, `TaskForm`, `FilterBar`, `TaskList`, `TaskItem`).
- **Props and Lifted State**: Task state, live clock tick, and handlers live in `App` and flow down cleanly through props.
- **Hooks (`useState`, `useEffect`, `useMemo`, `useRef`)**: Used for controlled form inputs, the live clock interval with cleanup, derived task counts and filtered/sorted lists, inline edit focus management, and DOM theme synchronization.
- **Custom Hook (`useLocalStorage`)**: Encapsulates safe `localStorage` reads, JSON parsing, schema validation, and writes so missing or corrupted storage data never crashes the app.
- **Immutable State Updates**: Task additions, edits, toggles, and deletions create new arrays and objects rather than mutating existing state.
- **Stable Unique Keys**: Each task receives a unique ID (`crypto.randomUUID()` with a fallback) used as the React list `key`.

## Project Structure

```text
src/
  components/
    Calendar.jsx
    Clock.jsx
    FilterBar.jsx
    TaskForm.jsx
    TaskItem.jsx
    TaskList.jsx
    ThemeToggle.jsx
  hooks/
    useLocalStorage.js
  utils/
    dateUtils.js
  App.jsx
  index.css
  main.jsx
```

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Create a production build:

```bash
npm run build
```

4. Preview the production build locally:

```bash
npm run preview
```

5. Deploy to GitHub Pages (configured with `base: "/saiket-task3-todo-app/"` in `vite.config.js`):

```bash
npm run deploy
```
