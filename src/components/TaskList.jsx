import { TaskItem } from "./TaskItem";

function getEmptyMessage(filter, totalCount) {
  if (filter === "active") {
    return totalCount === 0
      ? "No active tasks yet. Add a task above to begin."
      : "You are all caught up. No active tasks left.";
  }

  if (filter === "completed") {
    return "No completed tasks yet. Check off a task when you finish it.";
  }

  return "No tasks yet. Add your first task above to get started.";
}

export function TaskList({
  tasks,
  filter,
  totalCount,
  onToggleTask,
  onEditTask,
  onDeleteTask,
}) {
  if (tasks.length === 0) {
    return (
      <p className="empty-state" role="status">
        {getEmptyMessage(filter, totalCount)}
      </p>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggleTask}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
        />
      ))}
    </ul>
  );
}

