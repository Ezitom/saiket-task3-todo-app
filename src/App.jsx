import { useEffect, useMemo, useState } from "react";
import { Calendar } from "./components/Calendar";
import { Clock } from "./components/Clock";
import { FilterBar } from "./components/FilterBar";
import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";
import { ThemeToggle } from "./components/ThemeToggle";
import { useLocalStorage } from "./hooks/useLocalStorage";
import {
  compareTasksByDueDate,
  formatShortDisplayDate,
  getTaskDueStatus,
  isValidDateString,
  isValidTimeString,
} from "./utils/dateUtils";

const TASKS_STORAGE_KEY = "saiket-todo-tasks";
const THEME_STORAGE_KEY = "saiket-todo-theme";

function isValidTask(item) {
  if (
    item === null ||
    typeof item !== "object" ||
    typeof item.id !== "string" ||
    item.id.length === 0 ||
    typeof item.text !== "string" ||
    item.text.trim().length === 0 ||
    typeof item.completed !== "boolean"
  ) {
    return false;
  }

  const hasValidDueDate =
    item.dueDate === undefined || isValidDateString(item.dueDate);
  const hasValidDueTime =
    item.dueTime === undefined || isValidTimeString(item.dueTime);

  return hasValidDueDate && hasValidDueTime;
}

function isValidTaskList(value) {
  return Array.isArray(value) && value.every(isValidTask);
}

function isValidTheme(value) {
  return value === "light" || value === "dark";
}

function getInitialTheme() {
  try {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }
  } catch {
    // Fall back to light theme when matchMedia is unavailable
  }
  return "light";
}

function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [tasks, setTasks] = useLocalStorage(
    TASKS_STORAGE_KEY,
    [],
    isValidTaskList
  );
  const [theme, setTheme] = useLocalStorage(
    THEME_STORAGE_KEY,
    getInitialTheme,
    isValidTheme
  );
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("created");
  const [selectedDate, setSelectedDate] = useState("");
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  function handleToggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function handleAddTask(text, dueDate = "", dueTime = "") {
    const newTask = {
      id: createTaskId(),
      text,
      completed: false,
      dueDate,
      dueTime,
    };
    setTasks((prev) => [...prev, newTask]);
  }

  function handleToggleTask(id) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) {
          return task;
        }
        if (!task.completed && getTaskDueStatus(task, now) === "overdue") {
          return task;
        }
        return { ...task, completed: !task.completed };
      })
    );
  }

  function handleEditTask(id, nextText, nextDueDate = "", nextDueTime = "") {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              text: nextText,
              dueDate: nextDueDate,
              dueTime: nextDueTime,
            }
          : task
      )
    );
  }

  function handleDeleteTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function handleClearCompleted() {
    setTasks((prev) => prev.filter((task) => !task.completed));
  }

  const activeCount = useMemo(
    () => tasks.filter((task) => !task.completed).length,
    [tasks]
  );
  const completedCount = tasks.length - activeCount;

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      if (selectedDate && task.dueDate !== selectedDate) {
        return false;
      }
      if (filter === "active") {
        return !task.completed;
      }
      if (filter === "completed") {
        return task.completed;
      }
      if (filter === "overdue") {
        return getTaskDueStatus(task, now) === "overdue";
      }
      return true;
    });

    if (sortBy === "due") {
      return [...filtered].sort(compareTasksByDueDate);
    }

    return filtered;
  }, [tasks, selectedDate, filter, sortBy, now]);

  return (
    <div className="app-shell">
      <div className="app-container">
        <header className="app-header">
          <div className="header-brand">
            <h1 className="app-title">To-Do List</h1>
            <p className="app-subtitle">Keep track of daily tasks</p>
          </div>
          <Clock now={now} />
          <ThemeToggle theme={theme} onToggle={handleToggleTheme} />
        </header>

        <div className="app-layout">
          <aside className="layout-sidebar">
            <Calendar
              tasks={tasks}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              now={now}
            />
          </aside>

          <main className="todo-app">
            <TaskForm
              onAddTask={handleAddTask}
              defaultDate={selectedDate}
              now={now}
            />

            {selectedDate && (
              <div className="active-date-banner">
                <span className="active-date-text">
                  Filtered by date:{" "}
                  <strong>{formatShortDisplayDate(selectedDate)}</strong>
                </span>
                <button
                  type="button"
                  className="btn clear-date-btn"
                  onClick={() => setSelectedDate("")}
                >
                  Clear date filter
                </button>
              </div>
            )}

            <FilterBar
              filter={filter}
              onFilterChange={setFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
              activeCount={activeCount}
              completedCount={completedCount}
              onClearCompleted={handleClearCompleted}
            />

            <TaskList
              tasks={visibleTasks}
              filter={filter}
              totalCount={tasks.length}
              selectedDate={selectedDate}
              now={now}
              onToggleTask={handleToggleTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
