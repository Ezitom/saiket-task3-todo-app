import { useEffect, useState } from "react";
import { FilterBar } from "./components/FilterBar";
import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";
import { ThemeToggle } from "./components/ThemeToggle";
import { useLocalStorage } from "./hooks/useLocalStorage";

const TASKS_STORAGE_KEY = "saiket-todo-tasks";
const THEME_STORAGE_KEY = "saiket-todo-theme";

function isValidTask(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    item.id.length > 0 &&
    typeof item.text === "string" &&
    item.text.trim().length > 0 &&
    typeof item.completed === "boolean"
  );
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

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  function handleToggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function handleAddTask(text) {
    const newTask = {
      id: createTaskId(),
      text,
      completed: false,
    };
    setTasks((prev) => [...prev, newTask]);
  }

  function handleToggleTask(id) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function handleEditTask(id, nextText) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, text: nextText } : task))
    );
  }

  function handleDeleteTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function handleClearCompleted() {
    setTasks((prev) => prev.filter((task) => !task.completed));
  }

  const activeCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.length - activeCount;

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") {
      return !task.completed;
    }
    if (filter === "completed") {
      return task.completed;
    }
    return true;
  });

  return (
    <div className="app-shell">
      <main className="todo-app">
        <header className="app-header">
          <div>
            <h1 className="app-title">To-Do List</h1>
            <p className="app-subtitle">Keep track of daily tasks</p>
          </div>
          <ThemeToggle theme={theme} onToggle={handleToggleTheme} />
        </header>

        <TaskForm onAddTask={handleAddTask} />

        <FilterBar
          filter={filter}
          onFilterChange={setFilter}
          activeCount={activeCount}
          completedCount={completedCount}
          onClearCompleted={handleClearCompleted}
        />

        <TaskList
          tasks={filteredTasks}
          filter={filter}
          totalCount={tasks.length}
          onToggleTask={handleToggleTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
        />
      </main>
    </div>
  );
}

