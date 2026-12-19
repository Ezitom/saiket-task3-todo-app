import { formatShortDisplayDate } from "../utils/dateUtils";
import { TaskItem } from "./TaskItem";

function getEmptyMessage(filter, totalCount, selectedDate) {
  if (selectedDate) {
    const formatted = formatShortDisplayDate(selectedDate);
    if (filter === "active") {
      return `No active tasks due on ${formatted}.`;
    }
    if (filter === "completed") {
      return `No completed tasks due on ${formatted}.`;
    }
    if (filter === "overdue") {
      return `No overdue tasks due on ${formatted}.`;
    }
    return `No tasks scheduled for ${formatted}.`;
  }

  if (filter === "active") {
    return totalCount === 0
      ? "No active tasks yet. Add a task above to begin."
      : "You are all caught up. No active tasks left.";
  }

  if (filter === "completed") {
    return "No completed tasks yet. Check off a task when you finish it.";
  }

  if (filter === "overdue") {
    return "No overdue tasks. Everything is on track.";
  }

  return "No tasks yet. Add your first task above to get started.";
}

export function TaskList({
  tasks,
  filter,
  totalCount,
  selectedDate,
  now,
  onToggleTask,
  onEditTask,
  onDeleteTask,
}) {
  if (tasks.length === 0) {
    return (
      <p className="empty-state" role="status">
        {getEmptyMessage(filter, totalCount, selectedDate)}
      </p>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          now={now}
          onToggle={onToggleTask}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
        />
      ))}
    </ul>
  );
}
